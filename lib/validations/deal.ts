import { z } from 'zod';

// Deal creation schema
export const dealSchema = z.object({
  title: z.string()
    .min(3, 'Le titre doit contenir au moins 3 caractères')
    .max(200, 'Le titre ne peut pas dépasser 200 caractères'),
  
  description: z.string()
    .max(2000, 'La description ne peut pas dépasser 2000 caractères')
    .optional(),
  
  link: z.string()
    .url('Veuillez entrer une URL valide'),
  
  priceMAD: z.number()
    .int('Le prix doit être un nombre entier')
    .min(0, 'Le prix ne peut pas être négatif')
    .max(1000000, 'Le prix ne peut pas dépasser 1,000,000 MAD'),
  
  originalMAD: z.number()
    .int('Le prix original doit être un nombre entier')
    .min(0, 'Le prix original ne peut pas être négatif')
    .max(1000000, 'Le prix original ne peut pas dépasser 1,000,000 MAD')
    .optional(),
  
  couponCode: z.string()
    .max(50, 'Le code promo ne peut pas dépasser 50 caractères')
    .optional(),
  
  tags: z.array(z.string())
    .max(10, 'Maximum 10 tags autorisés')
    .optional(),
  
  isLocal: z.boolean()
    .optional()
    .default(false),
  
  city: z.string()
    .max(100, 'Le nom de la ville ne peut pas dépasser 100 caractères')
    .optional(),
  
  categoryId: z.string()
    .min(1, 'Veuillez sélectionner une catégorie'),
  
  merchantId: z.string()
    .optional(),
  
  newMerchantName: z.string()
    .min(1, 'Le nom du marchand doit contenir au moins 1 caractère')
    .max(100, 'Le nom du marchand ne peut pas dépasser 100 caractères')
    .optional(),
  
  imageUrl: z.string()
    .url('URL d\'image invalide')
    .optional(),
  
  expiresAt: z.date()
    .optional()
}).refine(
  (data) => data.merchantId || data.newMerchantName,
  {
    message: 'Veuillez sélectionner un marchand ou en créer un nouveau',
    path: ['merchantId']
  }
).refine(
  (data) => !data.originalMAD || data.originalMAD > data.priceMAD,
  {
    message: 'Le prix original doit être supérieur au prix actuel',
    path: ['originalMAD']
  }
);

// Deal update schema (same as creation but all fields optional)
export const dealUpdateSchema = dealSchema.partial().extend({
  id: z.string().min(1, 'ID du deal requis')
});

// Deal status schema
export const dealStatusSchema = z.enum([
  'PENDING',
  'APPROVED', 
  'REJECTED',
  'EXPIRED'
]);

// Deal query schema for filtering
export const dealQuerySchema = z.object({
  page: z.number().int().min(1).default(1),
  limit: z.number().int().min(1).max(100).default(20),
  category: z.string().optional(),
  merchant: z.string().optional(),
  status: dealStatusSchema.optional().default('APPROVED'),
  sortBy: z.enum(['hot', 'new', 'price_asc', 'price_desc']).default('hot'),
  minPrice: z.number().int().min(0).optional(),
  maxPrice: z.number().int().min(0).optional(),
  isLocal: z.boolean().optional(),
  city: z.string().optional(),
  search: z.string().optional()
});

// Types
export type DealInput = z.infer<typeof dealSchema>;
export type DealUpdateInput = z.infer<typeof dealUpdateSchema>;
export type DealStatus = z.infer<typeof dealStatusSchema>;
export type DealQuery = z.infer<typeof dealQuerySchema>;