/**
 * Image upload to Supabase Storage
 */

import { createClient } from '@/lib/supabase/server'

const BUCKET_NAME = 'deal-images'
const MAX_FILE_SIZE = 5 * 1024 * 1024 // 5MB
const ALLOWED_TYPES = ['image/jpeg', 'image/png', 'image/webp', 'image/gif']

/**
 * Upload image to Supabase Storage
 */
export async function uploadDealImage(
  file: File,
  dealId: string,
  order: number = 0
): Promise<string> {
  // Validate file
  if (file.size > MAX_FILE_SIZE) {
    throw new Error('File size exceeds 5MB limit')
  }

  if (!ALLOWED_TYPES.includes(file.type)) {
    throw new Error('Invalid file type. Allowed: JPEG, PNG, WebP, GIF')
  }

  const supabase = await createClient()

  // Generate unique filename
  const fileExt = file.name.split('.').pop()
  const fileName = `${dealId}/${order}-${Date.now()}.${fileExt}`

  // Upload to Supabase Storage
  const { data, error } = await supabase.storage
    .from(BUCKET_NAME)
    .upload(fileName, file, {
      cacheControl: '3600',
      upsert: false,
    })

  if (error) {
    console.error('Upload error:', error)
    throw new Error(`Failed to upload image: ${error.message}`)
  }

  // Get public URL
  const { data: { publicUrl } } = supabase.storage
    .from(BUCKET_NAME)
    .getPublicUrl(data.path)

  return publicUrl
}

/**
 * Upload multiple images
 */
export async function uploadDealImages(
  files: File[],
  dealId: string
): Promise<string[]> {
  const uploadPromises = files.map((file, index) => 
    uploadDealImage(file, dealId, index)
  )

  return await Promise.all(uploadPromises)
}

/**
 * Delete image from Supabase Storage
 */
export async function deleteDealImage(imageUrl: string): Promise<void> {
  const supabase = await createClient()

  // Extract path from URL
  const url = new URL(imageUrl)
  const path = url.pathname.split(`/${BUCKET_NAME}/`)[1]

  if (!path) {
    throw new Error('Invalid image URL')
  }

  const { error } = await supabase.storage
    .from(BUCKET_NAME)
    .remove([path])

  if (error) {
    console.error('Delete error:', error)
    throw new Error(`Failed to delete image: ${error.message}`)
  }
}

/**
 * Initialize storage bucket (run once during setup)
 */
export async function initializeStorageBucket() {
  const supabase = await createClient()

  // Check if bucket exists
  const { data: buckets } = await supabase.storage.listBuckets()
  
  const bucketExists = buckets?.some(b => b.name === BUCKET_NAME)

  if (!bucketExists) {
    // Create bucket
    const { error } = await supabase.storage.createBucket(BUCKET_NAME, {
      public: true,
      fileSizeLimit: MAX_FILE_SIZE,
      allowedMimeTypes: ALLOWED_TYPES,
    })

    if (error) {
      console.error('Failed to create bucket:', error)
      throw new Error(`Failed to create storage bucket: ${error.message}`)
    }
  }

  return true
}

