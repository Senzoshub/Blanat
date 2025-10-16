/**
 * Mock data for development and fallback when Prisma is not available
 */

export const mockDeals = [
  {
    id: "mock-1",
    title: "iPhone 15 Pro Max - 256GB - Remise exceptionnelle sur le dernier modèle",
    description: "Le tout dernier iPhone 15 Pro Max avec puce A17 Pro, caméra 48MP et design en titane. Livraison gratuite au Maroc.",
    imageUrl: undefined,
    price: 8999,
    originalPrice: 12999,
    discount: 31,
    merchant: {
      name: "Jumia",
      logoUrl: undefined,
    },
    user: {
      name: "Ahmed M.",
      avatarUrl: undefined,
    },
    city: "Casablanca",
    isLocal: false,
    createdAt: new Date(Date.now() - 2 * 60 * 60 * 1000), // 2h ago
    expiresAt: new Date(Date.now() + 24 * 60 * 60 * 1000), // 1j restant
    hotScore: 420,
    votes: {
      upvotes: 89,
      downvotes: 12,
    },
    tags: ["Apple", "Premium", "Technologie"],
    commentsCount: 23,
    url: "https://jumia.ma/iphone-15-pro-max"
  },
  {
    id: "mock-2", 
    title: "Pack 3 T-shirts Uniqlo - Coton bio - Plusieurs couleurs disponibles",
    description: "Pack de 3 t-shirts en coton bio, coupe confortable, plusieurs couleurs au choix. Idéal pour l'été.",
    imageUrl: undefined,
    price: 299,
    originalPrice: 450,
    discount: 34,
    merchant: {
      name: "Marjane",
      logoUrl: undefined,
    },
    user: {
      name: "Fatima K.",
      avatarUrl: undefined,
    },
    city: "Rabat",
    isLocal: true,
    createdAt: new Date(Date.now() - 4 * 60 * 60 * 1000), // 4h ago
    expiresAt: new Date(Date.now() + 48 * 60 * 60 * 1000), // 2j restants
    hotScore: 280,
    votes: {
      upvotes: 45,
      downvotes: 8,
    },
    tags: ["Mode", "Coton", "Pack"],
    commentsCount: 12,
    url: "https://marjane.ma/tshirts-uniqlo"
  },
  {
    id: "mock-3",
    title: "Chaussures Nike Air Max 90 - Toutes tailles - Collection 2024",
    description: "Les légendaires Nike Air Max 90 dans une nouvelle édition colorée. Confort maximal et style intemporel.",
    imageUrl: undefined,
    price: 799,
    originalPrice: 1200,
    discount: 33,
    merchant: {
      name: "Decathlon",
      logoUrl: undefined,
    },
    user: {
      name: "Youssef A.",
      avatarUrl: undefined,
    },
    city: "Marrakech",
    isLocal: true,
    createdAt: new Date(Date.now() - 6 * 60 * 60 * 1000), // 6h ago
    expiresAt: new Date(Date.now() + 72 * 60 * 60 * 1000), // 3j restants
    hotScore: 350,
    votes: {
      upvotes: 67,
      downvotes: 15,
    },
    tags: ["Nike", "Sport", "Chaussures"],
    commentsCount: 18,
    url: "https://decathlon.ma/nike-air-max-90"
  },
  {
    id: "mock-4",
    title: "MacBook Air M2 - 13 pouces - 256GB - Gris sidéral",
    description: "MacBook Air avec puce M2, 13 pouces, 256GB de stockage. Parfait pour le travail et les études.",
    imageUrl: undefined,
    price: 8999,
    originalPrice: 10999,
    discount: 18,
    merchant: {
      name: "Electroplanet",
      logoUrl: undefined,
    },
    user: {
      name: "Laila B.",
      avatarUrl: undefined,
    },
    city: "Casablanca",
    isLocal: false,
    createdAt: new Date(Date.now() - 8 * 60 * 60 * 1000), // 8h ago
    expiresAt: new Date(Date.now() + 5 * 24 * 60 * 60 * 1000), // 5j restants
    hotScore: 380,
    votes: {
      upvotes: 92,
      downvotes: 7,
    },
    tags: ["Apple", "Laptop", "M2"],
    commentsCount: 31,
    url: "https://electroplanet.ma/macbook-air-m2"
  },
  {
    id: "mock-5",
    title: "AirPods Pro 2ème génération - Réduction limitée",
    description: "AirPods Pro avec réduction active du bruit, audio spatial et boîtier de charge MagSafe.",
    imageUrl: undefined,
    price: 2499,
    originalPrice: 3299,
    discount: 24,
    merchant: {
      name: "Inwi Store",
      logoUrl: undefined,
    },
    user: {
      name: "Omar T.",
      avatarUrl: undefined,
    },
    city: "Fès",
    isLocal: true,
    createdAt: new Date(Date.now() - 12 * 60 * 60 * 1000), // 12h ago
    expiresAt: new Date(Date.now() + 2 * 24 * 60 * 60 * 1000), // 2j restants
    hotScore: 290,
    votes: {
      upvotes: 56,
      downvotes: 9,
    },
    tags: ["Apple", "Audio", "AirPods"],
    commentsCount: 15,
    url: "https://inwi.ma/airpods-pro"
  }
]

export const mockHotDeals = [
  {
    id: "hot-1",
    title: "Samsung Galaxy S24 Ultra - 512GB - Noir titane",
    description: "Le flagship Samsung avec S Pen, caméra 200MP et batterie longue durée.",
    imageUrl: undefined,
    price: 11999,
    originalPrice: 14999,
    discount: 20,
    merchant: {
      name: "Orange Maroc",
      logoUrl: undefined,
    },
    user: {
      name: "Hassan M.",
      avatarUrl: undefined,
    },
    city: "Casablanca",
    isLocal: false,
    createdAt: new Date(Date.now() - 1 * 60 * 60 * 1000), // 1h ago
    expiresAt: new Date(Date.now() + 24 * 60 * 60 * 1000), // 1j restant
    hotScore: 480,
    votes: {
      upvotes: 156,
      downvotes: 12,
    },
    tags: ["Samsung", "Smartphone", "Flagship"],
    commentsCount: 42,
    url: "https://orange.ma/galaxy-s24-ultra"
  },
  {
    id: "hot-2",
    title: "PlayStation 5 - Console + 2 manettes - Bundle exclusif",
    description: "Console PS5 avec 2 manettes DualSense et 3 jeux inclus. Stock limité.",
    imageUrl: undefined,
    price: 5999,
    originalPrice: 7999,
    discount: 25,
    merchant: {
      name: "Geant Casino",
      logoUrl: undefined,
    },
    user: {
      name: "Karim L.",
      avatarUrl: undefined,
    },
    city: "Rabat",
    isLocal: true,
    createdAt: new Date(Date.now() - 3 * 60 * 60 * 1000), // 3h ago
    expiresAt: new Date(Date.now() + 6 * 24 * 60 * 60 * 1000), // 6j restants
    hotScore: 450,
    votes: {
      upvotes: 134,
      downvotes: 8,
    },
    tags: ["PlayStation", "Gaming", "Console"],
    commentsCount: 67,
    url: "https://geantcasino.ma/ps5-bundle"
  },
  {
    id: "hot-3",
    title: "iPad Pro 12.9 - M2 - 256GB - WiFi + Cellular",
    description: "iPad Pro avec puce M2, écran Liquid Retina XDR et Apple Pencil compatible.",
    imageUrl: undefined,
    price: 8999,
    originalPrice: 11999,
    discount: 25,
    merchant: {
      name: "Carrefour Maroc",
      logoUrl: undefined,
    },
    user: {
      name: "Aicha R.",
      avatarUrl: undefined,
    },
    city: "Marrakech",
    isLocal: false,
    createdAt: new Date(Date.now() - 5 * 60 * 60 * 1000), // 5h ago
    expiresAt: new Date(Date.now() + 4 * 24 * 60 * 60 * 1000), // 4j restants
    hotScore: 420,
    votes: {
      upvotes: 98,
      downvotes: 6,
    },
    tags: ["Apple", "iPad", "Pro"],
    commentsCount: 29,
    url: "https://carrefour.ma/ipad-pro-m2"
  },
  {
    id: "hot-4",
    title: "Cafetière Nespresso Vertuo - Machine + 100 capsules",
    description: "Machine Nespresso Vertuo avec 100 capsules offertes. Livraison gratuite.",
    imageUrl: undefined,
    price: 1299,
    originalPrice: 1899,
    discount: 32,
    merchant: {
      name: "KITEA",
      logoUrl: undefined,
    },
    user: {
      name: "Mohamed K.",
      avatarUrl: undefined,
    },
    city: "Casablanca",
    isLocal: true,
    createdAt: new Date(Date.now() - 7 * 60 * 60 * 1000), // 7h ago
    expiresAt: new Date(Date.now() + 3 * 24 * 60 * 60 * 1000), // 3j restants
    hotScore: 390,
    votes: {
      upvotes: 76,
      downvotes: 4,
    },
    tags: ["Nespresso", "Café", "Maison"],
    commentsCount: 21,
    url: "https://kitea.ma/nespresso-vertuo"
  },
  {
    id: "hot-5",
    title: "Montre Apple Watch Series 9 - GPS + Cellular - 45mm",
    description: "Apple Watch Series 9 avec GPS et Cellular, écran Always-On et détection de chute.",
    imageUrl: undefined,
    price: 3999,
    originalPrice: 4999,
    discount: 20,
    merchant: {
      name: "Aswak Assalam",
      logoUrl: undefined,
    },
    user: {
      name: "Nadia S.",
      avatarUrl: undefined,
    },
    city: "Fès",
    isLocal: true,
    createdAt: new Date(Date.now() - 9 * 60 * 60 * 1000), // 9h ago
    expiresAt: new Date(Date.now() + 5 * 24 * 60 * 60 * 1000), // 5j restants
    hotScore: 360,
    votes: {
      upvotes: 83,
      downvotes: 7,
    },
    tags: ["Apple", "Watch", "Smartwatch"],
    commentsCount: 19,
    url: "https://aswakassalam.ma/apple-watch-9"
  }
]
