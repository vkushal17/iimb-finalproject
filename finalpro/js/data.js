/**
 * Fusion Unisex Salon - Master Catalog & Business Rules
 * All prices in INR (₹). Durations in minutes.
 */

window.SALON_DATA = {
  brand: {
    name: "Fusion Unisex Salon",
    tagline: "Hair • Skin • Nails • Makeup",
    inquiryContact: {
      name: "Ravi Kumar",
      phone: "9945088457",
      displayPhone: "+91 99450 88457",
      role: "General Inquiries & Concierge"
    },
    generalHours: {
      openHour: 8,   // 08:00 AM
      closeHour: 20, // 08:00 PM
      label: "8:00 AM – 8:00 PM (Daily)"
    },
    womenHours: {
      openHour: 11,  // 11:00 AM
      closeHour: 18, // 06:00 PM
      label: "11:00 AM – 6:00 PM (Main Branch Only)"
    }
  },

  branches: [
    {
      id: "main",
      name: "Bommasandra (Main Branch)",
      shortName: "Main Branch",
      badge: "Flagship • Unisex",
      area: "Bommasandra, Bengaluru",
      address: "Bommasandra Industrial Area, Main Road, Bengaluru, Karnataka",
      mapsUrl: "https://maps.app.goo.gl/1pSzyuE2WT8d3PCd9",
      hours: "8:00 AM – 8:00 PM",
      femaleServicesAllowed: true,
      femaleHoursNote: "Ladies' services available 11:00 AM – 6:00 PM exclusively here",
      staffIds: ["mamatha", "manu"]
    },
    {
      id: "circle",
      name: "Bommasandra Circle Branch",
      shortName: "Bommasandra Circle",
      badge: "Men's Express Studio",
      area: "Bommasandra Circle, Bengaluru",
      address: "Near Bommasandra Circle, Hosur Road, Bengaluru, Karnataka",
      mapsUrl: "https://maps.app.goo.gl/8yEQGp4HTLYZ1DTF9",
      hours: "8:00 AM – 8:00 PM",
      femaleServicesAllowed: false,
      femaleHoursNote: "Men's grooming studio only. Ladies' services are hosted at Main Branch.",
      staffIds: ["kaleem"]
    }
  ],

  staff: [
    {
      id: "mamatha",
      name: "Mamatha",
      role: "Senior Unisex Stylist & Beauty Specialist",
      branchId: "main",
      phone: "9916069976",
      displayPhone: "+91 99160 69976",
      specialties: ["Ladies' Hair & Skin", "Bridal & Party Makeup", "Facials & Hair Spa", "Precision Cuts"],
      gendersServed: ["men", "women"],
      initials: "M"
    },
    {
      id: "manu",
      name: "Manu",
      role: "Master Stylist & Colour Expert",
      branchId: "main",
      phone: null,
      displayPhone: "Via Salon Desk (+91 99450 88457)",
      specialties: ["Hair Straightening", "Hair Colouring", "Modern Fades & Styling", "Skin Care"],
      gendersServed: ["men", "women"],
      initials: "MN"
    },
    {
      id: "kaleem",
      name: "Kaleem",
      role: "Lead Men's Grooming Specialist",
      branchId: "circle",
      phone: "9690191806",
      displayPhone: "+91 96901 91806",
      specialties: ["Signature Haircuts", "Royal Shave & Beard", "Head Massage", "De-Tan & Grooming"],
      gendersServed: ["men"],
      initials: "K"
    }
  ],

  services: [
    // --- CORE USER-SPECIFIED SERVICES ---
    {
      id: "haircut",
      name: "Signature Designer Haircut",
      originalRef: "Hair cut",
      category: "hair",
      gender: "unisex",
      price: 200,
      priceNote: "",
      duration: 30,
      popular: true,
      description: "Tailored precision haircut with consultation, effortless layering or crisp fade, and blow-dry finish."
    },
    {
      id: "beard",
      name: "Royal Beard Sculpt & Trim",
      originalRef: "Beard",
      category: "grooming",
      gender: "men",
      price: 80,
      priceNote: "",
      duration: 15,
      popular: true,
      description: "Clean cheek-line razor detailing, balanced beard shaping, and soothing aftershave balm."
    },
    {
      id: "facial",
      name: "Luxe Radiance Facial",
      originalRef: "Facial",
      category: "skin",
      gender: "unisex",
      price: 1000,
      priceNote: "",
      duration: 60,
      popular: true,
      description: "Deep-pore revitalizing facial with exfoliation, steam therapy, relaxing acupressure massage, and glow mask."
    },
    {
      id: "detan",
      name: "Illuminating De-Tan Therapy",
      originalRef: "De tan",
      category: "skin",
      gender: "unisex",
      price: 300,
      priceNote: "",
      duration: 30,
      popular: false,
      description: "Gentle brightening pack that lifts sun-tan, evens out skin tone, and restores natural freshness."
    },
    {
      id: "hair-spa",
      name: "Velvet Nourishing Hair Spa",
      originalRef: "Hair spa",
      category: "hair",
      gender: "unisex",
      price: 700,
      priceNote: "",
      duration: 45,
      popular: true,
      description: "Intensive deep-conditioning cream bath, warm steam infusion, and relaxing scalp massage for silky shine."
    },
    {
      id: "face-cleanup",
      name: "Purifying Face Clean-Up",
      originalRef: "Face Clean Up",
      category: "skin",
      gender: "unisex",
      price: 500,
      priceNote: "",
      duration: 40,
      popular: false,
      description: "Express pore cleansing, blackhead extraction, mild scrub, and hydrating sheet/gel finish."
    },
    {
      id: "hair-colour",
      name: "Chromatic Hair Colour",
      originalRef: "Hair colour",
      category: "hair",
      gender: "unisex",
      price: 300,
      priceNote: "Base rate • Special colours & global fashion shades may vary",
      duration: 60,
      popular: false,
      description: "Rich root touch-up or classic shade application using ammonia-gentle colour for lustrous coverage."
    },
    {
      id: "hair-straightening",
      name: "Silk-Sleek Hair Straightening",
      originalRef: "Hair Straightening",
      category: "hair",
      gender: "unisex",
      price: 2000,
      priceNote: "",
      duration: 120,
      popular: false,
      description: "Long-lasting frizz control and mirror-smooth thermal straightening tailored to your hair texture."
    },

    // --- COMBO OFFER (FROM ATTACHED IMAGE) ---
    {
      id: "combo-royal-grooming",
      name: "The Fusion Classic Grooming Combo",
      originalRef: "Combo Offer (605/-)",
      category: "combo",
      gender: "men",
      price: 605,
      priceNote: "All-in-One Value Package",
      duration: 90,
      popular: true,
      isCombo: true,
      comboBreakdown: [
        { item: "Stylish Haircut", price: 99 },
        { item: "Clean Shave", price: 59 },
        { item: "Relaxing Head Massage", price: 149 },
        { item: "Face De-Tan", price: 249 },
        { item: "Refreshing Hair Wash", price: 49 }
      ],
      description: "Our signature 5-step head-to-face refresh from the salon menu card — complete grooming & de-tan in one session."
    },

    // --- CURATED LADIES' EXCLUSIVE SERVICES (Main Branch 11 AM - 6 PM) ---
    {
      id: "women-haircut-blowdry",
      name: "Diva Layer Cut & Blow-Dry",
      category: "women",
      gender: "women",
      price: 450,
      priceNote: "Main Branch • 11 AM – 6 PM",
      duration: 45,
      popular: true,
      description: "Flattering feather, step, or U-cut designed by Mamatha or Manu, finished with bouncy salon blow-dry."
    },
    {
      id: "women-bridal-glow-combo",
      name: "Empress Glow & Pamper Combo",
      category: "combo",
      gender: "women",
      price: 1599,
      priceNote: "Ladies' Exclusive • Save ₹300+",
      duration: 105,
      popular: true,
      isCombo: true,
      comboBreakdown: [
        { item: "Luxe Radiance Facial", price: 1000 },
        { item: "Velvet Hair Spa", price: 700 },
        { item: "Eyebrow Threading & Upper Lip", price: 100 }
      ],
      description: "Curated women's indulgence combining deep skin radiance, silky hair repair, and precision brow shaping."
    },
    {
      id: "women-threading-waxing",
      name: "Precision Brow Threading & Silk Wax",
      category: "women",
      gender: "women",
      price: 350,
      priceNote: "Brows + Full Arms / Face care",
      duration: 30,
      popular: false,
      description: "Gentle facial threading and aloe-soothed hygienic waxing for silky-smooth, irritation-free skin."
    },
    {
      id: "women-nails-manicure",
      name: "Gel Polish & Luxe Spa Manicure",
      category: "nails-makeup",
      gender: "women",
      price: 600,
      priceNote: "Nails Studio • Main Branch",
      duration: 45,
      popular: false,
      description: "Cuticle refinement, aromatic hand scrub, relaxing massage, and chip-resistant glossy nail finish."
    },
    {
      id: "women-party-makeup",
      name: "Glamour Party & Occasion Makeup",
      category: "nails-makeup",
      gender: "women",
      price: 1800,
      priceNote: "Includes Hair Styling & Draping",
      duration: 90,
      popular: true,
      description: "HD luminous skin finish, sculpted eyes, and customized hairstyling for weddings, parties, and shoots."
    }
  ]
};
