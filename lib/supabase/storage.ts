import { createClient } from '@supabase/supabase-js';
import { env } from '@/lib/env';

// Supabase Storage client for file uploads
export function createClient() {
  if (!env.SUPABASE_URL || !env.SUPABASE_ANON_KEY) {
    throw new Error('Missing Supabase environment variables');
  }

  return createClient(env.SUPABASE_URL, env.SUPABASE_ANON_KEY);
}

// Image upload utilities
export async function uploadDealImage(
  file: File, 
  userId: string, 
  dealId?: string
): Promise<{ url: string; fileName: string }> {
  const storage = createClient();
  
  // Generate unique filename
  const timestamp = Date.now();
  const randomString = Math.random().toString(36).substring(2, 15);
  const extension = file.name.split('.').pop();
  const fileName = `${userId}/${dealId || 'temp'}/${timestamp}-${randomString}.${extension}`;

  // Upload file
  const { data, error } = await storage
    .from('deal-images')
    .upload(fileName, file, {
      cacheControl: '3600',
      upsert: false
    });

  if (error) {
    throw new Error(`Failed to upload image: ${error.message}`);
  }

  // Get public URL
  const { data: { publicUrl } } = storage
    .from('deal-images')
    .getPublicUrl(fileName);

  return {
    url: publicUrl,
    fileName: data.path
  };
}

// Image validation
export function validateImageFile(file: File): { valid: boolean; error?: string } {
  // Check file type
  if (!file.type.startsWith('image/')) {
    return { valid: false, error: 'File must be an image' };
  }

  // Check file size (max 5MB)
  if (file.size > 5 * 1024 * 1024) {
    return { valid: false, error: 'File size must be less than 5MB' };
  }

  // Check dimensions (basic client-side validation)
  // Note: For more thorough validation, you'd need to load the image and check dimensions

  return { valid: true };
}

// Delete image
export async function deleteDealImage(fileName: string): Promise<void> {
  const storage = createClient();
  
  const { error } = await storage
    .from('deal-images')
    .remove([fileName]);

  if (error) {
    throw new Error(`Failed to delete image: ${error.message}`);
  }
}

// Get image URL from filename
export function getImageUrl(fileName: string): string {
  const storage = createClient();
  const { data: { publicUrl } } = storage
    .from('deal-images')
    .getPublicUrl(fileName);
  
  return publicUrl;
}