import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { createClient } from '@/lib/supabase/server'
import { voteSchema } from '@/lib/validators'
import { voteRateLimit } from '@/lib/redis/ratelimit'
import { invalidateHotDealsCache } from '@/lib/redis/cache'

export async function POST(request: NextRequest) {
  try {
    const supabase = await createClient()
    const {
      data: { user },
    } = await supabase.auth.getUser()

    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    // Rate limiting
    const { success } = await voteRateLimit.limit(user.id)
    if (!success) {
      return NextResponse.json(
        { error: 'Rate limit exceeded' },
        { status: 429 }
      )
    }

    const body = await request.json()
    const validatedData = voteSchema.parse(body)

    // Check if user already voted
    const existingVote = await prisma.vote.findUnique({
      where: {
        dealId_userId: {
          dealId: validatedData.dealId,
          userId: user.id,
        },
      },
    })

    if (existingVote) {
      // Update existing vote or remove if same type
      if (existingVote.type === validatedData.type) {
        await prisma.vote.delete({
          where: { id: existingVote.id },
        })
        await invalidateHotDealsCache()
        return NextResponse.json({ action: 'removed' })
      } else {
        await prisma.vote.update({
          where: { id: existingVote.id },
          data: { type: validatedData.type },
        })
        await invalidateHotDealsCache()
        return NextResponse.json({ action: 'updated' })
      }
    }

    // Create new vote
    const vote = await prisma.vote.create({
      data: {
        ...validatedData,
        userId: user.id,
      },
    })

    await invalidateHotDealsCache()

    return NextResponse.json({ action: 'created', vote }, { status: 201 })
  } catch (error) {
    console.error('Vote error:', error)
    return NextResponse.json({ error: 'Failed to vote' }, { status: 500 })
  }
}
