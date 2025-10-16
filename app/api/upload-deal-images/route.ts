'use server'

import { NextRequest, NextResponse } from 'next/server'
import { createClient } from '@/lib/supabase/server'
import { uploadDealImages } from '@/lib/storage/images'
import { prisma } from '@/lib/prisma'

export async function POST(request: NextRequest) {
  try {
    // Authenticate
    const supabase = await createClient()
    const { data: { user }, error: authError } = await supabase.auth.getUser()

    if (authError || !user) {
      return NextResponse.json(
        { error: 'Unauthorized' },
        { status: 401 }
      )
    }

    // Parse form data
    const formData = await request.formData()
    const dealId = formData.get('dealId') as string
    const files: File[] = []

    // Extract all files
    for (const [key, value] of formData.entries()) {
      if (key.startsWith('image-') && value instanceof File) {
        files.push(value)
      }
    }

    if (files.length === 0) {
      return NextResponse.json(
        { error: 'No images provided' },
        { status: 400 }
      )
    }

    if (files.length > 5) {
      return NextResponse.json(
        { error: 'Maximum 5 images allowed' },
        { status: 400 }
      )
    }

    // Verify deal ownership
    const deal = await prisma.deal.findUnique({
      where: { id: dealId },
      include: { user: true },
    })

    if (!deal) {
      return NextResponse.json(
        { error: 'Deal not found' },
        { status: 404 }
      )
    }

    if (deal.user.email !== user.email) {
      return NextResponse.json(
        { error: 'Not authorized to upload images for this deal' },
        { status: 403 }
      )
    }

    // Upload images to Supabase Storage
    const imageUrls = await uploadDealImages(files, dealId)

    // Save to database
    const dealImages = await Promise.all(
      imageUrls.map((url, index) =>
        prisma.dealImage.create({
          data: {
            url,
            order: index,
            dealId,
          },
        })
      )
    )

    return NextResponse.json({
      success: true,
      images: dealImages,
    })
  } catch (error) {
    console.error('Image upload error:', error)
    return NextResponse.json(
      { error: error instanceof Error ? error.message : 'Upload failed' },
      { status: 500 }
    )
  }
}

