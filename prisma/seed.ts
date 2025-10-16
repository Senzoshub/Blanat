import { PrismaClient } from '@prisma/client'

const prisma = new PrismaClient()

async function main() {
  console.log('🌱 Seeding database...')

  // Create categories
  const categories = [
    {
      name: 'Électronique',
      nameAr: 'إلكترونيات',
      slug: 'electronique',
      icon: '📱',
    },
    {
      name: 'Mode & Accessoires',
      nameAr: 'موضة وإكسسوارات',
      slug: 'mode',
      icon: '👕',
    },
    {
      name: 'Maison & Jardin',
      nameAr: 'منزل وحديقة',
      slug: 'maison',
      icon: '🏠',
    },
    {
      name: 'Sports & Loisirs',
      nameAr: 'رياضة وترفيه',
      slug: 'sports',
      icon: '⚽',
    },
    {
      name: 'Beauté & Santé',
      nameAr: 'جمال وصحة',
      slug: 'beaute',
      icon: '💄',
    },
    {
      name: 'Voyages',
      nameAr: 'سفر',
      slug: 'voyages',
      icon: '✈️',
    },
    {
      name: 'Alimentation',
      nameAr: 'طعام',
      slug: 'alimentation',
      icon: '🍔',
    },
    {
      name: 'Livres & Médias',
      nameAr: 'كتب ووسائط',
      slug: 'livres',
      icon: '📚',
    },
    {
      name: 'Auto & Moto',
      nameAr: 'سيارات ودراجات',
      slug: 'auto',
      icon: '🚗',
    },
    {
      name: 'Services',
      nameAr: 'خدمات',
      slug: 'services',
      icon: '🛠️',
    },
  ]

  for (const category of categories) {
    await prisma.category.upsert({
      where: { slug: category.slug },
      update: {},
      create: category,
    })
  }

  console.log('✅ Created categories')

  // You can add sample users and deals here if needed
  // Note: Users should be created through Supabase Auth
  // This is just for demonstration

  console.log('✅ Database seeding complete!')
}

main()
  .catch((e) => {
    console.error('❌ Seeding failed:', e)
    process.exit(1)
  })
  .finally(async () => {
    await prisma.$disconnect()
  })

