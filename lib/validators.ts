/**
 * Zod validation schemas for domain models
 */

import { z } from 'zod';

/**
 * Deal validation schema
 */
export const dealSchema = z.object({
  title: z.string()
    .min(3, 'Le titre doit contenir au moins 3 caractères')
    .max(200, 'Le titre ne peut pas dépasser 200 caractères'),
  
  description: z.string()
    .max(2000, 'La description ne peut pas dépasser 2000 caractères')
    .optional(),
  
  link: z.string()
    .url('Lien invalide')
    .refine(url => {
      // Check if URL is from a known domain
      try {
        const domain = new URL(url).hostname;
        return domain.length > 0;
      } catch {
        return false;
      }
    }, 'URL invalide'),
  
  priceMAD: z.number()
    .int('Le prix doit être un nombre entier')
    .min(0, 'Le prix ne peut pas être négatif')
    .max(1000000, 'Le prix semble trop élevé'),
  
  originalMAD: z.number()
    .int('Le prix original doit être un nombre entier')
    .min(0, 'Le prix original ne peut pas être négatif')
    .max(1000000, 'Le prix original semble trop élevé')
    .optional(),
  
  couponCode: z.string()
    .max(50, 'Le code promo ne peut pas dépasser 50 caractères')
    .optional(),
  
  tags: z.array(z.string())
    .max(10, 'Maximum 10 tags autorisés')
    .default([]),
  
  isLocal: z.boolean().default(false),
  
  city: z.string()
    .max(100, 'Le nom de ville ne peut pas dépasser 100 caractères')
    .optional(),
  
  categoryId: z.string().min(1, 'Catégorie requise'),
  
  merchantId: z.string().optional(),
  
  expiresAt: z.date().optional(),
});

/**
 * Deal update schema (for admin/moderation)
 */
export const dealUpdateSchema = z.object({
  status: z.enum(['PENDING', 'APPROVED', 'REJECTED', 'EXPIRED']),
  temperature: z.number().int().min(0).max(1000).optional(),
  hotScore: z.number().min(0).max(10000).optional(),
});

/**
 * Comment validation schema
 */
export const commentSchema = z.object({
  body: z.string()
    .min(1, 'Le commentaire ne peut pas être vide')
    .max(1000, 'Le commentaire ne peut pas dépasser 1000 caractères')
    .refine(text => {
      // Check for spam patterns
      const spamKeywords = ['buy now', 'click here', 'free money', 'bitcoin'];
      return !spamKeywords.some(keyword => 
        text.toLowerCase().includes(keyword)
      );
    }, 'Contenu suspect détecté'),
  
  dealId: z.string().min(1, 'ID du deal requis'),
  
  parentId: z.string().optional(), // For replies
});

/**
 * Vote validation schema
 */
export const voteSchema = z.object({
  dealId: z.string().min(1, 'ID du deal requis'),
  delta: z.number().int().refine(val => val === 1 || val === -1, {
    message: 'Le vote doit être +1 ou -1'
  }),
});

/**
 * Bookmark validation schema
 */
export const bookmarkSchema = z.object({
  dealId: z.string().min(1, 'ID du deal requis'),
});

/**
 * Report validation schema
 */
export const reportSchema = z.object({
  reason: z.string()
    .min(10, 'La raison doit contenir au moins 10 caractères')
    .max(500, 'La raison ne peut pas dépasser 500 caractères'),
  
  dealId: z.string().optional(),
  commentId: z.string().optional(),
}).refine(data => data.dealId || data.commentId, {
  message: 'Un deal ou commentaire doit être spécifié',
  path: ['dealId', 'commentId']
});

/**
 * User profile validation schema
 */
export const userProfileSchema = z.object({
  displayName: z.string()
    .min(2, 'Le nom d\'affichage doit contenir au moins 2 caractères')
    .max(50, 'Le nom d\'affichage ne peut pas dépasser 50 caractères')
    .optional(),
  
  avatarUrl: z.string()
    .url('URL d\'avatar invalide')
    .optional(),
});

/**
 * Search query validation schema
 */
export const searchQuerySchema = z.object({
  q: z.string()
    .min(1, 'La recherche ne peut pas être vide')
    .max(100, 'La recherche ne peut pas dépasser 100 caractères'),
  
  category: z.string().optional(),
  merchant: z.string().optional(),
  minPrice: z.number().int().min(0).optional(),
  maxPrice: z.number().int().min(0).optional(),
  isLocal: z.boolean().optional(),
  city: z.string().optional(),
  
  page: z.number().int().min(1).default(1),
  limit: z.number().int().min(1).max(100).default(20),
  sortBy: z.enum(['hot', 'new', 'price_asc', 'price_desc']).default('hot'),
});

/**
 * Alert validation schema
 */
export const alertSchema = z.object({
  name: z.string()
    .min(3, 'Le nom de l\'alerte doit contenir au moins 3 caractères')
    .max(100, 'Le nom de l\'alerte ne peut pas dépasser 100 caractères'),
  
  keyword: z.string()
    .max(100, 'Le mot-clé ne peut pas dépasser 100 caractères')
    .optional(),
  
  categoryId: z.string().optional(),
  merchantId: z.string().optional(),
  
  minPrice: z.number().int().min(0).optional(),
  maxPrice: z.number().int().min(0).optional(),
  
  isLocal: z.boolean().optional(),
  
  channel: z.enum(['EMAIL']).default('EMAIL'),
  frequency: z.enum(['INSTANT', 'DAILY']).default('INSTANT'),
});

/**
 * Notification settings schema
 */
export const notificationSettingsSchema = z.object({
  emailAlerts: z.boolean().default(true),
  pushNotifications: z.boolean().default(false),
  weeklyDigest: z.boolean().default(false),
});

/**
 * Type exports for TypeScript
 */
export type DealInput = z.infer<typeof dealSchema>;
export type DealUpdateInput = z.infer<typeof dealUpdateSchema>;
export type CommentInput = z.infer<typeof commentSchema>;
export type VoteInput = z.infer<typeof voteSchema>;
export type BookmarkInput = z.infer<typeof bookmarkSchema>;
export type ReportInput = z.infer<typeof reportSchema>;
export type UserProfileInput = z.infer<typeof userProfileSchema>;
export type SearchQueryInput = z.infer<typeof searchQuerySchema>;
export type AlertInput = z.infer<typeof alertSchema>;
export type NotificationSettingsInput = z.infer<typeof notificationSettingsSchema>;

/**
 * Validation helper functions
 */
export function validateDeal(data: unknown): DealInput {
  return dealSchema.parse(data);
}

export function validateComment(data: unknown): CommentInput {
  return commentSchema.parse(data);
}

export function validateVote(data: unknown): VoteInput {
  return voteSchema.parse(data);
}

export function validateSearchQuery(data: unknown): SearchQueryInput {
  return searchQuerySchema.parse(data);
}

export function validateAlert(data: unknown): AlertInput {
  return alertSchema.parse(data);
}
