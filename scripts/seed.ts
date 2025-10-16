#!/usr/bin/env tsx
/**
 * Database Seeding Script - Morocco Deals
 * 
 * Seeds the database with realistic Moroccan data for local development.
 * Run with: npm run db:seed
 */

import { PrismaClient } from '@prisma/client'

const prisma = new PrismaClient()

function toMAD(value?: number | null) {
  if (value === undefined || value === null) return undefined
  return Math.round(value * 100)
}

function transformDealData(deal: any) {
  const { url, price, originalPrice, ...rest } = deal

  return {
    ...rest,
    ...(url ? { link: url } : {}),
    ...(price !== undefined ? { priceMAD: toMAD(price) ?? 0 } : {}),
    ...(originalPrice !== undefined ? { originalMAD: toMAD(originalPrice) } : {}),
  }
}

async function main() {
  console.log('🇲🇦 Starting Morocco Deals database seed...\n')

  // ============================================
  // 1. Categories (Moroccan Market)
  // ============================================
  console.log('📁 Creating categories...')

  const categories = await Promise.all([
    prisma.category.upsert({
      where: { slug: 'smartphones' },
      update: {},
      create: {
        name: 'Smartphones',
        nameAr: 'هواتف ذكية',
        slug: 'smartphones',
        icon: '📱',
      }),
    }),
    prisma.category.upsert({
      where: { slug: 'informatique' },
      update: {},
      create: {
        name: 'Informatique',
        nameAr: 'معلوماتية',
        slug: 'informatique',
        icon: '💻',
      }),
    }),
    prisma.category.upsert({
      where: { slug: 'jeux-video' },
      update: {},
      create: {
        name: 'Jeux vidéo',
        nameAr: 'ألعاب فيديو',
        slug: 'jeux-video',
        icon: '🎮',
      }),
    }),
    prisma.category.upsert({
      where: { slug: 'maison' },
      update: {},
      create: {
        name: 'Maison',
        nameAr: 'منزل',
        slug: 'maison',
        icon: '🏠',
      }),
    }),
    prisma.category.upsert({
      where: { slug: 'mode' },
      update: {},
      create: {
        name: 'Mode',
        nameAr: 'أزياء',
        slug: 'mode',
        icon: '👕',
      }),
    }),
    prisma.category.upsert({
      where: { slug: 'supermarche' },
      update: {},
      create: {
        name: 'Supermarché',
        nameAr: 'سوبرماركت',
        slug: 'supermarche',
        icon: '🛒',
      }),
    }),
    prisma.category.upsert({
      where: { slug: 'voyage' },
      update: {},
      create: {
        name: 'Voyage',
        nameAr: 'سفر',
        slug: 'voyage',
        icon: '✈️',
      }),
    }),
    prisma.category.upsert({
      where: { slug: 'services' },
      update: {},
      create: {
        name: 'Services',
        nameAr: 'خدمات',
        slug: 'services',
        icon: '🔧',
      }),
    }),
  ])

  console.log(`✅ Created ${categories.length} categories\n`)

  // ============================================
  // 2. Moroccan Merchants
  // ============================================
  console.log('🏪 Creating merchants...')

  const merchants = await Promise.all([
    prisma.merchant.upsert({
      where: { slug: 'jumia' },
      update: {},
      create: {
        name: 'Jumia',
        slug: 'jumia',
        domain: 'jumia.ma',
        website: 'https://www.jumia.ma',
      }),
    }),
    prisma.merchant.upsert({
      where: { slug: 'electroplanet' },
      update: {},
      create: {
        name: 'Electroplanet',
        slug: 'electroplanet',
        domain: 'electroplanet.ma',
        website: 'https://www.electroplanet.ma',
      }),
    }),
    prisma.merchant.upsert({
      where: { slug: 'marjane' },
      update: {},
      create: {
        name: 'Marjane',
        slug: 'marjane',
        domain: 'marjane.ma',
        website: 'https://www.marjane.ma',
      }),
    }),
    prisma.merchant.upsert({
      where: { slug: 'inwi' },
      update: {},
      create: {
        name: 'Inwi',
        slug: 'inwi',
        domain: 'inwi.ma',
        website: 'https://www.inwi.ma',
      }),
    }),
    prisma.merchant.upsert({
      where: { slug: 'orange-maroc' },
      update: {},
      create: {
        name: 'Orange Maroc',
        slug: 'orange-maroc',
        domain: 'orange.ma',
        website: 'https://www.orange.ma',
      }),
    }),
    prisma.merchant.upsert({
      where: { slug: 'iam-maroc-telecom' },
      update: {},
      create: {
        name: 'IAM Maroc Telecom',
        slug: 'iam-maroc-telecom',
        domain: 'iam.ma',
        website: 'https://www.iam.ma',
      }),
    }),
    prisma.merchant.upsert({
      where: { slug: 'decathlon-maroc' },
      update: {},
      create: {
        name: 'Decathlon Maroc',
        slug: 'decathlon-maroc',
        domain: 'decathlon.ma',
        website: 'https://www.decathlon.ma',
      }),
    }),
    prisma.merchant.upsert({
      where: { slug: 'aswak-assalam' },
      update: {},
      create: {
        name: 'Aswak Assalam',
        slug: 'aswak-assalam',
        domain: 'aswakassalam.com',
        website: 'https://www.aswakassalam.com',
      }),
    }),
    prisma.merchant.upsert({
      where: { slug: 'carrefour-maroc' },
      update: {},
      create: {
        name: 'Carrefour Maroc',
        slug: 'carrefour-maroc',
        domain: 'carrefour.ma',
        website: 'https://www.carrefour.ma',
      }),
    }),
    prisma.merchant.upsert({
      where: { slug: 'kitea' },
      update: {},
      create: {
        name: 'KITEA',
        slug: 'kitea',
        domain: 'kitea.ma',
        website: 'https://www.kitea.ma',
      }),
    }),
  ])

  console.log(`✅ Created ${merchants.length} merchants\n`)

  // ============================================
  // 3. Test Users
  // ============================================
  console.log('👤 Creating test users...')

  const users = await Promise.all([
    prisma.user.upsert({
      where: { email: 'ahmed@morocodeals.ma' },
      update: {},
      create: {
        email: 'ahmed@morocodeals.ma',
        username: 'ahmed_deals',
        role: 'USER',
      }),
    }),
    prisma.user.upsert({
      where: { email: 'fatima@morocodeals.ma' },
      update: {},
      create: {
        email: 'fatima@morocodeals.ma',
        username: 'fatima_shop',
        role: 'USER',
      }),
    }),
  ])

  console.log(`✅ Created ${users.length} test users\n`)

  // Helper to get category/merchant by slug
  const getCat = (slug: string) => categories.find(c => c.slug === slug)!
  const getMerchant = (slug: string) => merchants.find(m => m.slug === slug)!
  const user1 = users[0]
  const user2 = users[1]

  // Helper for future dates
  const daysFromNow = (days: number) => new Date(Date.now() + days * 24 * 60 * 60 * 1000)

  // ============================================
  // 4. Realistic Moroccan Deals (~25)
  // ============================================
  console.log('🔥 Creating sample deals...')

  const deals = await Promise.all([
    // SMARTPHONES
    prisma.deal.create({
      data: transformDealData({
        title: 'Samsung Galaxy A54 5G 128GB - Prix Choc',
        description: 'Samsung Galaxy A54 5G avec écran Super AMOLED 6.4", 128GB de stockage, 8GB RAM. Livraison gratuite partout au Maroc.',
        url: 'https://www.jumia.ma/samsung-galaxy-a54',
        price: 3299,
        originalPrice: 3999,
        categoryId: getCat('smartphones').id,
        merchantId: getMerchant('jumia').id,
        userId: user1.id,
        status: 'APPROVED',
        temperature: 320,
        tags: ['Samsung', 'Galaxy', '5G', 'Android'],
        isLocal: false,
      }),
    }),

    prisma.deal.create({
      data: transformDealData({
        title: 'iPhone 15 Pro Max 256GB Titanium',
        description: 'Apple iPhone 15 Pro Max 256GB, nouveau design en titane, puce A17 Pro. Garantie Apple 1 an.',
        url: 'https://www.electroplanet.ma/iphone-15-pro-max',
        price: 14999,
        originalPrice: 16499,
        categoryId: getCat('smartphones').id,
        merchantId: getMerchant('electroplanet').id,
        userId: user2.id,
        status: 'APPROVED',
        temperature: 420,
        tags: ['iPhone', 'Apple', 'Pro Max', 'Titanium'],
        isLocal: false,
        expiresAt: daysFromNow(3),
      }),
    }),

    prisma.deal.create({
      data: transformDealData({
        title: 'Xiaomi Redmi Note 13 Pro - Promo Flash',
        description: 'Xiaomi Redmi Note 13 Pro 256GB, caméra 200MP, charge rapide 67W. Stock limité!',
        url: 'https://www.jumia.ma/xiaomi-redmi-note-13',
        price: 2799,
        originalPrice: 3299,
        categoryId: getCat('smartphones').id,
        merchantId: getMerchant('jumia').id,
        userId: user1.id,
        status: 'APPROVED',
        temperature: 280,
        tags: ['Xiaomi', 'Redmi', 'Note'],
        isLocal: false,
        couponCode: 'REDMI50',
      }),
    }),

    // INFORMATIQUE
    prisma.deal.create({
      data: transformDealData({
        title: 'MacBook Air M2 13" 256GB - Gris Sidéral',
        description: 'Apple MacBook Air avec puce M2, écran Liquid Retina 13.6", 8GB RAM, 256GB SSD. Clavier AZERTY français.',
        url: 'https://www.electroplanet.ma/macbook-air-m2',
        price: 10999,
        originalPrice: 12499,
        categoryId: getCat('informatique').id,
        merchantId: getMerchant('electroplanet').id,
        userId: user2.id,
        status: 'APPROVED',
        temperature: 350,
        tags: ['MacBook', 'Apple', 'M2', 'Laptop'],
        isLocal: false,
      }),
    }),

    prisma.deal.create({
      data: transformDealData({
        title: 'HP Pavilion Gaming 15 - RTX 3050',
        description: 'PC portable HP Pavilion Gaming, Intel i5-12500H, RTX 3050 4GB, 16GB RAM, 512GB SSD, écran 144Hz.',
        url: 'https://www.jumia.ma/hp-pavilion-gaming',
        price: 7499,
        originalPrice: 8999,
        categoryId: getCat('informatique').id,
        merchantId: getMerchant('jumia').id,
        userId: user1.id,
        status: 'APPROVED',
        temperature: 260,
        tags: ['HP', 'Gaming', 'RTX', 'Laptop'],
        isLocal: false,
      }),
    }),

    prisma.deal.create({
      data: transformDealData({
        title: 'Écran Dell 27" 4K UHD - Casablanca',
        description: 'Moniteur Dell 27 pouces 4K UHD IPS, USB-C, à récupérer sur place à Casablanca Maarif.',
        url: 'https://www.electroplanet.ma/dell-monitor-27',
        price: 2999,
        categoryId: getCat('informatique').id,
        merchantId: getMerchant('electroplanet').id,
        userId: user1.id,
        status: 'APPROVED',
        temperature: 180,
        tags: ['Dell', 'Écran', '4K', 'Monitor'],
        isLocal: true,
        city: 'Casablanca',
      }),
    }),

    // JEUX VIDEO
    prisma.deal.create({
      data: transformDealData({
        title: 'PlayStation 5 Slim + Spider-Man 2',
        description: 'Console PS5 Slim 1TB avec Spider-Man 2 inclus. Garantie officielle Sony Maroc.',
        url: 'https://www.electroplanet.ma/ps5-slim-spiderman',
        price: 5499,
        originalPrice: 6299,
        categoryId: getCat('jeux-video').id,
        merchantId: getMerchant('electroplanet').id,
        userId: user2.id,
        status: 'APPROVED',
        temperature: 390,
        tags: ['PS5', 'PlayStation', 'Spider-Man', 'Gaming'],
        isLocal: false,
        expiresAt: daysFromNow(7),
      }),
    }),

    prisma.deal.create({
      data: transformDealData({
        title: 'Nintendo Switch OLED + Mario Kart 8',
        description: 'Nintendo Switch modèle OLED avec écran 7 pouces + Mario Kart 8 Deluxe.',
        url: 'https://www.jumia.ma/nintendo-switch-oled',
        price: 3499,
        categoryId: getCat('jeux-video').id,
        merchantId: getMerchant('jumia').id,
        userId: user1.id,
        status: 'APPROVED',
        temperature: 220,
        tags: ['Nintendo', 'Switch', 'OLED', 'Mario'],
        isLocal: false,
      }),
    }),

    prisma.deal.create({
      data: transformDealData({
        title: 'FIFA 24 PS5 - Édition Standard',
        description: 'EA Sports FC 24 (FIFA 24) pour PlayStation 5, édition standard avec HyperMotion V.',
        url: 'https://www.electroplanet.ma/fifa-24-ps5',
        price: 499,
        originalPrice: 699,
        categoryId: getCat('jeux-video').id,
        merchantId: getMerchant('electroplanet').id,
        userId: user2.id,
        status: 'APPROVED',
        temperature: 150,
        tags: ['FIFA', 'PS5', 'Football', 'EA Sports'],
        isLocal: false,
      }),
    }),

    // MAISON
    prisma.deal.create({
      data: transformDealData({
        title: 'Canapé 3 Places KITEA - Gris Moderne',
        description: 'Canapé convertible 3 places en tissu gris, avec coffre de rangement. Livraison et montage inclus Casablanca.',
        url: 'https://www.kitea.ma/canape-3-places',
        price: 4999,
        originalPrice: 6499,
        categoryId: getCat('maison').id,
        merchantId: getMerchant('kitea').id,
        userId: user1.id,
        status: 'APPROVED',
        temperature: 200,
        tags: ['Canapé', 'Meuble', 'Salon', 'KITEA'],
        isLocal: true,
        city: 'Casablanca',
      }),
    }),

    prisma.deal.create({
      data: transformDealData({
        title: 'Robot Aspirateur Xiaomi S10',
        description: 'Robot aspirateur et laveur Xiaomi S10, navigation laser, station auto-vidage, contrôle via app.',
        url: 'https://www.jumia.ma/xiaomi-robot-s10',
        price: 2999,
        originalPrice: 3999,
        categoryId: getCat('maison').id,
        merchantId: getMerchant('jumia').id,
        userId: user2.id,
        status: 'APPROVED',
        temperature: 270,
        tags: ['Xiaomi', 'Robot', 'Aspirateur', 'Smart Home'],
        isLocal: false,
      }),
    }),

    prisma.deal.create({
      data: transformDealData({
        title: 'Climatiseur Samsung 12000 BTU - Marrakech',
        description: 'Climatiseur Samsung inverter 12000 BTU A++, installation incluse à Marrakech.',
        url: 'https://www.electroplanet.ma/clim-samsung-12000',
        price: 3499,
        categoryId: getCat('maison').id,
        merchantId: getMerchant('electroplanet').id,
        userId: user1.id,
        status: 'APPROVED',
        temperature: 310,
        tags: ['Climatiseur', 'Samsung', 'Inverter', 'Clim'],
        isLocal: true,
        city: 'Marrakech',
        expiresAt: daysFromNow(5),
      }),
    }),

    // MODE
    prisma.deal.create({
      data: transformDealData({
        title: 'Nike Air Max 270 - Toutes Tailles',
        description: 'Baskets Nike Air Max 270 pour homme, toutes tailles disponibles, plusieurs coloris.',
        url: 'https://www.jumia.ma/nike-air-max-270',
        price: 899,
        originalPrice: 1299,
        categoryId: getCat('mode').id,
        merchantId: getMerchant('jumia').id,
        userId: user2.id,
        status: 'APPROVED',
        temperature: 190,
        tags: ['Nike', 'Air Max', 'Baskets', 'Sport'],
        isLocal: false,
      }),
    }),

    prisma.deal.create({
      data: transformDealData({
        title: 'Veste North Face - Collection Hiver',
        description: 'Veste The North Face imperméable pour homme, parfaite pour la montagne. Tailles S à XXL.',
        url: 'https://www.decathlon.ma/north-face-jacket',
        price: 1199,
        originalPrice: 1799,
        categoryId: getCat('mode').id,
        merchantId: getMerchant('decathlon-maroc').id,
        userId: user1.id,
        status: 'APPROVED',
        temperature: 160,
        tags: ['North Face', 'Veste', 'Hiver', 'Outdoor'],
        isLocal: false,
        couponCode: 'HIVER30',
      }),
    }),

    // SUPERMARCHÉ
    prisma.deal.create({
      data: transformDealData({
        title: 'Promo Ramadan: -30% sur tout Marjane',
        description: 'Réduction de 30% sur tous les produits alimentaires chez Marjane. Valable dans tous les magasins.',
        url: 'https://www.marjane.ma/promo-ramadan',
        price: 0,
        categoryId: getCat('supermarche').id,
        merchantId: getMerchant('marjane').id,
        userId: user1.id,
        status: 'APPROVED',
        temperature: 450,
        tags: ['Marjane', 'Promo', 'Ramadan', 'Alimentaire'],
        isLocal: true,
        city: 'Toutes les villes',
        expiresAt: daysFromNow(14),
        couponCode: 'RAMADAN30',
      }),
    }),

    prisma.deal.create({
      data: transformDealData({
        title: 'Huile d\'Olive Extra Vierge 5L - Aswak Assalam',
        description: 'Huile d\'olive extra vierge 100% marocaine, bidon de 5 litres. Qualité premium.',
        url: 'https://www.aswakassalam.com/huile-olive-5l',
        price: 249,
        originalPrice: 299,
        categoryId: getCat('supermarche').id,
        merchantId: getMerchant('aswak-assalam').id,
        userId: user2.id,
        status: 'APPROVED',
        temperature: 140,
        tags: ['Huile', 'Olive', 'Alimentaire', 'Maroc'],
        isLocal: false,
      }),
    }),

    prisma.deal.create({
      data: transformDealData({
        title: '3 pour 2 sur les produits laitiers - Carrefour',
        description: 'Promotion 3 pour le prix de 2 sur tous les yaourts et fromages chez Carrefour Maroc.',
        url: 'https://www.carrefour.ma/promo-laitier',
        price: 0,
        categoryId: getCat('supermarche').id,
        merchantId: getMerchant('carrefour-maroc').id,
        userId: user1.id,
        status: 'APPROVED',
        temperature: 180,
        tags: ['Carrefour', 'Laitier', 'Promo', '3pour2'],
        isLocal: false,
        expiresAt: daysFromNow(4),
      }),
    }),

    // VOYAGE
    prisma.deal.create({
      data: transformDealData({
        title: 'Vol Casablanca-Paris A/R à partir de 999 DH',
        description: 'Vols directs Casablanca-Paris avec Royal Air Maroc. Dates flexibles en mars 2025.',
        url: 'https://www.iam.ma/voyage/casa-paris',
        price: 999,
        categoryId: getCat('voyage').id,
        merchantId: getMerchant('iam-maroc-telecom').id,
        userId: user2.id,
        status: 'APPROVED',
        temperature: 380,
        tags: ['Vol', 'Paris', 'RAM', 'Voyage'],
        isLocal: false,
        expiresAt: daysFromNow(10),
      }),
    }),

    prisma.deal.create({
      data: transformDealData({
        title: 'Week-end à Marrakech: Hôtel 5* + Petit-déj',
        description: '2 nuits dans un hôtel 5 étoiles à Marrakech avec petit-déjeuner inclus. Valable jusqu\'en mai.',
        url: 'https://www.jumia.ma/hotel-marrakech',
        price: 1499,
        originalPrice: 2499,
        categoryId: getCat('voyage').id,
        merchantId: getMerchant('jumia').id,
        userId: user1.id,
        status: 'APPROVED',
        temperature: 240,
        tags: ['Marrakech', 'Hôtel', 'Week-end', 'Séjour'],
        isLocal: true,
        city: 'Marrakech',
      }),
    }),

    // SERVICES (Telecom)
    prisma.deal.create({
      data: transformDealData({
        title: 'Forfait Inwi 100 Go + Appels illimités',
        description: 'Forfait mobile Inwi: 100 Go internet 4G/5G + appels illimités vers tous les opérateurs. Engagement 12 mois.',
        url: 'https://www.inwi.ma/forfait-100go',
        price: 199,
        categoryId: getCat('services').id,
        merchantId: getMerchant('inwi').id,
        userId: user2.id,
        status: 'APPROVED',
        temperature: 290,
        tags: ['Inwi', 'Forfait', '100Go', 'Mobile'],
        isLocal: false,
      }),
    }),

    prisma.deal.create({
      data: transformDealData({
        title: 'Fibre Orange 500 Mbps + TV + Mobile',
        description: 'Pack Orange: Internet fibre 500 Mbps + TV (100 chaines) + ligne mobile 50 Go. Installation gratuite.',
        url: 'https://www.orange.ma/pack-fibre-500',
        price: 399,
        originalPrice: 499,
        categoryId: getCat('services').id,
        merchantId: getMerchant('orange-maroc').id,
        userId: user1.id,
        status: 'APPROVED',
        temperature: 330,
        tags: ['Orange', 'Fibre', 'Internet', 'TV'],
        isLocal: false,
      }),
    }),

    prisma.deal.create({
      data: transformDealData({
        title: 'IAM: Doublez votre Data pendant 6 mois',
        description: 'Maroc Telecom double votre forfait data pendant 6 mois. Offre réservée aux nouveaux clients.',
        url: 'https://www.iam.ma/promo-double-data',
        price: 149,
        categoryId: getCat('services').id,
        merchantId: getMerchant('iam-maroc-telecom').id,
        userId: user2.id,
        status: 'APPROVED',
        temperature: 210,
        tags: ['IAM', 'Data', 'Promo', 'Mobile'],
        isLocal: false,
        expiresAt: daysFromNow(20),
      }),
    }),

    // More variety
    prisma.deal.create({
      data: transformDealData({
        title: 'Tapis de Yoga Premium + Sac - Decathlon',
        description: 'Tapis de yoga antidérapant 5mm avec sac de transport. Parfait pour débutants et avancés.',
        url: 'https://www.decathlon.ma/tapis-yoga-premium',
        price: 299,
        originalPrice: 399,
        categoryId: getCat('mode').id,
        merchantId: getMerchant('decathlon-maroc').id,
        userId: user1.id,
        status: 'APPROVED',
        temperature: 120,
        tags: ['Yoga', 'Sport', 'Fitness', 'Decathlon'],
        isLocal: false,
      }),
    }),

    prisma.deal.create({
      data: transformDealData({
        title: 'Samsung Galaxy Watch 6 - Rabat',
        description: 'Montre connectée Samsung Galaxy Watch 6 40mm, GPS, suivi santé avancé. À retirer à Rabat Agdal.',
        url: 'https://www.electroplanet.ma/galaxy-watch-6',
        price: 1899,
        originalPrice: 2499,
        categoryId: getCat('smartphones').id,
        merchantId: getMerchant('electroplanet').id,
        userId: user2.id,
        status: 'APPROVED',
        temperature: 170,
        tags: ['Samsung', 'Watch', 'Smartwatch', 'Connected'],
        isLocal: true,
        city: 'Rabat',
      }),
    }),

    prisma.deal.create({
      data: transformDealData({
        title: 'Table à Manger Extensible 6-8 Personnes',
        description: 'Table à manger KITEA en bois massif, extensible de 6 à 8 personnes. Design moderne scandinave.',
        url: 'https://www.kitea.ma/table-extensible',
        price: 2999,
        categoryId: getCat('maison').id,
        merchantId: getMerchant('kitea').id,
        userId: user1.id,
        status: 'APPROVED',
        temperature: 110,
        tags: ['Table', 'Meuble', 'Salle à manger', 'KITEA'],
        isLocal: true,
        city: 'Casablanca',
      }),
    }),

    // One PENDING deal
    prisma.deal.create({
      data: transformDealData({
        title: 'AirPods Pro 2ème génération - Nouveauté',
        description: 'Apple AirPods Pro 2 avec suppression active du bruit, boîtier MagSafe, autonomie 6h.',
        url: 'https://www.jumia.ma/airpods-pro-2',
        price: 2299,
        categoryId: getCat('smartphones').id,
        merchantId: getMerchant('jumia').id,
        userId: user2.id,
        status: 'PENDING',
        temperature: 0,
        tags: ['Apple', 'AirPods', 'Pro', 'Écouteurs'],
        isLocal: false,
      }),
    }),
  ])

  console.log(`✅ Created ${deals.length} sample deals\n`)

  // ============================================
  // 5. Votes (to make /hot interesting)
  // ============================================
  console.log('👍 Creating votes...')

  const approvedDeals = deals.filter(d => d.status === 'APPROVED')
  let voteCount = 0

  // Top deals get more upvotes
  for (const deal of approvedDeals.slice(0, 5)) {
    try {
      await prisma.vote.create({
        data: { dealId: deal.id, userId: user1.id, delta: 1 },
      })
      await prisma.vote.create({
        data: { dealId: deal.id, userId: user2.id, delta: 1 },
      })
      voteCount += 2
    } catch (e) {
      // Ignore duplicate votes
    }
  }

  // Some deals get mixed votes
  for (const deal of approvedDeals.slice(5, 10)) {
    try {
      await prisma.vote.create({
        data: { dealId: deal.id, userId: user1.id, delta: 1 },
      })
      voteCount += 1
    } catch (e) {
      // Ignore
    }
  }

  // A few deals get downvotes
  for (const deal of approvedDeals.slice(15, 18)) {
    try {
      await prisma.vote.create({
        data: { dealId: deal.id, userId: user2.id, delta: -1 },
      })
      voteCount += 1
    } catch (e) {
      // Ignore
    }
  }

  console.log(`✅ Created ${voteCount} votes\n`)

  // ============================================
  // 6. Comments (3-4 deals with comments)
  // ============================================
  console.log('💬 Creating comments...')

  const dealsWithComments = approvedDeals.slice(0, 4)
  let commentCount = 0

  // iPhone deal
  if (dealsWithComments[0]) {
    await prisma.comment.create({
      data: {
        dealId: dealsWithComments[0].id,
        userId: user1.id,
        body: 'Excellent deal! Je viens d\'acheter, livraison rapide à Casablanca.',
      },
    })
    await prisma.comment.create({
      data: {
        dealId: dealsWithComments[0].id,
        userId: user2.id,
        body: 'Le prix est vraiment intéressant comparé aux autres sites. Merci!',
      },
    })
    commentCount += 2
  }

  // Samsung deal
  if (dealsWithComments[1]) {
    await prisma.comment.create({
      data: {
        dealId: dealsWithComments[1].id,
        userId: user2.id,
        body: 'Quelqu\'un sait si c\'est la version internationale ou la version GCC?',
      },
    })
    await prisma.comment.create({
      data: {
        dealId: dealsWithComments[1].id,
        userId: user1.id,
        body: 'C\'est la version internationale avec garantie Maroc. Vérifié!',
      },
    })
    commentCount += 2
  }

  // PS5 deal
  if (dealsWithComments[2]) {
    await prisma.comment.create({
      data: {
        dealId: dealsWithComments[2].id,
        userId: user1.id,
        body: '🔥🔥🔥 Meilleur prix que j\'ai vu! Stock limité attention.',
      },
    })
    await prisma.comment.create({
      data: {
        dealId: dealsWithComments[2].id,
        userId: user2.id,
        body: 'Deal expire dans 7 jours, ne ratez pas!',
      },
    })
    commentCount += 2
  }

  // Marjane promo
  if (dealsWithComments[3]) {
    await prisma.comment.create({
      data: {
        dealId: dealsWithComments[3].id,
        userId: user2.id,
        body: 'Valable dans tous les Marjane du Maroc, super pour le Ramadan!',
      },
    })
    commentCount += 1
  }

  console.log(`✅ Created ${commentCount} comments\n`)

  // ============================================
  // Summary
  // ============================================
  console.log('═══════════════════════════════════════════════════════')
  console.log('✅ Morocco Deals - Database seeded successfully!\n')
  console.log(`📊 Summary:`)
  console.log(`   • ${categories.length} categories`)
  console.log(`   • ${merchants.length} Moroccan merchants`)
  console.log(`   • ${users.length} test users`)
  console.log(`   • ${deals.length} deals (${deals.filter(d => d.status === 'APPROVED').length} approved, ${deals.filter(d => d.status === 'PENDING').length} pending)`)
  console.log(`   • ${voteCount} votes`)
  console.log(`   • ${commentCount} comments`)
  console.log(`   • ${deals.filter(d => d.isLocal).length} local deals`)
  console.log(`   • ${deals.filter(d => d.expiresAt).length} deals with expiration`)
  console.log('\n🇲🇦 Moroccan cities: Casablanca, Rabat, Marrakech, Fes, Tangier, Agadir')
  console.log('💰 Prices in MAD (Moroccan Dirham)')
  console.log('\n💡 Next steps:')
  console.log('   1. npm run search:reindex')
  console.log('   2. npm run dev')
  console.log('   3. Visit: http://localhost:3000/fr/hot')
  console.log('═══════════════════════════════════════════════════════\n')
}

main()
  .catch((error) => {
    console.error('❌ Error seeding database:', error)
    process.exit(1)
  })
  .finally(async () => {
    await prisma.$disconnect()
  })
