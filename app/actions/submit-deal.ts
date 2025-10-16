'use server'

import { revalidatePath } from 'next/cache'
import { redirect } from 'next/navigation'
import { prisma } from '@/lib/prisma'
import { createClient } from '@/lib/supabase/server'
import { submitDealSchema } from '@/lib/validations/submit-deal'
import { verifyTurnstileToken } from '@/lib/turnstile'
import { detectOrCreateMerchant } from '@/lib/merchants/detect'
import { checkDealSubmissionLimit, isNewUser } from '@/lib/rate-limit/deal-submission'

export interface SubmitDealResult {
  success: boolean
  error?: string
  dealId?: string
  rateLimitInfo?: {
    remaining: number
    resetAt: Date
  }
}

export async function submitDeal(formData: FormData): Promise<SubmitDealResult> {
  try {
    // 1. Authenticate user
    const supabase = await createClient()
    const { data: { user }, error: authError } = await supabase.auth.getUser()

    if (authError || !user) {
      return { success: false, error: 'You must be signed in to submit a deal' }
    }

    // Get user from database
    const dbUser = await prisma.user.findUnique({
      where: { email: user.email! },
      select: { id: true, createdAt: true },
    })

    if (!dbUser) {
      return { success: false, error: 'User not found in database' }
    }

    // 2. Check rate limit
    const isNew = isNewUser(dbUser.createdAt)
    const rateLimitResult = await checkDealSubmissionLimit(dbUser.id, isNew)

    if (!rateLimitResult.success) {
      return {
        success: false,
        error: `Rate limit exceeded. You can submit ${isNew ? '1' : '3'} deal(s) per hour. Try again in ${Math.ceil((rateLimitResult.reset - Date.now()) / 60000)} minutes.`,
        rateLimitInfo: {
          remaining: rateLimitResult.remaining,
          resetAt: new Date(rateLimitResult.reset),
        },
      }
    }

    // 3. Parse and validate form data
    const data = {
      title: formData.get('title') as string,
      description: formData.get('description') as string,
      url: formData.get('url') as string,
      priceMAD: formData.get('priceMAD') ? parseFloat(formData.get('priceMAD') as string) : null,
      originalMAD: formData.get('originalMAD') ? parseFloat(formData.get('originalMAD') as string) : null,
      categoryId: formData.get('categoryId') as string,
      tags: JSON.parse(formData.get('tags') as string || '[]'),
      isLocal: formData.get('isLocal') === 'true',
      city: formData.get('city') as string || null,
      couponCode: formData.get('couponCode') as string || null,
      expiresAt: formData.get('expiresAt') ? new Date(formData.get('expiresAt') as string) : null,
      turnstileToken: formData.get('turnstileToken') as string,
    }

    const validationResult = submitDealSchema.safeParse(data)

    if (!validationResult.success) {
      const firstError = validationResult.error.issues[0]
      return {
        success: false,
        error: firstError?.message || 'Validation failed',
      }
    }

    const validData = validationResult.data

    // 4. Verify Turnstile
    const isValidCaptcha = await verifyTurnstileToken(validData.turnstileToken)
    
    if (!isValidCaptcha) {
      return { success: false, error: 'Captcha verification failed' }
    }

    // 5. Detect/create merchant from URL
    const merchant = await detectOrCreateMerchant(validData.url)

    // 6. Create deal in database
    const deal = await prisma.deal.create({
      data: {
        title: validData.title,
        description: validData.description,
        link: validData.url,
        priceMAD: validData.priceMAD ?? 0,
        originalMAD: validData.originalMAD ?? null,
        tags: validData.tags,
        isLocal: validData.isLocal,
        city: validData.city,
        couponCode: validData.couponCode,
        expiresAt: validData.expiresAt,
        categoryId: validData.categoryId,
        merchantId: merchant?.id,
        userId: dbUser.id,
        status: 'PENDING', // Requires moderation
      },
    })

    // 7. Handle image uploads (if any)
    // Note: Images are uploaded separately via uploadDealImages endpoint
    // This is handled in the client form after deal creation

    // 8. Revalidate and redirect
    revalidatePath('/[locale]/hot')
    revalidatePath('/[locale]/new')
    
    return {
      success: true,
      dealId: deal.id,
      rateLimitInfo: {
        remaining: rateLimitResult.remaining,
        resetAt: new Date(rateLimitResult.reset),
      },
    }
  } catch (error) {
    console.error('Deal submission error:', error)
    return {
      success: false,
      error: error instanceof Error ? error.message : 'Failed to submit deal',
    }
  }
}
