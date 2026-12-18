const bcrypt = require("bcryptjs");
const { validateEnv } = require("../config/env");
const { prisma, connectDatabase, disconnectDatabase } = require("../config/database");

const CLOUDINARY_AVATARS = {
  admin: "https://res.cloudinary.com/cbt80w6d/image/upload/v1797602540/faxhion/seed/avatars/avatar_admin.jpg",
  seller1: "https://res.cloudinary.com/cbt80w6d/image/upload/v1797602541/faxhion/seed/avatars/avatar_seller_1.jpg",
  seller2: "https://res.cloudinary.com/cbt80w6d/image/upload/v1797602542/faxhion/seed/avatars/avatar_seller_2.jpg",
  customer1: "https://res.cloudinary.com/cbt80w6d/image/upload/v1797602543/faxhion/seed/avatars/avatar_customer_1.jpg",
  customer2: "https://res.cloudinary.com/cbt80w6d/image/upload/v1797602544/faxhion/seed/avatars/avatar_customer_2.jpg",
};

const CLOUDINARY_PRODUCTS: Record<number, string> = {
  1: "https://res.cloudinary.com/cbt80w6d/image/upload/v1797602545/faxhion/seed/products/prod_1.png",
  2: "https://res.cloudinary.com/cbt80w6d/image/upload/v1797602546/faxhion/seed/products/prod_2.png",
  3: "https://res.cloudinary.com/cbt80w6d/image/upload/v1797602549/faxhion/seed/products/prod_3.jpg",
  4: "https://res.cloudinary.com/cbt80w6d/image/upload/v1797602551/faxhion/seed/products/prod_4.jpg",
  5: "https://res.cloudinary.com/cbt80w6d/image/upload/v1797602552/faxhion/seed/products/prod_5.png",
  6: "https://res.cloudinary.com/cbt80w6d/image/upload/v1797602553/faxhion/seed/products/prod_6.png",
  7: "https://res.cloudinary.com/cbt80w6d/image/upload/v1797602556/faxhion/seed/products/prod_7.jpg",
  8: "https://res.cloudinary.com/cbt80w6d/image/upload/v1797602556/faxhion/seed/products/prod_8.png",
  9: "https://res.cloudinary.com/cbt80w6d/image/upload/v1797602560/faxhion/seed/products/prod_9.jpg",
  10: "https://res.cloudinary.com/cbt80w6d/image/upload/v1797602562/faxhion/seed/products/prod_10.jpg",
  11: "https://res.cloudinary.com/cbt80w6d/image/upload/v1797602563/faxhion/seed/products/prod_11.png",
  12: "https://res.cloudinary.com/cbt80w6d/image/upload/v1797602565/faxhion/seed/products/prod_12.jpg",
  13: "https://res.cloudinary.com/cbt80w6d/image/upload/v1797602568/faxhion/seed/products/prod_13.jpg",
  14: "https://res.cloudinary.com/cbt80w6d/image/upload/v1797602570/faxhion/seed/products/prod_14.jpg",
  15: "https://res.cloudinary.com/cbt80w6d/image/upload/v1797602571/faxhion/seed/products/prod_15.png",
  16: "https://res.cloudinary.com/cbt80w6d/image/upload/v1797602573/faxhion/seed/products/prod_16.png",
  17: "https://res.cloudinary.com/cbt80w6d/image/upload/v1797602576/faxhion/seed/products/prod_17.jpg",
  18: "https://res.cloudinary.com/cbt80w6d/image/upload/v1797602578/faxhion/seed/products/prod_18.jpg",
  19: "https://res.cloudinary.com/cbt80w6d/image/upload/v1797602580/faxhion/seed/products/prod_19.jpg",
  20: "https://res.cloudinary.com/cbt80w6d/image/upload/v1797602581/faxhion/seed/products/prod_20.jpg",
  21: "https://res.cloudinary.com/cbt80w6d/image/upload/v1797602583/faxhion/seed/products/prod_21.jpg",
  22: "https://res.cloudinary.com/cbt80w6d/image/upload/v1797602584/faxhion/seed/products/prod_22.png",
  23: "https://res.cloudinary.com/cbt80w6d/image/upload/v1797602587/faxhion/seed/products/prod_23.jpg",
  24: "https://res.cloudinary.com/cbt80w6d/image/upload/v1797602589/faxhion/seed/products/prod_24.jpg",
};

function buildVariants(
  productId: number,
  colors: string[],
  sizes: string[],
  baseStock = 18
) {
  const variants: Array<{
    sku: string;
    color: string;
    size: string;
    stock: number;
    price: number | null;
  }> = [];
  for (const color of colors) {
    for (const size of sizes) {
      variants.push({
        sku: `FX-${productId}-${color.toUpperCase().slice(0, 3)}-${size}`,
        color,
        size,
        stock: baseStock,
        price: null,
      });
    }
  }
  return variants;
}

async function clearDatabase() {
  console.log("[Seed] Clearing all collections...");
  await Promise.all([
    prisma.auditLog.deleteMany({}),
    prisma.siteSetting.deleteMany({}),
    prisma.couponUsage.deleteMany({}),
    prisma.notification.deleteMany({}),
    prisma.chatMessage.deleteMany({}),
    prisma.flashSale.deleteMany({}),
    prisma.payoutRequest.deleteMany({}),
    prisma.review.deleteMany({}),
    prisma.order.deleteMany({}),
    prisma.product.deleteMany({}),
    prisma.shop.deleteMany({}),
    prisma.coupon.deleteMany({}),
    prisma.category.deleteMany({}),
    prisma.passwordReset.deleteMany({}),
    prisma.counter.deleteMany({}),
    prisma.user.deleteMany({}),
  ]);
  console.log("[Seed] Database cleared.");
}

async function seedAll() {
  validateEnv();
  await connectDatabase();

  await clearDatabase();

  // 1. Site Settings
  await prisma.siteSetting.create({
    data: {
      id: "default",
      siteName: "Faxhion",
      logoUrl: "",
      heroTitle: "New Collections For Everyone",
      bankId: "MB",
      bankAccount: "0865213404",
      bankAccountName: "FAXHION MARKETPLACE",
      defaultShippingFee: 5,
      freeShippingThreshold: 100,
      defaultCommissionRate: 0.1,
      defaultCurrency: "USD",
      exchangeRateVnd: 25000,
      termsContent:
        "Welcome to Faxhion Marketplace. All orders are protected by Faxhion Escrow and 7-day return guarantee.",
      returnPolicyContent:
        "Returns & refunds are accepted within 7 days of delivery with photo evidence.",
    },
  });

  // 2. Users (Admin, 2 Sellers, 2 Customers)
  const [adminHash, sellerHash, customerHash] = await Promise.all([
    bcrypt.hash("Admin@123", 10),
    bcrypt.hash("Seller@123", 10),
    bcrypt.hash("Customer@123", 10),
  ]);

  const adminUser = await prisma.user.create({
    data: {
      username: "Faxhion Admin",
      email: "admin@faxhion.com",
      password: adminHash,
      role: "ADMIN",
      avatar_url: CLOUDINARY_AVATARS.admin,
      phoneNumber: "0901000001",
      address: "123 Nguyen Hue, District 1, Ho Chi Minh City",
      addresses: [
        {
          id: "addr_admin_1",
          label: "HQ Office",
          recipientName: "Faxhion Admin",
          phoneNumber: "0901000001",
          street: "123 Nguyen Hue",
          ward: "Ben Nghe",
          district: "District 1",
          city: "Ho Chi Minh City",
          isDefault: true,
        },
      ],
    },
  });

  const sellerUrban = await prisma.user.create({
    data: {
      username: "Minh Tuan (Urban Seller)",
      email: "seller@faxhion.com",
      password: sellerHash,
      role: "SELLER",
      avatar_url: CLOUDINARY_AVATARS.seller1,
      phoneNumber: "0902000002",
      address: "45 Le Loi, District 1, Ho Chi Minh City",
      addresses: [],
    },
  });

  const sellerLuxe = await prisma.user.create({
    data: {
      username: "Ngoc Anh (Luxe Studio)",
      email: "boutique@faxhion.com",
      password: sellerHash,
      role: "SELLER",
      avatar_url: CLOUDINARY_AVATARS.seller2,
      phoneNumber: "0903000003",
      address: "88 Trang Tien, Hoan Kiem, Ha Noi",
      addresses: [],
    },
  });

  const customerMain = await prisma.user.create({
    data: {
      username: "Nguyen Hoang Nam",
      email: "customer@faxhion.com",
      password: customerHash,
      role: "CUSTOMER",
      avatar_url: CLOUDINARY_AVATARS.customer1,
      phoneNumber: "0909123456",
      address: "215 Dien Bien Phu, Binh Thanh, Ho Chi Minh City",
      addresses: [
        {
          id: "addr_cust_1",
          label: "Home",
          recipientName: "Nguyen Hoang Nam",
          phoneNumber: "0909123456",
          street: "215 Dien Bien Phu",
          ward: "Ward 15",
          district: "Binh Thanh",
          city: "Ho Chi Minh City",
          isDefault: true,
        },
        {
          id: "addr_cust_2",
          label: "Office",
          recipientName: "Nguyen Hoang Nam",
          phoneNumber: "0909123456",
          street: "Bitexco Tower, 2 Hai Trieu",
          ward: "Ben Nghe",
          district: "District 1",
          city: "Ho Chi Minh City",
          isDefault: false,
        },
      ],
      wishlist: [1, 4, 9, 13],
      cartData: {
        "1::M::Black": 1,
        "9::L::Navy": 1,
      },
      totalOrdersCount: 4,
      cancelCount: 0,
    },
  });

  const customerLinh = await prisma.user.create({
    data: {
      username: "Tran Khanh Linh",
      email: "linh@faxhion.com",
      password: customerHash,
      role: "CUSTOMER",
      avatar_url: CLOUDINARY_AVATARS.customer2,
      phoneNumber: "0918888999",
      address: "18 Pham Ngoc Thach, Dong Da, Ha Noi",
      addresses: [
        {
          id: "addr_linh_1",
          label: "Home",
          recipientName: "Tran Khanh Linh",
          phoneNumber: "0918888999",
          street: "18 Pham Ngoc Thach",
          ward: "Kim Lien",
          district: "Dong Da",
          city: "Ha Noi",
          isDefault: true,
        },
      ],
      wishlist: [2, 6, 17],
      totalOrdersCount: 2,
      cancelCount: 0,
    },
  });

  // 3. Shops (3 Active Multi-Vendor Shops)
  const shopOfficial = await prisma.shop.create({
    data: {
      ownerId: adminUser.id,
      ownerName: adminUser.username,
      name: "Faxhion Official",
      slug: "faxhion-official",
      description:
        "Official Faxhion LazMall Flagship Store — 100% Authentic Collections & Express Shipping.",
      commissionRate: 0.05,
      escrowDays: 3,
      pendingBalance: 145,
      balance: 1850.5,
      totalEarned: 4620,
      status: "ACTIVE",
    },
  });

  const shopUrban = await prisma.shop.create({
    data: {
      ownerId: sellerUrban.id,
      ownerName: sellerUrban.username,
      name: "Urban Streetwear VN",
      slug: "urban-streetwear-vn",
      description:
        "Modern streetwear, oversized hoodies, bomber jackets & everyday essentials.",
      commissionRate: 0.1,
      escrowDays: 3,
      pendingBalance: 162,
      balance: 480,
      totalEarned: 1340,
      status: "ACTIVE",
    },
  });

  const shopLuxe = await prisma.shop.create({
    data: {
      ownerId: sellerLuxe.id,
      ownerName: sellerLuxe.username,
      name: "Luxe Minimalist Studio",
      slug: "luxe-minimalist-studio",
      description:
        "Tailored office wear, silk blouses, pleated dresses & minimalist accessories.",
      commissionRate: 0.1,
      escrowDays: 3,
      pendingBalance: 98,
      balance: 315,
      totalEarned: 920,
      status: "ACTIVE",
    },
  });

  // 4. Categories (4 categories)
  await prisma.category.createMany({
    data: [
      {
        slug: "women",
        name: "Women",
        description: "Women's dresses, blouses, blazers & seasonal collections",
        sortOrder: 1,
        isActive: true,
      },
      {
        slug: "men",
        name: "Men",
        description: "Men's streetwear, jackets, shirts & tailored essentials",
        sortOrder: 2,
        isActive: true,
      },
      {
        slug: "kid",
        name: "Kids",
        description: "Comfortable, playful outfits for kids & juniors",
        sortOrder: 3,
        isActive: true,
      },
      {
        slug: "accessories",
        name: "Accessories",
        description: "Bags, caps, scarves & fashion essentials",
        sortOrder: 4,
        isActive: true,
      },
    ],
  });

  // 5. Products (24 rich products with real uploaded images & SKU variants)
  const catalogSeed = [
    // WOMEN (8)
    {
      productId: 1,
      slug: "striped-flutter-sleeve-peplum-blouse",
      shop: shopOfficial,
      name: "Striped Flutter Sleeve Overlap Collar Peplum Blouse",
      category: "women",
      old_price: 85,
      new_price: 52,
      soldCount: 142,
      averageRating: 4.9,
      reviewCount: 3,
      colors: ["Black", "White", "Beige"],
      sizes: ["S", "M", "L", "XL"],
      description:
        "Breathable lightweight woven peplum blouse with flutter sleeves and tailored waist tie. Ideal for office and weekend brunch.",
    },
    {
      productId: 2,
      slug: "silk-satin-midi-wrap-dress",
      shop: shopLuxe,
      name: "Silk Satin Midi Wrap Dress — Champagne",
      category: "women",
      old_price: 120,
      new_price: 78,
      soldCount: 96,
      averageRating: 4.8,
      reviewCount: 2,
      colors: ["Beige", "Black"],
      sizes: ["S", "M", "L"],
      description:
        "Fluid satin wrap dress featuring an adjustable side tie and draped V-neckline for effortless elegance.",
    },
    {
      productId: 3,
      slug: "tailored-double-breasted-blazer",
      shop: shopLuxe,
      name: "Tailored Double-Breasted Wool Blend Blazer",
      category: "women",
      old_price: 145,
      new_price: 99,
      soldCount: 84,
      averageRating: 4.9,
      reviewCount: 1,
      colors: ["Navy", "Black", "Beige"],
      sizes: ["S", "M", "L", "XL"],
      description:
        "Structured double-breasted blazer with peak lapels, satin lining, and functional welt pockets.",
    },
    {
      productId: 4,
      slug: "ribbed-knit-cropped-cardigan",
      shop: shopOfficial,
      name: "Soft Ribbed Knit Cropped Cardigan",
      category: "women",
      old_price: 68,
      new_price: 44,
      soldCount: 118,
      averageRating: 4.7,
      reviewCount: 1,
      colors: ["White", "Beige", "Black"],
      sizes: ["S", "M", "L"],
      description:
        "Fine-gauge cotton-blend ribbed cardigan with pearlized buttons and relaxed cropped silhouette.",
    },
    {
      productId: 5,
      slug: "high-waist-pleated-wide-leg-trousers",
      shop: shopLuxe,
      name: "High-Waist Pleated Wide-Leg Trousers",
      category: "women",
      old_price: 92,
      new_price: 64,
      soldCount: 73,
      averageRating: 4.6,
      reviewCount: 0,
      colors: ["Black", "Beige", "Navy"],
      sizes: ["S", "M", "L", "XL"],
      description:
        "Wrinkle-resistant drape fabric trousers with front pleats and elongating wide-leg cut.",
    },
    {
      productId: 6,
      slug: "floral-chiffon-tiered-summer-dress",
      shop: shopOfficial,
      name: "Floral Chiffon Tiered Summer Maxi Dress",
      category: "women",
      old_price: 110,
      new_price: 69,
      soldCount: 65,
      averageRating: 4.8,
      reviewCount: 1,
      colors: ["White", "Beige"],
      sizes: ["S", "M", "L"],
      description:
        "Airy chiffon tiered dress with soft cotton lining and delicate botanical print.",
    },
    {
      productId: 7,
      slug: "oversized-denim-trucker-jacket-women",
      shop: shopUrban,
      name: "Washed Oversized Denim Trucker Jacket",
      category: "women",
      old_price: 98,
      new_price: 68,
      soldCount: 54,
      averageRating: 4.7,
      reviewCount: 0,
      colors: ["Navy", "Black"],
      sizes: ["S", "M", "L", "XL"],
      description:
        "12oz vintage-wash cotton denim jacket with dropped shoulders and matte silver hardware.",
    },
    {
      productId: 8,
      slug: "minimalist-linen-button-down-shirt",
      shop: shopLuxe,
      name: "Breathable French Linen Button-Down Shirt",
      category: "women",
      old_price: 75,
      new_price: 49,
      soldCount: 89,
      averageRating: 4.8,
      reviewCount: 0,
      colors: ["White", "Beige", "Navy"],
      sizes: ["S", "M", "L", "XL"],
      description:
        "100% European flax linen shirt, garment-washed for immediate softness and cool comfort.",
    },

    // MEN (8)
    {
      productId: 9,
      slug: "men-green-zippered-slim-fit-bomber-jacket",
      shop: shopUrban,
      name: "Men Full-Zip Slim Fit Bomber Jacket",
      category: "men",
      old_price: 125,
      new_price: 85,
      soldCount: 164,
      averageRating: 4.9,
      reviewCount: 2,
      colors: ["Navy", "Black"],
      sizes: ["M", "L", "XL", "XXL"],
      description:
        "Water-repellent nylon shell bomber jacket with rib-knit collar, utility sleeve pocket, and breathable mesh lining.",
    },
    {
      productId: 10,
      slug: "heavyweight-boxy-streetwear-hoodie",
      shop: shopUrban,
      name: "Heavyweight 420GSM Boxy Streetwear Hoodie",
      category: "men",
      old_price: 95,
      new_price: 62,
      soldCount: 132,
      averageRating: 4.8,
      reviewCount: 1,
      colors: ["Black", "White", "Navy"],
      sizes: ["M", "L", "XL", "XXL"],
      description:
        "Ultra-plush 420GSM combed cotton fleece hoodie with double-lined hood and structured boxy fit.",
    },
    {
      productId: 11,
      slug: "classic-oxford-button-down-shirt",
      shop: shopOfficial,
      name: "Classic Slim Oxford Button-Down Shirt",
      category: "men",
      old_price: 72,
      new_price: 46,
      soldCount: 108,
      averageRating: 4.7,
      reviewCount: 0,
      colors: ["White", "Navy", "Black"],
      sizes: ["S", "M", "L", "XL", "XXL"],
      description:
        "Crisp cotton Oxford shirt tailored for smart-casual layering with reinforced collar stays.",
    },
    {
      productId: 12,
      slug: "cargo-relaxed-tapered-joggers",
      shop: shopUrban,
      name: "Tech-Cotton Cargo Tapered Joggers",
      category: "men",
      old_price: 82,
      new_price: 55,
      soldCount: 91,
      averageRating: 4.6,
      reviewCount: 0,
      colors: ["Black", "Beige", "Navy"],
      sizes: ["M", "L", "XL", "XXL"],
      description:
        "Stretch twill cargo joggers with 6 pockets, elastic drawcord waist, and clean tapered ankle.",
    },
    {
      productId: 13,
      slug: "merino-wool-crewneck-sweater",
      shop: shopOfficial,
      name: "Fine Merino Wool Crewneck Sweater",
      category: "men",
      old_price: 115,
      new_price: 79,
      soldCount: 77,
      averageRating: 4.9,
      reviewCount: 1,
      colors: ["Navy", "Black", "Beige"],
      sizes: ["S", "M", "L", "XL"],
      description:
        "Lightweight itch-free Australian Merino wool sweater regulating warmth across seasons.",
    },
    {
      productId: 14,
      slug: "selvedge-straight-fit-raw-denim",
      shop: shopUrban,
      name: "Japanese Selvedge Straight-Fit Denim Jeans",
      category: "men",
      old_price: 135,
      new_price: 92,
      soldCount: 61,
      averageRating: 4.8,
      reviewCount: 0,
      colors: ["Navy", "Black"],
      sizes: ["M", "L", "XL", "XXL"],
      description:
        "13.5oz indigo selvedge denim crafted for durability and custom fade character.",
    },
    {
      productId: 15,
      slug: "pique-cotton-breathable-polo",
      shop: shopOfficial,
      name: "Signature Piqué Cotton Polo Shirt",
      category: "men",
      old_price: 58,
      new_price: 38,
      soldCount: 124,
      averageRating: 4.7,
      reviewCount: 0,
      colors: ["White", "Navy", "Black"],
      sizes: ["S", "M", "L", "XL", "XXL"],
      description:
        "Moisture-wicking honeycomb piqué knit polo with ribbed collar and side hem vents.",
    },
    {
      productId: 16,
      slug: "relaxed-corduroy-overshirt-jacket",
      shop: shopUrban,
      name: "Relaxed Corduroy Utility Overshirt",
      category: "men",
      old_price: 89,
      new_price: 59,
      soldCount: 48,
      averageRating: 4.7,
      reviewCount: 0,
      colors: ["Beige", "Black", "Navy"],
      sizes: ["M", "L", "XL"],
      description:
        "8-wale plush cotton corduroy overshirt designed to wear open over tees or buttoned as a shirt.",
    },

    // KIDS (5)
    {
      productId: 17,
      slug: "kids-colorblock-hooded-sweatshirt",
      shop: shopOfficial,
      name: "Boys Orange Colorblocked Hooded Sweatshirt",
      category: "kid",
      old_price: 55,
      new_price: 34,
      soldCount: 112,
      averageRating: 4.9,
      reviewCount: 1,
      colors: ["Navy", "White"],
      sizes: ["S", "M", "L"],
      description:
        "Super-soft organic cotton fleece hoodie with playful colorblock panels and kangaroo pocket.",
    },
    {
      productId: 18,
      slug: "kids-organic-cotton-graphic-tee-pack",
      shop: shopOfficial,
      name: "Kids Organic Cotton Everyday Graphic Tee",
      category: "kid",
      old_price: 38,
      new_price: 24,
      soldCount: 95,
      averageRating: 4.8,
      reviewCount: 0,
      colors: ["White", "Beige", "Navy"],
      sizes: ["S", "M", "L"],
      description:
        "Tag-free 100% organic cotton crewneck tee built for active play and easy machine washing.",
    },
    {
      productId: 19,
      slug: "kids-denim-dungaree-overalls",
      shop: shopUrban,
      name: "Junior Soft-Wash Denim Overalls",
      category: "kid",
      old_price: 64,
      new_price: 42,
      soldCount: 68,
      averageRating: 4.7,
      reviewCount: 0,
      colors: ["Navy", "Black"],
      sizes: ["S", "M", "L"],
      description:
        "Flexible stretch denim dungarees with adjustable shoulder straps and reinforced knees.",
    },
    {
      productId: 20,
      slug: "kids-lightweight-windbreaker-jacket",
      shop: shopOfficial,
      name: "Kids Packable Rain & Windbreaker Jacket",
      category: "kid",
      old_price: 62,
      new_price: 39,
      soldCount: 59,
      averageRating: 4.8,
      reviewCount: 0,
      colors: ["Navy", "Beige"],
      sizes: ["S", "M", "L"],
      description:
        "Featherweight water-resistant windbreaker with reflective safety piping and zip pockets.",
    },
    {
      productId: 21,
      slug: "kids-cotton-joggers-play-set",
      shop: shopOfficial,
      name: "Kids Cozy Terry Pullover & Jogger Set",
      category: "kid",
      old_price: 68,
      new_price: 45,
      soldCount: 74,
      averageRating: 4.9,
      reviewCount: 0,
      colors: ["Beige", "Navy"],
      sizes: ["S", "M", "L"],
      description:
        "Two-piece French terry lounge & play set with gentle elastic waistband.",
    },

    // ACCESSORIES (3)
    {
      productId: 22,
      slug: "structured-vegan-leather-tote-bag",
      shop: shopLuxe,
      name: "Structured Vegan Leather Everyday Tote Bag",
      category: "accessories",
      old_price: 95,
      new_price: 65,
      soldCount: 83,
      averageRating: 4.8,
      reviewCount: 0,
      colors: ["Black", "Beige"],
      sizes: ["M"],
      description:
        "Spacious pebble-grain vegan leather tote fitting a 15-inch laptop with magnetic clasp.",
    },
    {
      productId: 23,
      slug: "minimalist-embroidered-baseball-cap",
      shop: shopUrban,
      name: "Washed Cotton Twill Streetwear Cap",
      category: "accessories",
      old_price: 35,
      new_price: 22,
      soldCount: 150,
      averageRating: 4.7,
      reviewCount: 0,
      colors: ["Black", "Navy", "Beige"],
      sizes: ["M"],
      description:
        "Unstructured 6-panel washed cotton twill cap with brushed metal strap buckle.",
    },
    {
      productId: 24,
      slug: "cashmere-blend-fringed-scarf",
      shop: shopLuxe,
      name: "Soft Cashmere-Blend Fringed Winter Scarf",
      category: "accessories",
      old_price: 65,
      new_price: 42,
      soldCount: 44,
      averageRating: 4.9,
      reviewCount: 0,
      colors: ["Beige", "Black", "Navy"],
      sizes: ["M"],
      description:
        "Ultra-soft brushed cashmere-wool blend scarf with hand-twisted fringe ends.",
    },
  ];

  const createdProducts: Record<number, any> = {};
  for (const item of catalogSeed) {
    const variants = buildVariants(item.productId, item.colors, item.sizes, 18);
    const totalStock = variants.reduce((sum, v) => sum + v.stock, 0);
    // Keep 2 products low stock (<= 12) so Admin Low Stock Alert widget looks great!
    const stockOverride =
      item.productId === 16 || item.productId === 24 ? 8 : totalStock;
    if (stockOverride === 8) {
      variants.forEach((v, i) => {
        v.stock = i === 0 ? 5 : i === 1 ? 3 : 0;
      });
    }

    const doc = await prisma.product.create({
      data: {
        productId: item.productId,
        slug: item.slug,
        shopId: item.shop.id,
        shopName: item.shop.name,
        name: item.name,
        image: CLOUDINARY_PRODUCTS[item.productId],
        images: [CLOUDINARY_PRODUCTS[item.productId]],
        category: item.category,
        sizes: item.sizes,
        variants,
        stock: stockOverride,
        soldCount: item.soldCount,
        new_price: item.new_price,
        old_price: item.old_price,
        description: item.description,
        averageRating: item.averageRating,
        reviewCount: item.reviewCount,
        isActive: true,
      },
    });
    createdProducts[item.productId] = doc;
  }

  // 6. Sync Counter so next created product gets productId = 25
  await prisma.counter.create({
    data: { id: "productid", seq: catalogSeed.length },
  });

  // 7. Active 48h Flash Sale (6 products)
  await prisma.flashSale.create({
    data: {
      title: "12.12 Mega Fashion Flash Sale — Up to 45% Off",
      startsAt: new Date(Date.now() - 15 * 60 * 1000),
      endsAt: new Date(Date.now() + 48 * 60 * 60 * 1000),
      isActive: true,
      items: [
        { productId: 1, salePrice: 36, stockLimit: 40, soldCount: 28, maxPerUser: 2 },
        { productId: 2, salePrice: 54, stockLimit: 30, soldCount: 19, maxPerUser: 2 },
        { productId: 9, salePrice: 59, stockLimit: 35, soldCount: 26, maxPerUser: 2 },
        { productId: 10, salePrice: 44, stockLimit: 50, soldCount: 31, maxPerUser: 2 },
        { productId: 17, salePrice: 24, stockLimit: 30, soldCount: 14, maxPerUser: 2 },
        { productId: 22, salePrice: 45, stockLimit: 25, soldCount: 17, maxPerUser: 2 },
      ],
    },
  });

  // 8. Coupons (5 vouchers across PLATFORM, FREESHIP, SHOP)
  const welcomeCoupon = await prisma.coupon.create({
    data: {
      code: "WELCOME10",
      description: "10% off your order (up to $50)",
      scope: "PLATFORM",
      discountType: "PERCENT",
      discountValue: 10,
      minOrderAmount: 0,
      maxDiscountAmount: 50,
      usageLimit: 1000,
      usedCount: 1,
      isActive: true,
    },
  });

  await prisma.coupon.createMany({
    data: [
      {
        code: "SAVE20",
        description: "$20 off orders of $100 or more",
        scope: "PLATFORM",
        discountType: "FIXED",
        discountValue: 20,
        minOrderAmount: 100,
        maxDiscountAmount: null,
        usageLimit: 500,
        usedCount: 0,
        isActive: true,
      },
      {
        code: "FREESHIP",
        description: "Free standard or express shipping on any order",
        scope: "FREESHIP",
        discountType: "PERCENT",
        discountValue: 100,
        minOrderAmount: 0,
        usageLimit: 1000,
        usedCount: 1,
        isActive: true,
      },
      {
        code: "URBAN15",
        description: "15% off at Urban Streetwear VN",
        scope: "SHOP",
        shopId: shopUrban.id,
        discountType: "PERCENT",
        discountValue: 15,
        minOrderAmount: 50,
        maxDiscountAmount: 30,
        usageLimit: 200,
        usedCount: 0,
        isActive: true,
      },
      {
        code: "LUXE10",
        description: "$10 off at Luxe Minimalist Studio",
        scope: "SHOP",
        shopId: shopLuxe.id,
        discountType: "FIXED",
        discountValue: 10,
        minOrderAmount: 60,
        usageLimit: 150,
        usedCount: 0,
        isActive: true,
      },
    ],
  });

  // 9. Orders (6 realistic orders across statuses, multi-shop sub-orders, VAT, RMA)
  const daysAgo = (d: number) => new Date(Date.now() - d * 24 * 60 * 60 * 1000);

  // Order 1: Completed (Official shop, VietQR Paid, VAT Invoice)
  const order1 = await prisma.order.create({
    data: {
      orderCode: "FX-20261214-001",
      parentOrderCode: "FXP-20261214-100",
      shopId: shopOfficial.id,
      shopName: shopOfficial.name,
      user: { userId: customerMain.id, username: customerMain.username },
      products: [
        {
          productId: 1,
          productObjectId: createdProducts[1].id,
          shopId: shopOfficial.id,
          shopName: shopOfficial.name,
          sku: "FX-1-BLA-M",
          name: createdProducts[1].name,
          image: createdProducts[1].image,
          color: "Black",
          size: "M",
          quantity: 2,
          price: 52,
        },
        {
          productId: 13,
          productObjectId: createdProducts[13].id,
          shopId: shopOfficial.id,
          shopName: shopOfficial.name,
          sku: "FX-13-NAV-L",
          name: createdProducts[13].name,
          image: createdProducts[13].image,
          color: "Navy",
          size: "L",
          quantity: 1,
          price: 79,
        },
      ],
      subtotal: 183,
      shippingFee: 0,
      discountAmount: 18.3,
      couponCode: "WELCOME10",
      appliedCoupons: ["WELCOME10", "FREESHIP"],
      platformFee: 8.24,
      sellerNetAmount: 156.46,
      sellerSettled: true,
      escrowReleased: true,
      total: 164.7,
      paymentMethod: "VIETQR",
      paymentStatus: "paid",
      paymentTransactionId: "VQR-88991001",
      shippingCarrier: "EXPRESS",
      trackingCode: "GHN-FX882910",
      vatInvoice: {
        companyName: "TechNova Vietnam Co., Ltd",
        taxCode: "0316987452",
        companyAddress: "2 Hai Trieu, District 1, Ho Chi Minh City",
        email: "finance@technova.vn",
      },
      address: "215 Dien Bien Phu, Binh Thanh, Ho Chi Minh City",
      phoneNumber: "0909123456",
      status: "completed",
      date: daysAgo(4),
      createdAt: daysAgo(4),
      statusHistory: [
        { status: "pending", note: "Order placed via VietQR", at: daysAgo(4) },
        { status: "confirmed", note: "Payment verified via webhook", at: daysAgo(4) },
        { status: "shipped", note: "Picked up by GHN Express (GHN-FX882910)", at: daysAgo(3) },
        { status: "delivered", note: "Delivered to recipient", at: daysAgo(2) },
        { status: "completed", note: "Escrow released to shop wallet", at: daysAgo(1) },
      ],
    },
  });

  // Order 2: Sub-order pair (Urban Streetwear, Delivered + Pending Escrow)
  await prisma.order.create({
    data: {
      orderCode: "FX-20261214-002",
      parentOrderCode: "FXP-20261214-100",
      shopId: shopUrban.id,
      shopName: shopUrban.name,
      user: { userId: customerMain.id, username: customerMain.username },
      products: [
        {
          productId: 9,
          productObjectId: createdProducts[9].id,
          shopId: shopUrban.id,
          shopName: shopUrban.name,
          sku: "FX-9-NAV-L",
          name: createdProducts[9].name,
          image: createdProducts[9].image,
          color: "Navy",
          size: "L",
          quantity: 1,
          price: 85,
        },
        {
          productId: 10,
          productObjectId: createdProducts[10].id,
          shopId: shopUrban.id,
          shopName: shopUrban.name,
          sku: "FX-10-BLA-XL",
          name: createdProducts[10].name,
          image: createdProducts[10].image,
          color: "Black",
          size: "XL",
          quantity: 1,
          price: 62,
        },
      ],
      subtotal: 147,
      shippingFee: 0,
      discountAmount: 0,
      platformFee: 14.7,
      sellerNetAmount: 132.3,
      sellerSettled: true,
      escrowReleased: false,
      escrowReleaseAt: new Date(Date.now() + 2 * 24 * 60 * 60 * 1000),
      total: 147,
      paymentMethod: "VIETQR",
      paymentStatus: "paid",
      paymentTransactionId: "VQR-88991002",
      shippingCarrier: "STANDARD",
      trackingCode: "GHTK-FX551209",
      address: "215 Dien Bien Phu, Binh Thanh, Ho Chi Minh City",
      phoneNumber: "0909123456",
      status: "delivered",
      date: daysAgo(3),
      createdAt: daysAgo(3),
      statusHistory: [
        { status: "pending", note: "Sub-order created", at: daysAgo(3) },
        { status: "confirmed", note: "Shop confirmed order", at: daysAgo(3) },
        { status: "shipped", note: "Handed over to carrier", at: daysAgo(2) },
        { status: "delivered", note: "Package delivered", at: daysAgo(1) },
      ],
    },
  });

  // Order 3: Delivered WITH active Return/Refund (RMA) Request for Admin testing
  await prisma.order.create({
    data: {
      orderCode: "FX-20261215-003",
      shopId: shopLuxe.id,
      shopName: shopLuxe.name,
      user: { userId: customerLinh.id, username: customerLinh.username },
      products: [
        {
          productId: 2,
          productObjectId: createdProducts[2].id,
          shopId: shopLuxe.id,
          shopName: shopLuxe.name,
          sku: "FX-2-BEI-M",
          name: createdProducts[2].name,
          image: createdProducts[2].image,
          color: "Beige",
          size: "M",
          quantity: 1,
          price: 78,
        },
      ],
      subtotal: 78,
      shippingFee: 5,
      discountAmount: 0,
      platformFee: 7.8,
      sellerNetAmount: 70.2,
      sellerSettled: true,
      escrowReleased: false,
      total: 83,
      paymentMethod: "VIETQR",
      paymentStatus: "paid",
      shippingCarrier: "STANDARD",
      trackingCode: "GHN-FX774312",
      address: "18 Pham Ngoc Thach, Dong Da, Ha Noi",
      phoneNumber: "0918888999",
      status: "delivered",
      returnRequest: {
        status: "REQUESTED",
        reason: "Size M fits slightly loose around the waist, requesting exchange or refund.",
        evidenceImages: [createdProducts[2].image],
        adminNote: "",
        requestedAt: daysAgo(1),
      },
      date: daysAgo(3),
      createdAt: daysAgo(3),
      statusHistory: [
        { status: "pending", note: "Order placed", at: daysAgo(3) },
        { status: "confirmed", note: "Paid via VietQR", at: daysAgo(3) },
        { status: "delivered", note: "Delivered to customer", at: daysAgo(2) },
        { status: "return_requested", note: "Customer submitted RMA request", at: daysAgo(1) },
      ],
    },
  });

  // Order 4: Shipped (Luxe Minimalist Studio)
  await prisma.order.create({
    data: {
      orderCode: "FX-20261216-004",
      shopId: shopLuxe.id,
      shopName: shopLuxe.name,
      user: { userId: customerMain.id, username: customerMain.username },
      products: [
        {
          productId: 3,
          productObjectId: createdProducts[3].id,
          shopId: shopLuxe.id,
          shopName: shopLuxe.name,
          sku: "FX-3-NAV-M",
          name: createdProducts[3].name,
          image: createdProducts[3].image,
          color: "Navy",
          size: "M",
          quantity: 1,
          price: 99,
        },
      ],
      subtotal: 99,
      shippingFee: 5,
      discountAmount: 0,
      platformFee: 9.9,
      sellerNetAmount: 89.1,
      total: 104,
      paymentMethod: "VIETQR",
      paymentStatus: "paid",
      shippingCarrier: "EXPRESS",
      trackingCode: "GHN-FX901122",
      address: "Bitexco Tower, 2 Hai Trieu, District 1, Ho Chi Minh City",
      phoneNumber: "0909123456",
      status: "shipped",
      date: daysAgo(2),
      createdAt: daysAgo(2),
      statusHistory: [
        { status: "pending", note: "Order placed via VietQR", at: daysAgo(2) },
        { status: "confirmed", note: "Seller packed item", at: daysAgo(1) },
        { status: "shipped", note: "In transit — GHN Express", at: daysAgo(1) },
      ],
    },
  });

  // Order 5: Confirmed (Faxhion Official)
  await prisma.order.create({
    data: {
      orderCode: "FX-20261217-005",
      shopId: shopOfficial.id,
      shopName: shopOfficial.name,
      user: { userId: customerLinh.id, username: customerLinh.username },
      products: [
        {
          productId: 6,
          productObjectId: createdProducts[6].id,
          shopId: shopOfficial.id,
          shopName: shopOfficial.name,
          sku: "FX-6-WHI-S",
          name: createdProducts[6].name,
          image: createdProducts[6].image,
          color: "White",
          size: "S",
          quantity: 1,
          price: 69,
        },
        {
          productId: 17,
          productObjectId: createdProducts[17].id,
          shopId: shopOfficial.id,
          shopName: shopOfficial.name,
          sku: "FX-17-NAV-M",
          name: createdProducts[17].name,
          image: createdProducts[17].image,
          color: "Navy",
          size: "M",
          quantity: 1,
          price: 34,
        },
      ],
      subtotal: 103,
      shippingFee: 0,
      discountAmount: 0,
      platformFee: 5.15,
      sellerNetAmount: 97.85,
      total: 103,
      paymentMethod: "VIETQR",
      paymentStatus: "paid",
      shippingCarrier: "STANDARD",
      address: "18 Pham Ngoc Thach, Dong Da, Ha Noi",
      phoneNumber: "0918888999",
      status: "confirmed",
      date: daysAgo(1),
      createdAt: daysAgo(1),
      statusHistory: [
        { status: "pending", note: "Order placed", at: daysAgo(1) },
        { status: "confirmed", note: "Preparing package", at: daysAgo(1) },
      ],
    },
  });

  // Order 6: Pending COD (so customer can test Cancel Order immediately!)
  await prisma.order.create({
    data: {
      orderCode: "FX-20261218-006",
      shopId: shopUrban.id,
      shopName: shopUrban.name,
      user: { userId: customerMain.id, username: customerMain.username },
      products: [
        {
          productId: 23,
          productObjectId: createdProducts[23].id,
          shopId: shopUrban.id,
          shopName: shopUrban.name,
          sku: "FX-23-BLA-M",
          name: createdProducts[23].name,
          image: createdProducts[23].image,
          color: "Black",
          size: "M",
          quantity: 2,
          price: 22,
        },
      ],
      subtotal: 44,
      shippingFee: 5,
      discountAmount: 0,
      platformFee: 4.4,
      sellerNetAmount: 39.6,
      total: 49,
      paymentMethod: "COD",
      paymentStatus: "unpaid",
      shippingCarrier: "STANDARD",
      address: "215 Dien Bien Phu, Binh Thanh, Ho Chi Minh City",
      phoneNumber: "0909123456",
      status: "pending",
      date: new Date(),
      createdAt: new Date(),
      statusHistory: [
        { status: "pending", note: "COD Order placed — awaiting shop confirmation", at: new Date() },
      ],
    },
  });

  // 10. CouponUsage record matching order1
  await prisma.couponUsage.create({
    data: {
      couponId: welcomeCoupon.id,
      couponCode: welcomeCoupon.code,
      userId: customerMain.id,
    },
  });

  // 11. Reviews (8 realistic reviews — 7 approved + 1 pending admin moderation)
  await prisma.review.createMany({
    data: [
      {
        user: { userId: customerMain.id, username: customerMain.username },
        productId: 1,
        rating: 5,
        comment: "Fabric feels super light and breathable. True to size and fast 2-day delivery!",
        images: [createdProducts[1].image],
        approved: true,
        adminReply: "Thank you Nam! We are thrilled you loved the blouse.",
        repliedAt: daysAgo(1),
      },
      {
        user: { userId: customerLinh.id, username: customerLinh.username },
        productId: 1,
        rating: 5,
        comment: "Gorgeous cut and stitching quality. Looks even better in person.",
        approved: true,
      },
      {
        user: { userId: customerMain.id, username: customerMain.username },
        productId: 9,
        rating: 5,
        comment: "Best bomber jacket for the price! Zippers are sturdy and the Navy shade is clean.",
        images: [createdProducts[9].image],
        approved: true,
        adminReply: "Appreciate the support! Enjoy your Urban Streetwear piece.",
        repliedAt: daysAgo(1),
      },
      {
        user: { userId: customerMain.id, username: customerMain.username },
        productId: 10,
        rating: 5,
        comment: "Heavy 420GSM cotton feels premium. Boxy fit is spot on.",
        approved: true,
      },
      {
        user: { userId: customerLinh.id, username: customerLinh.username },
        productId: 2,
        rating: 4,
        comment: "Silky fabric and nice drape, just runs slightly roomy in the waist.",
        approved: true,
      },
      {
        user: { userId: customerMain.id, username: customerMain.username },
        productId: 13,
        rating: 5,
        comment: "Super soft Merino wool, zero itchiness and keeps warm nicely.",
        approved: true,
      },
      {
        user: { userId: customerLinh.id, username: customerLinh.username },
        productId: 17,
        rating: 5,
        comment: "My nephew loves this hoodie! Soft cotton and bright colors.",
        approved: true,
      },
      {
        user: { userId: customerMain.id, username: customerMain.username },
        productId: 3,
        rating: 5,
        comment: "Very sharp tailoring, waiting for approval to show on storefront.",
        approved: false,
      },
    ],
  });

  // 12. Seller Payout Requests (1 PAID, 1 PENDING for Admin to approve)
  await prisma.payoutRequest.createMany({
    data: [
      {
        shopId: shopUrban.id,
        shopName: shopUrban.name,
        amount: 250,
        bankInfo: "MB Bank — 0902000002 — NGUYEN MINH TUAN",
        status: "PAID",
        adminNote: "Transferred via Napas 24/7",
        processedAt: daysAgo(2),
      },
      {
        shopId: shopLuxe.id,
        shopName: shopLuxe.name,
        amount: 150,
        bankInfo: "Vietcombank — 001100445566 — TRAN NGOC ANH",
        status: "PENDING",
        adminNote: "",
      },
    ],
  });

  // 13. Realtime Chat Messages (sample conversation between Customer & Urban Streetwear)
  const sampleRoomId = `shop_${shopUrban.id}_user_${customerMain.id}`;
  await prisma.chatMessage.createMany({
    data: [
      {
        roomId: sampleRoomId,
        shopId: shopUrban.id,
        senderId: customerMain.id,
        senderName: customerMain.username,
        senderRole: "CUSTOMER",
        content: "Hi shop! Does the 420GSM Boxy Hoodie shrink after washing?",
        productId: 10,
        createdAt: daysAgo(1),
      },
      {
        roomId: sampleRoomId,
        shopId: shopUrban.id,
        senderId: sellerUrban.id,
        senderName: sellerUrban.username,
        senderRole: "SELLER",
        content:
          "Hello Nam! Our 420GSM fleece is pre-shrunk, so it keeps its boxy shape. Cold wash is recommended!",
        productId: 10,
        createdAt: daysAgo(1),
      },
      {
        roomId: sampleRoomId,
        shopId: shopUrban.id,
        senderId: customerMain.id,
        senderName: customerMain.username,
        senderRole: "CUSTOMER",
        content: "Awesome, I just placed an order. Thanks!",
        createdAt: daysAgo(1),
      },
    ],
  });

  // 14. Notifications
  await prisma.notification.createMany({
    data: [
      {
        userId: customerMain.id,
        title: "Order Completed",
        message: `Order ${order1.orderCode} has been completed. Thank you for shopping at Faxhion!`,
        type: "ORDER",
        link: `/order_detail/${order1.id}`,
        isRead: false,
      },
      {
        userId: customerMain.id,
        title: "12.12 Mega Flash Sale is LIVE!",
        message: "Up to 45% off best-selling fashion items. Stack WELCOME10 + FREESHIP now!",
        type: "PROMO",
        link: "/",
        isRead: false,
      },
      {
        userId: sellerUrban.id,
        title: "New COD Order Received",
        message: "Order FX-20261218-006 ($49) is waiting for confirmation in Seller Center.",
        type: "ORDER",
        link: "/seller/dashboard",
        isRead: false,
      },
      {
        userId: adminUser.id,
        title: "Pending Payout & RMA Review",
        message: "1 seller payout ($150) and 1 customer RMA request are awaiting approval.",
        type: "SYSTEM",
        link: "/admin/dashboard",
        isRead: false,
      },
    ],
  });

  // 15. Audit Logs
  await prisma.auditLog.createMany({
    data: [
      {
        actorId: adminUser.id,
        actorName: adminUser.username,
        actorRole: "ADMIN",
        action: "SHOP_APPROVE",
        targetType: "Shop",
        targetId: shopUrban.id,
        metadata: { shopName: shopUrban.name, status: "ACTIVE" },
      },
      {
        actorId: adminUser.id,
        actorName: adminUser.username,
        actorRole: "ADMIN",
        action: "PAYOUT_PAID",
        targetType: "PayoutRequest",
        targetId: shopUrban.id,
        metadata: { amount: 250 },
      },
      {
        actorId: adminUser.id,
        actorName: adminUser.username,
        actorRole: "ADMIN",
        action: "FLASH_SALE_CREATE",
        targetType: "FlashSale",
        targetId: "12.12-mega",
        metadata: { itemCount: 6 },
      },
    ],
  });

  console.log("\n========================================================");
  console.log("  FAXHION MARKETPLACE — FULL DATABASE SEED COMPLETE!");
  console.log("========================================================");
  console.log("  Users:          5 (1 Admin, 2 Sellers, 2 Customers)");
  console.log("  Shops:          3 Active Shops");
  console.log("  Categories:     4 (women, men, kid, accessories)");
  console.log("  Products:       24 (with SKU variants & real images)");
  console.log("  Flash Sales:    1 Active 48h campaign (6 items)");
  console.log("  Coupons:        5 (WELCOME10, SAVE20, FREESHIP, URBAN15, LUXE10)");
  console.log("  Orders:         6 (Completed, Delivered+RMA, Shipped, Confirmed, Pending COD)");
  console.log("  Reviews:        8 (7 approved, 1 pending)");
  console.log("  Payouts:        2 (1 PAID, 1 PENDING)");
  console.log("  Chat Messages:  3 | Notifications: 4 | AuditLogs: 3");
  console.log("--------------------------------------------------------");
  console.log("  Demo Accounts:");
  console.log("   • Admin:    admin@faxhion.com    / Admin@123");
  console.log("   • Seller 1: seller@faxhion.com   / Seller@123");
  console.log("   • Seller 2: boutique@faxhion.com / Seller@123");
  console.log("   • Customer: customer@faxhion.com / Customer@123");
  console.log("========================================================\n");

  await disconnectDatabase();
}

seedAll().catch(async (err) => {
  console.error("[Seed] Fatal error:", err);
  await disconnectDatabase().catch(() => {});
  process.exit(1);
});
