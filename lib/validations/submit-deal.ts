import { z } from 'zod'

export const submitDealSchema = z.object({
  title: z.string()
    .min(10, 'Title must be at least 10 characters')
    .max(200, 'Title must be less than 200 characters'),
  
  description: z.string()
    .min(20, 'Description must be at least 20 characters')
    .max(2000, 'Description must be less than 2000 characters'),
  
  url: z.string()
    .url('Must be a valid URL')
    .max(500, 'URL too long'),
  
  priceMAD: z.number()
    .min(0, 'Price must be positive')
    .max(1000000, 'Price too high')
    .optional()
    .nullable(),
  
  originalMAD: z.number()
    .min(0, 'Original price must be positive')
    .max(1000000, 'Original price too high')
    .optional()
    .nullable(),
  
  categoryId: z.string()
    .uuid('Invalid category'),
  
  tags: z.array(z.string())
    .max(10, 'Maximum 10 tags')
    .default([]),
  
  isLocal: z.boolean()
    .default(false),
  
  city: z.string()
    .max(100, 'City name too long')
    .optional()
    .nullable(),
  
  couponCode: z.string()
    .max(50, 'Coupon code too long')
    .optional()
    .nullable(),
  
  expiresAt: z.date()
    .optional()
    .nullable(),
  
  turnstileToken: z.string()
    .min(1, 'Captcha verification required'),
})

export type SubmitDealInput = z.infer<typeof submitDealSchema>

