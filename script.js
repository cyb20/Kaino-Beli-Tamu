/**
 * Kaino Beli Tamu - Static GitHub Pages Application
 * Replaces PHP/SQLite backend with browser localStorage + try/catch guards.
 * Supports dual-role login/signup with email + password verification.
 */

const STORAGE_KEYS = {
  farmers: 'kbt_static_v2_farmers',
  products: 'kbt_static_v2_products',
  orders: 'kbt_static_v2_orders',
  accounts: 'kbt_static_v2_accounts',
  user: 'kbt_static_v2_user',
  cart: 'kbt_static_v2_cart',
  hubId: 'kbt_static_v2_hub_id',
  split: 'kbt_static_v2_split'
};

function safeReadStorage(key, fallback) {
  try {
    const raw = localStorage.getItem(key);
    if (raw === null || raw === '') return fallback;
    const parsed = JSON.parse(raw);
    return parsed === null ? fallback : parsed;
  } catch (_) {
    return fallback;
  }
}

function safeWriteStorage(key, value) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
    return true;
  } catch (_) {
    return false;
  }
}

function makeSamplePhotoDataUri(bgTop, bgBottom, label, accent) {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 320 200">
    <defs><linearGradient id="g" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="${bgTop}"/><stop offset="100%" stop-color="${bgBottom}"/></linearGradient></defs>
    <rect width="320" height="200" fill="url(#g)"/>
    <circle cx="160" cy="92" r="52" fill="${accent}" opacity="0.22"/>
    <circle cx="160" cy="92" r="36" fill="${accent}"/>
    <path d="M160 56c18 10 24 36 0 72c-24-36-18-62 0-72z" fill="#fff" opacity="0.35"/>
    <text x="160" y="172" text-anchor="middle" font-family="Arial,sans-serif" font-size="16" font-weight="700" fill="#1B4332">${label}</text>
  </svg>`;
  return 'data:image/svg+xml;charset=UTF-8,' + encodeURIComponent(svg);
}

const SAMPLE_IMAGES = [
  { label: 'Sample Greens', url: makeSamplePhotoDataUri('#d8f3dc', '#b7e4c7', 'Fresh Leafy Greens', '#2d6a4f') },
  { label: 'Sample Tomatoes', url: makeSamplePhotoDataUri('#fee2e2', '#fecaca', 'Highland Tomatoes', '#dc2626') },
  { label: 'Sample Carrots', url: makeSamplePhotoDataUri('#ffedd5', '#fed7aa', 'Highland Carrots', '#ea580c') },
  { label: 'Sample Saver Box', url: makeSamplePhotoDataUri('#fef3c7', '#fde68a', 'Student Saver Crate', '#d97706') }
];

const ICONS_SVG = {
  cabbage: `<svg viewBox="0 0 80 80" fill="none"><circle cx="40" cy="42" r="24" fill="#52B788"/><circle cx="38" cy="40" r="19" fill="#74C69D"/><path d="M24 38C28 28 42 24 52 32C46 39 36 45 24 38Z" fill="#B7E4C7"/><path d="M26 52C34 45 48 44 56 50C50 58 36 60 26 52Z" fill="#40916C"/></svg>`,
  carrot: `<svg viewBox="0 0 80 80" fill="none"><path d="M46 18C52 12 60 14 60 20C54 22 49 23 46 18Z" fill="#2D6A4F"/><path d="M44 18C43 10 50 8 53 13C50 17 47 19 44 18Z" fill="#52B788"/><path d="M47 21C55 21 59 27 54 31C49 29 46 25 47 21Z" fill="#40916C"/><path d="M48 22L22 58C19 62 22 65 26 62L55 31C56 26 53 22 48 22Z" fill="#EA580C"/><path d="M35 39L41 44M29 48L34 52" stroke="#FED7AA" stroke-width="2.5" stroke-linecap="round"/></svg>`,
  tomato: `<svg viewBox="0 0 80 80" fill="none"><circle cx="40" cy="45" r="22" fill="#DC2626"/><circle cx="33" cy="38" r="6" fill="#FCA5A5" opacity="0.55"/><path d="M40 23L34 15L40 19L46 14L43 22L52 21L44 26L36 25L40 23Z" fill="#15803D"/></svg>`,
  leafy: `<svg viewBox="0 0 80 80" fill="none"><path d="M26 62C22 44 26 24 44 16C54 28 54 48 34 62H26Z" fill="#2D6A4F"/><path d="M34 62C36 46 44 30 60 24C64 38 56 54 38 62H34Z" fill="#52B788"/><path d="M30 64V30M40 58L52 36" stroke="#D8F3DC" stroke-width="2.2" stroke-linecap="round"/></svg>`,
  kangkung: `<svg viewBox="0 0 80 80" fill="none"><path d="M25 64L34 24M40 64V20M55 64L46 24" stroke="#40916C" stroke-width="4" stroke-linecap="round"/><path d="M34 24L24 16L36 14L34 24Z" fill="#2D6A4F"/><path d="M40 20L35 10L45 10L40 20Z" fill="#52B788"/><path d="M46 24L56 16L44 14L46 24Z" fill="#2D6A4F"/><path d="M31 40L20 35L28 30M49 40L60 35L52 30" stroke="#1B4332" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/></svg>`,
  sawi: `<svg viewBox="0 0 80 80" fill="none"><path d="M36 62C30 58 28 48 32 38C24 26 30 14 40 14C50 14 56 26 48 38C52 48 50 58 44 62H36Z" fill="#40916C"/><path d="M36 62C34 50 35 42 40 38C45 42 46 50 44 62H36Z" fill="#D8F3DC"/><path d="M40 18V56" stroke="#1B4332" stroke-width="2" stroke-linecap="round"/></svg>`,
  spinach: `<svg viewBox="0 0 80 80" fill="none"><ellipse cx="32" cy="36" rx="13" ry="18" transform="rotate(-18 32 36)" fill="#991B1B"/><ellipse cx="48" cy="38" rx="13" ry="18" transform="rotate(18 48 38)" fill="#15803D"/><path d="M34 52L40 66L46 52" stroke="#166534" stroke-width="3.5" stroke-linecap="round"/></svg>`,
  okra: `<svg viewBox="0 0 80 80" fill="none"><path d="M48 16C54 24 44 50 28 64C25 56 30 34 48 16Z" fill="#4D7C0F"/><path d="M54 22C60 30 50 54 36 66C34 58 39 38 54 22Z" fill="#65A30D"/><path d="M46 15L50 10" stroke="#365314" stroke-width="3" stroke-linecap="round"/></svg>`,
  eggplant: `<svg viewBox="0 0 80 80" fill="none"><path d="M46 20C56 26 56 46 42 60C32 68 22 60 28 48C34 36 38 26 46 20Z" fill="#6B21A8"/><path d="M43 22C47 16 53 16 54 22L48 26L41 24Z" fill="#15803D"/><path d="M35 42C33 48 32 52 34 55" stroke="#C084FC" stroke-width="2.5" stroke-linecap="round"/></svg>`,
  beans: `<svg viewBox="0 0 80 80" fill="none"><path d="M22 20C30 38 42 54 58 62" stroke="#15803D" stroke-width="5.5" stroke-linecap="round"/><path d="M28 16C38 34 48 48 62 54" stroke="#22C55E" stroke-width="5" stroke-linecap="round"/><path d="M18 28C26 46 36 58 50 66" stroke="#166534" stroke-width="5" stroke-linecap="round"/></svg>`,
  chilli: `<svg viewBox="0 0 80 80" fill="none"><path d="M44 20C52 30 48 48 32 60C28 52 32 34 44 20Z" fill="#DC2626"/><path d="M44 20L47 13" stroke="#15803D" stroke-width="3" stroke-linecap="round"/><path d="M24 60L30 24M20 56L26 28" stroke="#65A30D" stroke-width="4" stroke-linecap="round"/></svg>`,
  corn: `<svg viewBox="0 0 80 80" fill="none"><ellipse cx="40" cy="36" rx="12" ry="21" fill="#FACC15"/><path d="M32 24H48M30 32H50M30 40H50M32 48H48" stroke="#CA8A04" stroke-width="1.8"/><path d="M24 38C24 54 32 64 40 66C36 54 32 44 24 38Z" fill="#15803D"/><path d="M56 38C56 54 48 64 40 66C44 54 48 44 56 38Z" fill="#22C55E"/></svg>`,
  bundle: `<svg viewBox="0 0 80 80" fill="none"><rect x="16" y="34" width="48" height="30" rx="6" fill="#D97706"/><rect x="14" y="32" width="52" height="8" rx="3" fill="#B45309"/><circle cx="30" cy="28" r="10" fill="#40916C"/><circle cx="48" cy="27" r="9" fill="#DC2626"/><path d="M38 18L42 32" stroke="#EA580C" stroke-width="6" stroke-linecap="round"/><text x="40" y="54" text-anchor="middle" fill="#FEF3C7" font-size="11" font-weight="800">TAMU</text></svg>`
};

const SAMPLE_HUBS = [
  { id: 1, university: 'UMS Kota Kinabalu', hub_name: 'Kolej Kediaman Tun Mustapha (Gate B)', pickup_window: 'Tue & Fri, 4:30 PM – 6:30 PM', delivery_fee: 0.00 },
  { id: 2, university: 'UMS Kota Kinabalu', hub_name: 'Kolej Kediaman Tun Fuad (Lobby)', pickup_window: 'Tue & Fri, 5:00 PM – 7:00 PM', delivery_fee: 0.00 },
  { id: 3, university: 'UMS Kota Kinabalu', hub_name: 'Anjung Siswa / Student Centre', pickup_window: 'Daily, 12:30 PM – 2:30 PM', delivery_fee: 1.00 },
  { id: 4, university: 'UiTM Cawangan Sabah', hub_name: 'Kolej Mabul & Manukan Guardhouse', pickup_window: 'Wed & Sat, 4:00 PM – 6:00 PM', delivery_fee: 0.00 },
  { id: 5, university: 'Politeknik Kota Kinabalu', hub_name: 'Kafeteria Kamsis Square', pickup_window: 'Wed & Sat, 5:00 PM – 6:30 PM', delivery_fee: 0.50 },
  { id: 6, university: 'UMSKAL Labuan', hub_name: 'Foyer Kolej Kediaman Alpha', pickup_window: 'Thu & Sun, 4:30 PM – 6:00 PM', delivery_fee: 1.50 }
];

const SAMPLE_FARMERS = [
  {
    id: 1,
    name: 'Demo Grower — Mesilou',
    farm_name: 'Kebun Mesilou Highland',
    district: 'Kundasang',
    bio: 'Second-generation highland vegetable grower from Mesilou. Supplies crisp cabbage, carrots, and sweet snap peas cooled by mountain mist.',
    farming_method: 'GAP Certified',
    phone: 'Hub Pickup Support',
    rating: 4.9,
    verified: 1,
    avatar_color: '#1B4332'
  },
  {
    id: 2,
    name: 'Demo Grower — Tamparuli',
    farm_name: 'Tamu Tamparuli Greens',
    district: 'Tamparuli',
    bio: 'Grows fast-harvest leafy greens along the Tuaran riverbanks using composted mulch and zero harsh chemical sprays.',
    farming_method: 'Pesticide-Free',
    phone: 'Hub Pickup Support',
    rating: 4.8,
    verified: 1,
    avatar_color: '#2D6A4F'
  },
  {
    id: 3,
    name: 'Demo Grower — Papar',
    farm_name: 'Ladang Pesisir Papar',
    district: 'Papar',
    bio: 'Smallholder family farm specializing in student-friendly cooking essentials: okra, eggplant, chillies, lemongrass, and sweet corn.',
    farming_method: 'Naturally Grown',
    phone: 'Hub Pickup Support',
    rating: 4.9,
    verified: 1,
    avatar_color: '#B45309'
  },
  {
    id: 4,
    name: 'Demo Collective — Ranau',
    farm_name: 'Ranau Agro Youth Collective',
    district: 'Ranau',
    bio: 'Young agro-entrepreneurs partnering with 6 Ranau smallholders to pack affordable RM8–RM15 hostel meal boxes straight for students.',
    farming_method: 'Low-Pesticide',
    phone: 'Hub Pickup Support',
    rating: 4.7,
    verified: 1,
    avatar_color: '#3F6212'
  }
];

const SAMPLE_PRODUCTS = [
  { id: 1, farmer_id: 1, name: 'Kundasang Highland Cabbage', local_name: 'Kubis Bulat', category: 'Highland & Roots', price: 3.50, market_price: 5.20, unit: 'per head (~900g)', stock: 28, harvest_note: 'Harvested 5:00 AM in Mesilou', is_organic: 0, is_bundle: 0, icon_key: 'cabbage', image_url: '', description: 'Sweet, dense highland cabbage great for stir-fry, soup, or ramen toppings.', active: 1, deleted: 0 },
  { id: 2, farmer_id: 1, name: 'Sweet Highland Carrots', local_name: 'Lobak Merah', category: 'Highland & Roots', price: 2.80, market_price: 4.20, unit: '500g pack', stock: 35, harvest_note: 'Freshly dug & washed', is_organic: 0, is_bundle: 0, icon_key: 'carrot', image_url: '', description: 'Crunchy highland carrots without bitter cores. Keeps 2 weeks in mini-fridge.', active: 1, deleted: 0 },
  { id: 3, farmer_id: 1, name: 'Kundasang Tomatoes', local_name: 'Tomato Segar', category: 'Fruiting Veggies', price: 3.20, market_price: 4.80, unit: '500g pack', stock: 24, harvest_note: 'Vine-ripened highland harvest', is_organic: 1, is_bundle: 0, icon_key: 'tomato', image_url: '', description: 'Juicy red tomatoes ideal for telur dadar, sambal, and pasta sauces.', active: 1, deleted: 0 },
  { id: 4, farmer_id: 1, name: 'Baby Kailan', local_name: 'Kailan Muda', category: 'Leafy Greens', price: 2.50, market_price: 3.80, unit: '250g bunch', stock: 20, harvest_note: 'Picked before sunrise', is_organic: 1, is_bundle: 0, icon_key: 'leafy', image_url: '', description: 'Tender stems and crisp leaves—zero woody stalks.', active: 1, deleted: 0 },

  { id: 5, farmer_id: 2, name: 'Water Spinach', local_name: 'Kangkung Kampung', category: 'Leafy Greens', price: 1.50, market_price: 2.50, unit: '300g bunch', stock: 45, harvest_note: 'Harvested 6:00 AM today', is_organic: 1, is_bundle: 0, icon_key: 'kangkung', image_url: '', description: 'Student staple! Cooks in 3 minutes with garlic, belacan, or soy sauce.', active: 1, deleted: 0 },
  { id: 6, farmer_id: 2, name: 'Sabah Sweet Leaf', local_name: 'Sayur Manis (Cangkuk)', category: 'Leafy Greens', price: 2.20, market_price: 3.50, unit: '300g bunch', stock: 30, harvest_note: 'Pesticide-free riverbank plot', is_organic: 1, is_bundle: 0, icon_key: 'leafy', image_url: '', description: 'Iconic Borneo favorite—sweet, rich greens best stir-fried with egg.', active: 1, deleted: 0 },
  { id: 7, farmer_id: 2, name: 'Mustard Greens', local_name: 'Sawi Hijau', category: 'Leafy Greens', price: 1.80, market_price: 2.80, unit: '300g bunch', stock: 38, harvest_note: 'Harvested 6:00 AM today', is_organic: 1, is_bundle: 0, icon_key: 'sawi', image_url: '', description: 'Crisp sawi perfect for mee goreng, sup sayur, and instant noodles.', active: 1, deleted: 0 },
  { id: 8, farmer_id: 2, name: 'Red Spinach', local_name: 'Bayam Merah', category: 'Leafy Greens', price: 2.00, market_price: 3.20, unit: '300g bunch', stock: 22, harvest_note: 'Zero synthetic spray', is_organic: 1, is_bundle: 0, icon_key: 'spinach', image_url: '', description: 'Iron-rich red & green bayam for quick hostel soups.', active: 1, deleted: 0 },

  { id: 9, farmer_id: 3, name: 'Ladies Finger / Okra', local_name: 'Bendi Muda', category: 'Fruiting Veggies', price: 2.40, market_price: 3.80, unit: '350g pack', stock: 32, harvest_note: 'Snaps cleanly—no tough pods', is_organic: 0, is_bundle: 0, icon_key: 'okra', image_url: '', description: 'Young tender bendi ideal for curry, sambal tumis, or air-fryer roasting.', active: 1, deleted: 0 },
  { id: 10, farmer_id: 3, name: 'Purple Eggplant', local_name: 'Terung Panjang', category: 'Fruiting Veggies', price: 2.60, market_price: 4.00, unit: '500g (3-4 pcs)', stock: 26, harvest_note: 'Harvested 6:30 AM in Papar', is_organic: 0, is_bundle: 0, icon_key: 'eggplant', image_url: '', description: 'Glossy local long eggplant for sambal terung or grilled rice bowls.', active: 1, deleted: 0 },
  { id: 11, farmer_id: 3, name: 'Long Beans', local_name: 'Kacang Panjang', category: 'Fruiting Veggies', price: 2.20, market_price: 3.40, unit: '350g bundle', stock: 30, harvest_note: 'Crisp morning pick', is_organic: 0, is_bundle: 0, icon_key: 'beans', image_url: '', description: 'Fresh yardlong beans—great sliced with turmeric & tempeh.', active: 1, deleted: 0 },
  { id: 12, farmer_id: 3, name: 'Sabah Bird’s Eye Chilli & Lemongrass', local_name: 'Cili Padi & Serai', category: 'Herbs & Spices', price: 2.00, market_price: 3.50, unit: 'Combo pack (150g)', stock: 40, harvest_note: 'Aromatic kitchen starter', is_organic: 1, is_bundle: 0, icon_key: 'chilli', image_url: '', description: 'Fiery kampung cili padi paired with 4 fresh lemongrass stalks.', active: 1, deleted: 0 },
  { id: 13, farmer_id: 3, name: 'Sweet Corn', local_name: 'Jagung Manis', category: 'Fruiting Veggies', price: 3.00, market_price: 4.50, unit: '3 cobs', stock: 18, harvest_note: 'Picked sweet this morning', is_organic: 0, is_bundle: 0, icon_key: 'corn', image_url: '', description: 'Naturally sweet yellow corn—boil in a rice cooker in 10 minutes!', active: 1, deleted: 0 },

  { id: 14, farmer_id: 4, name: 'RM8 Maggi & Rice Cooker Upgrade Box', local_name: 'Pek Bujang Jimat', category: 'Student Saver Bundles', price: 8.00, market_price: 12.50, unit: '1 box (~1.1kg)', stock: 25, harvest_note: 'Packed at Ranau hub', is_organic: 0, is_bundle: 1, icon_key: 'bundle', image_url: '', description: 'Includes 1 bunch Sawi, 1 bunch Kangkung, 250g Carrots, 2 Tomatoes & 50g Cili Padi. Feeds 1 student for 5–6 meals!', active: 1, deleted: 0 },
  { id: 15, farmer_id: 4, name: 'RM15 Roommate Weekly Tamu Box', local_name: 'Pek Kongsi Bilik', category: 'Student Saver Bundles', price: 15.00, market_price: 23.00, unit: '1 crate (~2.6kg)', stock: 16, harvest_note: 'Best value for 2–4 roommates', is_organic: 0, is_bundle: 1, icon_key: 'bundle', image_url: '', description: 'Full week of veggies: Cabbage, Sayur Manis, Kangkung, Long Beans, Eggplant, Carrots, Tomatoes & Herb Combo.', active: 1, deleted: 0 },
  { id: 16, farmer_id: 4, name: 'RM10 Borneo Comfort Soup Pack', local_name: 'Pek Sup Kampung', category: 'Student Saver Bundles', price: 10.00, market_price: 15.00, unit: '1 pack (~1.4kg)', stock: 20, harvest_note: 'Ready-to-cook soup mix', is_organic: 1, is_bundle: 1, icon_key: 'bundle', image_url: '', description: 'Sweet Corn (2 cobs), Bayam Merah, Carrots, Cabbage half-head, and Ginger-Lemongrass bundle.', active: 1, deleted: 0 }
];

const SAMPLE_ORDERS = [
  {
    id: 1,
    order_code: 'KBT-2026-1001',
    user_id: 1,
    student_name: 'Demo Student',
    matric_no: 'DEMO-STU',
    student_phone: 'Campus Hub Pickup',
    campus_hub_id: 1,
    university: 'UMS Kota Kinabalu',
    hub_name: 'Kolej Kediaman Tun Mustapha (Gate B)',
    pickup_slot: 'Tue & Fri, 4:30 PM – 6:30 PM',
    payment_method: 'DuitNow QR at Hub',
    split_count: 3,
    subtotal: 8.50,
    delivery_fee: 0.00,
    total: 8.50,
    notes: 'Split with 2 roommates at Blok C',
    status: 'Confirmed',
    items: [
      { id: 1, order_id: 1, product_id: 1, farmer_id: 1, farm_name: 'Kebun Mesilou Highland', product_name: 'Kundasang Highland Cabbage', unit: 'per head (~900g)', quantity: 1, unit_price: 3.50, line_total: 3.50 },
      { id: 2, order_id: 1, product_id: 4, farmer_id: 1, farm_name: 'Kebun Mesilou Highland', product_name: 'Baby Kailan', unit: '250g bunch', quantity: 2, unit_price: 2.50, line_total: 5.00 }
    ]
  },
  {
    id: 2,
    order_code: 'KBT-2026-1002',
    user_id: 1,
    student_name: 'Demo Student',
    matric_no: 'DEMO-STU',
    student_phone: 'Campus Hub Pickup',
    campus_hub_id: 1,
    university: 'UMS Kota Kinabalu',
    hub_name: 'Kolej Kediaman Tun Mustapha (Gate B)',
    pickup_slot: 'Tue & Fri, 4:30 PM – 6:30 PM',
    payment_method: 'Cash on Pickup',
    split_count: 2,
    subtotal: 6.00,
    delivery_fee: 0.00,
    total: 6.00,
    notes: 'Please pick firm highland tomatoes',
    status: 'Harvested at Farm',
    items: [
      { id: 3, order_id: 2, product_id: 3, farmer_id: 1, farm_name: 'Kebun Mesilou Highland', product_name: 'Kundasang Tomatoes', unit: '500g pack', quantity: 1, unit_price: 3.20, line_total: 3.20 },
      { id: 4, order_id: 2, product_id: 2, farmer_id: 1, farm_name: 'Kebun Mesilou Highland', product_name: 'Sweet Highland Carrots', unit: '500g pack', quantity: 1, unit_price: 2.80, line_total: 2.80 }
    ]
  },
  {
    id: 3,
    order_code: 'KBT-2026-1003',
    user_id: 99,
    student_name: 'Campus Sample Buyer',
    matric_no: 'DEMO-02',
    student_phone: 'Campus Hub Pickup',
    campus_hub_id: 4,
    university: 'UiTM Cawangan Sabah',
    hub_name: 'Kolej Mabul & Manukan Guardhouse',
    pickup_slot: 'Wed & Sat, 4:00 PM – 6:00 PM',
    payment_method: 'Cash on Pickup',
    split_count: 1,
    subtotal: 18.00,
    delivery_fee: 0.00,
    total: 18.00,
    notes: 'Drop at guardhouse',
    status: 'At Campus Tamu Hub',
    items: [
      { id: 5, order_id: 3, product_id: 14, farmer_id: 4, farm_name: 'Ranau Agro Youth Collective', product_name: 'RM8 Maggi & Rice Cooker Upgrade Box', unit: '1 box (~1.1kg)', quantity: 1, unit_price: 8.00, line_total: 8.00 },
      { id: 6, order_id: 3, product_id: 16, farmer_id: 4, farm_name: 'Ranau Agro Youth Collective', product_name: 'RM10 Borneo Comfort Soup Pack', unit: '1 pack (~1.4kg)', quantity: 1, unit_price: 10.00, line_total: 10.00 }
    ]
  }
];

const SAMPLE_ACCOUNTS = [
  { id: 1, role: 'student', email: 'aisyah@student.ums.edu.my', password: 'student123', full_name: 'Demo Student', matric_no: 'DEMO-STU', phone: 'Campus Hub Pickup', default_hub_id: 1, farmer_id: null },
  { id: 2, role: 'farmer', email: 'agapehs@gmail.com', password: 'farmer123', full_name: 'Demo Grower — Mesilou', matric_no: '', phone: 'Hub Pickup Support', default_hub_id: null, farmer_id: 1 },
  { id: 3, role: 'farmer', email: 'justinus@tamparuligreens.my', password: 'farmer123', full_name: 'Demo Grower — Tamparuli', matric_no: '', phone: 'Hub Pickup Support', default_hub_id: null, farmer_id: 2 },
  { id: 4, role: 'farmer', email: 'dayang@paparfarm.my', password: 'farmer123', full_name: 'Demo Grower — Papar', matric_no: '', phone: 'Hub Pickup Support', default_hub_id: null, farmer_id: 3 },
  { id: 5, role: 'farmer', email: 'alvinus@ranauagro.my', password: 'farmer123', full_name: 'Demo Collective — Ranau', matric_no: '', phone: 'Hub Pickup Support', default_hub_id: null, farmer_id: 4 }
];

const app = {
  state: {
    currentUser: null,
    authRole: 'student',
    authMode: 'login',
    pendingTargetFarmerId: null,
    accounts: [],
    farmers: [],
    hubs: [],
    rawProducts: [],
    products: [],
    orders: [],
    activeView: 'market',
    pendingCartProductId: null,
    authNotice: '',
    selectedHubId: 1,
    cart: [],
    splitCount: 1,
    filters: {
      search: '',
      category: 'All',
      district: 'all',
      sort: 'featured',
      organicOnly: false,
      farmerId: null
    },
    portalFarmerId: 1,
    portalOrderFilter: 'all',
    orderLookupCode: ''
  },

  init() {
    this.state.hubs = SAMPLE_HUBS.map(h => ({ ...h }));

    const storedFarmers = safeReadStorage(STORAGE_KEYS.farmers, null);
    this.state.farmers = Array.isArray(storedFarmers) && storedFarmers.length
      ? storedFarmers
      : SAMPLE_FARMERS.map(f => ({ ...f }));

    const storedProducts = safeReadStorage(STORAGE_KEYS.products, null);
    this.state.rawProducts = Array.isArray(storedProducts) && storedProducts.length
      ? storedProducts
      : SAMPLE_PRODUCTS.map(p => ({ ...p }));

    const storedOrders = safeReadStorage(STORAGE_KEYS.orders, null);
    this.state.orders = Array.isArray(storedOrders) && storedOrders.length
      ? storedOrders
      : SAMPLE_ORDERS.map(o => ({ ...o, items: o.items.map(i => ({ ...i })) }));

    const storedAccounts = safeReadStorage(STORAGE_KEYS.accounts, null);
    this.state.accounts = Array.isArray(storedAccounts) && storedAccounts.length
      ? storedAccounts
      : SAMPLE_ACCOUNTS.map(a => ({ ...a }));

    // Ensure Kebun Mesilou Highland (farmer_id: 1) uses agapehs@gmail.com and legacy accounts have default passwords
    let accountsMigrated = false;
    for (const acct of this.state.accounts) {
      if (acct.role === 'farmer' && acct.farmer_id === 1 && acct.email !== 'agapehs@gmail.com') {
        acct.email = 'agapehs@gmail.com';
        accountsMigrated = true;
      }
      if (!acct.password) {
        acct.password = acct.role === 'farmer' ? 'farmer123' : 'student123';
        accountsMigrated = true;
      }
    }

    // Ensure initial sample data is saved when localStorage starts empty
    if (!storedFarmers) safeWriteStorage(STORAGE_KEYS.farmers, this.state.farmers);
    if (!storedProducts) safeWriteStorage(STORAGE_KEYS.products, this.state.rawProducts);
    if (!storedOrders) safeWriteStorage(STORAGE_KEYS.orders, this.state.orders);
    if (!storedAccounts || accountsMigrated) safeWriteStorage(STORAGE_KEYS.accounts, this.state.accounts);

    this.state.currentUser = safeReadStorage(STORAGE_KEYS.user, null);
    if (this.state.currentUser?.role === 'farmer' && this.state.currentUser.farmer_id === 1 && this.state.currentUser.email !== 'agapehs@gmail.com') {
      this.state.currentUser.email = 'agapehs@gmail.com';
      safeWriteStorage(STORAGE_KEYS.user, this.state.currentUser);
    }
    this.state.selectedHubId = Number(safeReadStorage(STORAGE_KEYS.hubId, 1)) || 1;
    this.state.cart = safeReadStorage(STORAGE_KEYS.cart, []);
    if (!Array.isArray(this.state.cart)) this.state.cart = [];
    this.state.splitCount = Math.max(1, Math.min(8, Number(safeReadStorage(STORAGE_KEYS.split, 1)) || 1));

    this.hydrateJoinedProducts();
    this.renderSampleImageChips();
    this.syncSessionView();
  },

  hydrateJoinedProducts() {
    const farmerMap = new Map(this.state.farmers.map(f => [f.id, f]));
    this.state.products = this.state.rawProducts
      .filter(p => !p.deleted)
      .map(p => {
        const f = farmerMap.get(p.farmer_id) || {};
        return {
          ...p,
          farmer_name: f.name || '',
          farm_name: f.farm_name || '',
          district: f.district || '',
          farming_method: f.farming_method || '',
          farmer_rating: f.rating || 4.8,
          farmer_verified: f.verified ?? 1,
          farmer_color: f.avatar_color || '#2D6A4F'
        };
      });
  },

  syncSessionView() {
    if (this.state.currentUser?.role === 'student' && this.state.currentUser.default_hub_id) {
      const savedHub = safeReadStorage(STORAGE_KEYS.hubId, null);
      if (!savedHub) {
        this.state.selectedHubId = this.state.currentUser.default_hub_id;
      }
    }
    if (this.state.hubs.length && !this.state.hubs.some(h => h.id === this.state.selectedHubId)) {
      this.state.selectedHubId = this.state.hubs[0].id;
    }

    if (this.state.currentUser?.role === 'farmer' && this.state.currentUser.farmer_id) {
      this.state.portalFarmerId = this.state.currentUser.farmer_id;
      this.state.pendingCartProductId = null;
      this.state.authNotice = '';
      this.state.activeView = 'farmer-portal';
    } else if (this.state.currentUser?.role === 'student') {
      this.state.authNotice = '';
      this.sanitizeCartToSingleFarm();
      if (!['market', 'farmers', 'orders'].includes(this.state.activeView)) {
        this.state.activeView = 'market';
      }
    } else {
      this.state.cart = [];
      safeWriteStorage(STORAGE_KEYS.cart, []);
      if (!['market', 'farmers', 'orders', 'landing'].includes(this.state.activeView)) {
        this.state.activeView = 'market';
      }
    }

    this.populateFilterOptions();
    this.renderAll();
    this.activateCurrentView();

    if (this.state.currentUser?.role === 'student' && this.state.pendingCartProductId) {
      const pendingId = this.state.pendingCartProductId;
      this.state.pendingCartProductId = null;
      this.changeQty(pendingId, 1);
    }
  },

  persistState() {
    safeWriteStorage(STORAGE_KEYS.farmers, this.state.farmers);
    const okProducts = safeWriteStorage(STORAGE_KEYS.products, this.state.rawProducts);
    safeWriteStorage(STORAGE_KEYS.orders, this.state.orders);
    safeWriteStorage(STORAGE_KEYS.accounts, this.state.accounts);
    safeWriteStorage(STORAGE_KEYS.user, this.state.currentUser);
    safeWriteStorage(STORAGE_KEYS.cart, this.state.cart);
    safeWriteStorage(STORAGE_KEYS.hubId, this.state.selectedHubId);
    safeWriteStorage(STORAGE_KEYS.split, this.state.splitCount);
    if (!okProducts) {
      this.toast('Browser storage limit reached — large image kept for this session only.', true);
    }
  },

  esc(str) {
    return String(str ?? '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  },

  rm(num) {
    return 'RM ' + Number(num || 0).toFixed(2);
  },

  toast(msg, isError = false) {
    const stack = document.getElementById('toastStack');
    const el = document.createElement('div');
    el.className = 'toast' + (isError ? ' error' : '');
    el.textContent = msg;
    stack.appendChild(el);
    setTimeout(() => el.remove(), 3400);
  },

  saveLocal() {
    safeWriteStorage(STORAGE_KEYS.cart, this.state.cart);
    safeWriteStorage(STORAGE_KEYS.hubId, this.state.selectedHubId);
    safeWriteStorage(STORAGE_KEYS.split, this.state.splitCount);
  },

  getSelectedHub() {
    return this.state.hubs.find(h => h.id === this.state.selectedHubId) || this.state.hubs[0];
  },

  goHome() {
    const u = this.state.currentUser;
    if (u?.role === 'farmer') {
      this.switchView('farmer-portal');
    } else {
      this.switchView('market');
    }
  },

  activateCurrentView() {
    document.querySelectorAll('.view').forEach(v => v.classList.remove('active'));
    const target = document.getElementById('view-' + this.state.activeView);
    if (target) target.classList.add('active');

    document.querySelectorAll('.nav-tab').forEach(btn => {
      btn.classList.toggle('active', btn.dataset.view === this.state.activeView);
    });
  },

  switchView(viewName) {
    const u = this.state.currentUser;

    if (viewName === 'farmer-portal' && u?.role !== 'farmer') {
      this.state.authNotice = 'Please log in or sign up as a Farmer (Seller) to access the Farmer Portal.';
      this.state.activeView = 'landing';
      this.renderAuthRedirectNotice();
      this.activateCurrentView();
      window.scrollTo({ top: 0, behavior: 'smooth' });
      return;
    }
    if (u?.role === 'farmer' && ['market', 'farmers', 'orders', 'landing'].includes(viewName)) {
      viewName = 'farmer-portal';
    }

    this.state.activeView = viewName;
    if (viewName === 'landing') {
      this.renderAuthRedirectNotice();
    }
    this.activateCurrentView();

    if (viewName === 'orders') this.renderOrders();
    if (viewName === 'farmer-portal') this.renderFarmerPortal();
    window.scrollTo({ top: 0, behavior: 'smooth' });
  },

  renderAuthRedirectNotice() {
    const box = document.getElementById('authRedirectNotice');
    if (!box) return;
    if (this.state.authNotice) {
      box.classList.remove('hidden');
      box.innerHTML = `<span>🔒 <strong>${this.esc(this.state.authNotice)}</strong></span>`;
    } else {
      box.classList.add('hidden');
      box.innerHTML = '';
    }
  },

  populateFilterOptions() {
    const districts = [...new Set(this.state.farmers.map(f => f.district))].sort();
    const dSelect = document.getElementById('districtFilter');
    if (dSelect) {
      dSelect.innerHTML = '<option value="all">All Districts</option>' +
        districts.map(d => `<option value="${this.esc(d)}">${this.esc(d)}</option>`).join('');
    }

    const signupHub = document.getElementById('signupHub');
    if (signupHub) {
      signupHub.innerHTML = this.state.hubs.map(h =>
        `<option value="${h.id}">${this.esc(h.university)} — ${this.esc(h.hub_name)}</option>`
      ).join('');
    }
  },

  renderAll() {
    this.renderRoleShell();
    this.renderAuthHeader();
    this.renderHomeAuthSection();
    this.renderHubBadge();
    this.renderCategories();
    this.renderProducts();
    this.renderFarmers();
    this.renderOrders();
    this.renderFarmerPortal();
    this.renderCartBadge();
    this.renderCartDrawer();
  },

  renderRoleShell() {
    const u = this.state.currentUser;
    const isFarmer = u?.role === 'farmer';

    document.getElementById('activeHubPill').classList.toggle('hidden', isFarmer);
    document.getElementById('buyerNavTabs').classList.toggle('hidden', isFarmer);
    document.getElementById('buyerMobileNav').classList.toggle('hidden', isFarmer);
    document.getElementById('cartTriggerBtn').classList.toggle('hidden', isFarmer);
    document.getElementById('farmerNavBadge').classList.toggle('hidden', !isFarmer);
  },

  /* ================= LOG IN / SIGN UP (DUAL-ROLE WITH PASSWORD) ================= */
  renderAuthHeader() {
    const slot = document.getElementById('authHeaderSlot');
    if (!slot) return;
    const u = this.state.currentUser;

    if (!u) {
      slot.innerHTML = `
        <button type="button" class="btn btn-outline btn-sm" onclick="app.goToAuthPage('student')">
          🎓 Log In / Sign Up
        </button>
        <button type="button" class="btn btn-primary btn-sm" onclick="app.goToAuthPage('farmer')">
          🚜 Farmer Portal
        </button>
      `;
      return;
    }

    const isFarmer = u.role === 'farmer';
    slot.innerHTML = `
      <div class="user-pill ${isFarmer ? 'is-farmer' : ''}">
        <span>${isFarmer ? '🚜' : '🎓'}</span>
        <span class="user-name-text">${this.esc(u.full_name)}</span>
        <button type="button" class="user-logout-btn" onclick="app.logout()">Log out</button>
      </div>
    `;
  },

  renderHomeAuthSection() {
    const box = document.getElementById('homeAuthSection');
    if (!box) return;
    const u = this.state.currentUser;
    if (!u || u.role !== 'student') {
      box.innerHTML = '';
      return;
    }

    box.innerHTML = `
      <div class="welcome-strip">
        <div>
          <strong>🎓 Signed in as ${this.esc(u.full_name)}</strong>
          <span class="muted-small"> • Student / Staff Buyer${u.matric_no ? ` (${this.esc(u.matric_no)})` : ''} • Ready to add to cart</span>
        </div>
        <div style="display:flex;gap:8px;flex-wrap:wrap;">
          <button type="button" class="btn btn-outline btn-sm" onclick="app.switchView('farmers')">Our Farmers</button>
          <button type="button" class="btn btn-outline btn-sm" onclick="app.switchView('orders')">Track Orders</button>
          <button type="button" class="btn btn-outline btn-sm" onclick="app.logout()">Log Out</button>
        </div>
      </div>
    `;
  },

  goToAuthPage(role = 'student', notice = '') {
    this.state.authRole = role;
    this.state.authNotice = notice;
    this.renderAuthRedirectNotice();
    this.switchView('landing');
  },

  openAuthModal(role = 'student', mode = 'login', targetFarmerId = null) {
    this.state.authRole = role;
    this.state.authMode = mode;
    this.state.pendingTargetFarmerId = targetFarmerId;
    const loginEmailEl = document.getElementById('loginEmail');
    if (loginEmailEl) loginEmailEl.value = '';
    const loginPasswordEl = document.getElementById('loginPassword');
    if (loginPasswordEl) loginPasswordEl.value = '';
    const signupPasswordEl = document.getElementById('signupPassword');
    if (signupPasswordEl) signupPasswordEl.value = '';
    this.hideAuthError();
    this.syncAuthModalUI();
    document.getElementById('authModal').classList.remove('hidden');
  },

  setAuthRole(role) {
    this.state.authRole = role;
    this.state.pendingTargetFarmerId = null;
    this.hideAuthError();
    this.syncAuthModalUI();
  },

  setAuthMode(mode) {
    this.state.authMode = mode;
    if (mode === 'signup') {
      this.state.pendingTargetFarmerId = null;
    }
    this.hideAuthError();
    this.syncAuthModalUI();
  },

  showAuthError(msg) {
    const box = document.getElementById('authErrorBox');
    if (!box) return;
    box.textContent = msg;
    box.classList.remove('hidden');
  },

  hideAuthError() {
    const box = document.getElementById('authErrorBox');
    if (box) {
      box.textContent = '';
      box.classList.add('hidden');
    }
  },

  syncAuthModalUI() {
    const isFarmer = this.state.authRole === 'farmer';
    const isSignup = this.state.authMode === 'signup';

    const studentTab = document.getElementById('roleTabStudent');
    const farmerTab = document.getElementById('roleTabFarmer');
    studentTab.classList.toggle('active', !isFarmer);
    farmerTab.classList.toggle('active', isFarmer);
    farmerTab.classList.toggle('farmer-active', isFarmer);

    document.getElementById('authModeLogin').classList.toggle('active', !isSignup);
    document.getElementById('authModeSignup').classList.toggle('active', isSignup);

    document.getElementById('authLoginForm').classList.toggle('hidden', isSignup);
    document.getElementById('authSignupForm').classList.toggle('hidden', !isSignup);

    document.getElementById('signupStudentFields').classList.toggle('hidden', isFarmer);
    document.getElementById('signupFarmerFields').classList.toggle('hidden', !isFarmer);
    document.getElementById('signupFarmName').required = isSignup && isFarmer;
    document.getElementById('signupDistrict').required = isSignup && isFarmer;

    const targetFarm = this.state.pendingTargetFarmerId
      ? this.state.farmers.find(f => f.id === this.state.pendingTargetFarmerId)
      : null;

    document.getElementById('authModalTitle').textContent = isSignup
      ? (isFarmer ? 'Register Farmer (Seller) Account' : 'Sign Up as Student / Staff (Buyer)')
      : (targetFarm
        ? `Log In to Switch to ${targetFarm.farm_name}`
        : (isFarmer ? 'Farmer (Seller) Log In' : 'Student / Staff (Buyer) Log In'));

    document.getElementById('loginSubmitBtn').textContent = targetFarm
      ? `Verify & Switch to ${targetFarm.farm_name}`
      : (isFarmer ? 'Log In to Farmer Portal' : 'Log In to Tamu Market');

    document.getElementById('signupSubmitBtn').textContent = isFarmer
      ? 'Register Farm & Open Seller Portal'
      : 'Sign Up & Enter Tamu Market';

    const instantBtn = document.getElementById('instantDemoBtn');
    if (instantBtn) {
      instantBtn.classList.toggle('hidden', Boolean(targetFarm));
      instantBtn.textContent = isFarmer
        ? 'One-Tap: Continue as Farmer'
        : 'One-Tap: Continue as Student';
    }

    const demoHint = document.getElementById('demoLoginHint');
    if (demoHint) {
      if (targetFarm) {
        const linkedAcct = this.state.accounts.find(a => a.role === 'farmer' && a.farmer_id === targetFarm.id);
        demoHint.innerHTML = linkedAcct
          ? `<span>Enter the linked email &amp; password for <strong>${this.esc(targetFarm.farm_name)}</strong> (demo: <strong>${this.esc(linkedAcct.email)}</strong> / <strong>${this.esc(linkedAcct.password || 'farmer123')}</strong>)</span>`
          : `<span>Enter the email and password registered with <strong>${this.esc(targetFarm.farm_name)}</strong> to switch farms.</span>`;
      } else {
        demoHint.innerHTML = isFarmer
          ? `<span>Demo Seller: <strong>agapehs@gmail.com</strong> / <strong>farmer123</strong></span>
             <button type="button" class="btn btn-outline btn-sm" onclick="app.fillDemoEmail('farmer')">Fill Demo</button>`
          : `<span>Demo Buyer: <strong>aisyah@student.ums.edu.my</strong> / <strong>student123</strong></span>
             <button type="button" class="btn btn-outline btn-sm" onclick="app.fillDemoEmail('student')">Fill Demo</button>`;
      }
    }
  },

  fillDemoEmail(role) {
    const emailInput = document.getElementById('loginEmail');
    const passInput = document.getElementById('loginPassword');
    if (emailInput) {
      emailInput.value = role === 'farmer' ? 'agapehs@gmail.com' : 'aisyah@student.ums.edu.my';
    }
    if (passInput) {
      passInput.value = role === 'farmer' ? 'farmer123' : 'student123';
    }
  },

  buildSessionUser(account) {
    if (account.role === 'farmer') {
      const farm = this.state.farmers.find(f => f.id === account.farmer_id) || this.state.farmers[0];
      return {
        id: account.id,
        role: 'farmer',
        email: account.email || '',
        full_name: account.full_name,
        farmer_id: farm.id,
        farm_name: farm.farm_name,
        district: farm.district
      };
    }
    return {
      id: account.id,
      role: 'student',
      email: account.email || '',
      full_name: account.full_name,
      matric_no: account.matric_no || '',
      phone: account.phone || 'Campus Hub Pickup',
      default_hub_id: account.default_hub_id || 1
    };
  },

  handleLogin(e) {
    e.preventDefault();
    this.hideAuthError();
    const email = document.getElementById('loginEmail').value.trim().toLowerCase();
    const password = document.getElementById('loginPassword').value;
    if (!email || !password) {
      this.showAuthError('Please enter your email address and password.');
      return;
    }

    const matched = this.state.accounts.find(a => (a.email || '').toLowerCase() === email);

    if (!matched) {
      this.showAuthError(`No account found for "${email}". Try Fill Demo or switch to Sign Up.`);
      return;
    }

    if (matched.role !== this.state.authRole) {
      const actualLabel = matched.role === 'student' ? 'Student / Staff (Buyer)' : 'Farmer (Seller)';
      this.showAuthError(`This email is registered as a ${actualLabel} account. Please switch to the ${actualLabel} tab.`);
      return;
    }

    if ((matched.password || '') !== password) {
      this.showAuthError('Invalid email or password.');
      return;
    }

    if (this.state.pendingTargetFarmerId && matched.farmer_id !== this.state.pendingTargetFarmerId) {
      const targetFarm = this.state.farmers.find(f => f.id === this.state.pendingTargetFarmerId);
      const targetName = targetFarm ? targetFarm.farm_name : 'the selected farm';
      this.showAuthError(`This email is not linked to ${targetName}. Please log in with the email linked to ${targetName}.`);
      return;
    }

    this.state.pendingTargetFarmerId = null;
    this.state.currentUser = this.buildSessionUser(matched);
    safeWriteStorage(STORAGE_KEYS.user, this.state.currentUser);
    this.closeModals();
    e.target.reset();
    this.syncSessionView();
    this.toast(`Welcome back, ${this.state.currentUser.full_name}!`);
  },

  handleSignup(e) {
    e.preventDefault();
    this.hideAuthError();
    const role = this.state.authRole;
    const fullName = document.getElementById('signupName').value.trim();
    const phone = document.getElementById('signupPhone').value.trim();
    const email = document.getElementById('signupEmail').value.trim().toLowerCase();
    const password = document.getElementById('signupPassword').value;

    if (!fullName || !phone || !email) {
      this.showAuthError('Please enter your full name, phone number, and email address.');
      return;
    }

    if (password.length < 6) {
      this.showAuthError('Password must be at least 6 characters long.');
      return;
    }

    if (this.state.accounts.some(a => (a.email || '').toLowerCase() === email)) {
      this.showAuthError('An account with this email already exists. Please log in instead.');
      return;
    }

    const maxAcctId = this.state.accounts.reduce((mx, a) => Math.max(mx, a.id || 0), 0);
    const newAcctId = maxAcctId + 1;
    let newAccount;

    if (role === 'student') {
      const matricNo = document.getElementById('signupMatric').value.trim();
      const defaultHubId = Number(document.getElementById('signupHub').value) || 1;
      newAccount = {
        id: newAcctId,
        role: 'student',
        email,
        password,
        full_name: fullName,
        matric_no: matricNo,
        phone,
        default_hub_id: defaultHubId,
        farmer_id: null
      };
    } else {
      const farmName = document.getElementById('signupFarmName').value.trim();
      const district = document.getElementById('signupDistrict').value.trim();
      const farmingMethod = document.getElementById('signupMethod').value;
      const bio = document.getElementById('signupBio').value.trim() || 'Local smallholder grower supplying fresh campus produce.';

      if (!farmName || !district) {
        this.showAuthError('Farm name and district are required for Farmer accounts.');
        return;
      }

      const palette = ['#1B4332', '#2D6A4F', '#B45309', '#3F6212', '#0F766E'];
      const color = palette[this.state.farmers.length % palette.length];
      const maxFarmerId = this.state.farmers.reduce((mx, f) => Math.max(mx, f.id || 0), 0);
      const newFarmerId = maxFarmerId + 1;

      this.state.farmers.push({
        id: newFarmerId,
        name: fullName,
        farm_name: farmName,
        district,
        bio,
        farming_method: farmingMethod,
        phone,
        rating: 5.0,
        verified: 1,
        avatar_color: color
      });

      newAccount = {
        id: newAcctId,
        role: 'farmer',
        email,
        password,
        full_name: fullName,
        matric_no: '',
        phone,
        default_hub_id: null,
        farmer_id: newFarmerId
      };
    }

    this.state.accounts.push(newAccount);
    this.state.currentUser = this.buildSessionUser(newAccount);
    this.hydrateJoinedProducts();
    this.persistState();
    this.closeModals();
    e.target.reset();
    this.syncSessionView();
    this.toast(role === 'student'
      ? 'Student / Staff account created! Welcome to Kaino Beli Tamu.'
      : `Farm "${this.state.currentUser.farm_name}" registered!`);
  },

  continueAsDemo(role) {
    const account = this.state.accounts.find(a => a.role === role) || SAMPLE_ACCOUNTS.find(a => a.role === role);
    if (!account) return;
    this.state.currentUser = this.buildSessionUser(account);
    safeWriteStorage(STORAGE_KEYS.user, this.state.currentUser);
    this.closeModals();
    this.syncSessionView();
    this.toast(role === 'farmer'
      ? `Signed in as Demo Farmer (${this.state.currentUser.farm_name})`
      : 'Signed in as Demo Student');
  },

  logout() {
    this.toggleCart(false);
    this.state.currentUser = null;
    this.state.cart = [];
    this.state.pendingCartProductId = null;
    this.state.authNotice = '';
    this.state.activeView = 'market';
    safeWriteStorage(STORAGE_KEYS.user, null);
    safeWriteStorage(STORAGE_KEYS.cart, []);
    this.syncSessionView();
    this.toast('Signed out');
  },

  /* ================= STUDENT / STAFF MARKETPLACE ================= */
  renderHubBadge() {
    const hub = this.getSelectedHub();
    const lbl = document.getElementById('activeHubLabel');
    const hint = document.getElementById('drawerHubHint');
    if (hub && lbl) {
      lbl.textContent = `${hub.university} • ${hub.hub_name}`;
    }
    if (hub && hint) {
      hint.textContent = `Pickup: ${hub.hub_name} (${hub.pickup_window})`;
    }
  },

  renderCategories() {
    const categories = ['All', 'Student Saver Bundles', 'Leafy Greens', 'Highland & Roots', 'Fruiting Veggies', 'Herbs & Spices'];
    const strip = document.getElementById('categoryStrip');
    if (!strip) return;
    strip.innerHTML = categories.map(cat => `
      <button type="button" class="cat-pill ${this.state.filters.category === cat ? 'active' : ''}"
        onclick="app.filterCategory('${this.esc(cat)}')">
        ${cat === 'Student Saver Bundles' ? '🎒 ' : ''}${this.esc(cat)}
      </button>
    `).join('');
  },

  filterCategory(cat) {
    this.state.filters.category = cat;
    this.switchView('market');
    this.renderCategories();
    this.renderProducts();
  },

  setSearch(val) {
    this.state.filters.search = val.trim().toLowerCase();
    this.renderProducts();
  },

  setDistrict(val) {
    this.state.filters.district = val;
    this.renderProducts();
  },

  setSort(val) {
    this.state.filters.sort = val;
    this.renderProducts();
  },

  setOrganicOnly(checked) {
    this.state.filters.organicOnly = checked;
    this.renderProducts();
  },

  filterByFarmer(farmerId) {
    this.state.filters.farmerId = Number(farmerId);
    this.closeModals();
    this.switchView('market');
    this.renderProducts();
  },

  clearFarmerFilter() {
    this.state.filters.farmerId = null;
    this.renderProducts();
  },

  getFilteredProducts() {
    const f = this.state.filters;
    let items = this.state.products.filter(p => {
      if (!p.active) return false;
      if (f.category !== 'All' && p.category !== f.category) return false;
      if (f.district !== 'all' && p.district !== f.district) return false;
      if (f.organicOnly && !p.is_organic) return false;
      if (f.farmerId && p.farmer_id !== f.farmerId) return false;
      if (f.search) {
        const hay = `${p.name} ${p.local_name} ${p.category} ${p.farm_name} ${p.district} ${p.description}`.toLowerCase();
        if (!hay.includes(f.search)) return false;
      }
      return true;
    });

    if (f.sort === 'price-asc') {
      items.sort((a, b) => a.price - b.price);
    } else if (f.sort === 'savings') {
      items.sort((a, b) => {
        const sa = (a.market_price - a.price) / (a.market_price || 1);
        const sb = (b.market_price - b.price) / (b.market_price || 1);
        return sb - sa;
      });
    } else {
      items.sort((a, b) => (b.is_bundle - a.is_bundle) || ((b.stock > 0) - (a.stock > 0)) || (b.id - a.id));
    }
    return items;
  },

  renderProducts() {
    const grid = document.getElementById('productGrid');
    const statCount = document.getElementById('statProductCount');
    if (!grid) return;

    if (this.state.currentUser?.role === 'farmer') {
      grid.innerHTML = '';
      if (statCount) statCount.textContent = '0';
      return;
    }

    const activeTotal = this.state.products.filter(p => p.active && p.stock > 0).length;
    if (statCount) statCount.textContent = String(activeTotal);

    const cartFarm = this.getCartFarm();
    const farmLockBanner = document.getElementById('activeCartFarmBanner');
    if (farmLockBanner) {
      if (cartFarm) {
        farmLockBanner.classList.remove('hidden');
        farmLockBanner.innerHTML = `
          <span>🧺 Ordering from <strong>${this.esc(cartFarm.farm_name)}</strong> (${this.esc(cartFarm.district)}) • <em>1 farm per order</em>. Checkout first before ordering from another farm.</span>
          <div style="display:flex;gap:8px;flex-wrap:wrap;">
            <button type="button" class="btn btn-forest btn-sm" onclick="app.toggleCart(true)">Checkout Now</button>
            <button type="button" class="btn btn-outline btn-sm" onclick="app.clearCart()">Clear Basket</button>
          </div>
        `;
      } else {
        farmLockBanner.classList.add('hidden');
        farmLockBanner.innerHTML = '';
      }
    }

    const banner = document.getElementById('farmerFilterBanner');
    if (this.state.filters.farmerId) {
      const farmer = this.state.farmers.find(fr => fr.id === this.state.filters.farmerId);
      if (farmer) {
        banner.classList.remove('hidden');
        document.getElementById('farmerFilterText').textContent = `Showing harvests from ${farmer.farm_name} (${farmer.district})`;
      }
    } else {
      banner.classList.add('hidden');
    }

    const items = this.getFilteredProducts();
    if (!items.length) {
      grid.innerHTML = `<div class="empty-state" style="grid-column:1/-1">
        <h3>No matching harvests found</h3>
        <p>Try clearing your search or switching district filters.</p>
      </div>`;
      return;
    }

    grid.innerHTML = items.map(p => {
      const savePct = p.market_price > p.price
        ? Math.round(((p.market_price - p.price) / p.market_price) * 100)
        : 0;
      const inCart = this.state.cart.find(c => c.product_id === p.id);
      const qty = inCart ? inCart.quantity : 0;
      const stockClass = p.stock === 0 ? 'stock-out' : (p.stock <= 6 ? 'stock-low' : 'stock-ok');
      const stockText = p.stock === 0 ? 'Sold out' : `${p.stock} left`;
      const svg = ICONS_SVG[p.icon_key] || ICONS_SVG.leafy;
      const photoHtml = p.image_url
        ? `<img src="${this.esc(p.image_url)}" alt="${this.esc(p.name)}" class="card-photo" loading="lazy" onerror="this.style.display='none'; if (this.nextElementSibling) this.nextElementSibling.style.display='block';" />
           <div style="display:none">${svg}</div>`
        : svg;
      const initials = p.farm_name.split(' ').slice(0, 2).map(w => w[0]).join('').toUpperCase();

      return `
        <article class="product-card ${p.is_bundle ? 'is-bundle' : ''}">
          <div class="card-art">
            <div class="badge-tl">
              ${p.is_bundle ? '<span class="badge badge-bundle">Student Saver</span>' : ''}
              ${savePct > 0 ? `<span class="badge badge-save">Save ${savePct}%</span>` : ''}
            </div>
            ${p.is_organic ? '<span class="badge badge-organic">Pesticide-Free</span>' : ''}
            ${photoHtml}
          </div>
          <div class="card-body">
            <div class="card-cat-row">
              <span>${this.esc(p.category)}</span>
              <span class="${stockClass}">${stockText}</span>
            </div>
            <h3 class="card-title">${this.esc(p.name)}</h3>
            ${p.local_name ? `<div class="card-local">${this.esc(p.local_name)}</div>` : ''}
            <p class="card-desc">${this.esc(p.description)}</p>

            <button type="button" class="farmer-chip" onclick="app.openFarmerModal(${p.farmer_id})">
              <span class="farmer-dot" style="background:${this.esc(p.farmer_color)}">${this.esc(initials)}</span>
              <span><strong>${this.esc(p.farm_name)}</strong> • ${this.esc(p.district)}</span>
            </button>

            <div class="harvest-note">🌱 ${this.esc(p.harvest_note)}</div>

            <div class="card-footer">
              <div>
                <div>
                  <span class="price-now">${this.rm(p.price)}</span>
                  ${p.market_price > p.price ? `<span class="price-was">${this.rm(p.market_price)}</span>` : ''}
                </div>
                <div class="price-unit">${this.esc(p.unit)}</div>
              </div>

              ${p.stock === 0 ? `
                <button type="button" class="btn btn-outline btn-sm" disabled>Out of Stock</button>
              ` : (qty > 0 ? `
                <div class="qty-stepper">
                  <button type="button" onclick="app.changeQty(${p.id}, -1)" aria-label="Decrease">−</button>
                  <span>${qty}</span>
                  <button type="button" onclick="app.changeQty(${p.id}, 1)" aria-label="Increase">+</button>
                </div>
              ` : (cartFarm && cartFarm.farmer_id !== p.farmer_id ? `
                <button type="button" class="btn btn-outline btn-sm" onclick="app.changeQty(${p.id}, 1)">Switch Farm</button>
              ` : `
                <button type="button" class="btn btn-forest btn-sm" onclick="app.changeQty(${p.id}, 1)">+ Add to Cart</button>
              `))}
            </div>
          </div>
        </article>
      `;
    }).join('');
  },

  getCartFarm() {
    for (const c of this.state.cart) {
      const p = this.state.products.find(pr => pr.id === c.product_id);
      if (p) {
        return {
          farmer_id: p.farmer_id,
          farm_name: p.farm_name,
          district: p.district
        };
      }
    }
    return null;
  },

  clearCart(silent = false) {
    this.state.cart = [];
    this.saveLocal();
    this.renderProducts();
    this.renderCartBadge();
    this.renderCartDrawer();
    if (!silent) this.toast('Basket cleared — you can now order from any farm.');
  },

  sanitizeCartToSingleFarm() {
    if (!this.state.cart.length || !this.state.products.length) return;
    let firstFarmerId = null;
    const kept = [];
    for (const c of this.state.cart) {
      const p = this.state.products.find(pr => pr.id === c.product_id && pr.active);
      if (!p) continue;
      if (firstFarmerId === null) firstFarmerId = p.farmer_id;
      if (p.farmer_id === firstFarmerId) kept.push(c);
    }
    if (kept.length !== this.state.cart.length) {
      this.state.cart = kept;
      this.saveLocal();
    }
  },

  openFarmSwitchModal(cartFarm, newProduct) {
    this.closeModals();
    const content = document.getElementById('farmSwitchModalContent');
    if (!content) return;
    content.innerHTML = `
      <div class="modal-head">
        <h3>One Farm Per Order</h3>
        <button type="button" class="icon-close" onclick="app.closeModals()">✕</button>
      </div>
      <p style="margin:0 0 12px;font-size:0.92rem;color:var(--muted);">
        Your basket currently has items from <strong>${this.esc(cartFarm.farm_name)}</strong>.
        Please place your order for <strong>${this.esc(cartFarm.farm_name)}</strong> first before ordering from <strong>${this.esc(newProduct.farm_name)}</strong>, or clear your basket to switch farms now.
      </p>
      <div style="display:grid;gap:10px;margin-top:14px;">
        <button type="button" class="btn btn-forest btn-block" onclick="app.closeModals(); app.toggleCart(true);">
          Keep ${this.esc(cartFarm.farm_name)} &amp; Checkout First
        </button>
        <button type="button" class="btn btn-outline btn-block" onclick="app.switchFarmAndAdd(${newProduct.id})">
          Clear Basket &amp; Order from ${this.esc(newProduct.farm_name)}
        </button>
      </div>
    `;
    document.getElementById('farmSwitchModal').classList.remove('hidden');
  },

  switchFarmAndAdd(productId) {
    this.closeModals();
    this.state.cart = [];
    this.saveLocal();
    this.changeQty(productId, 1);
  },

  changeQty(productId, delta) {
    if (!this.state.currentUser || this.state.currentUser.role !== 'student') {
      this.state.pendingCartProductId = productId;
      this.closeModals();
      this.toast('Please log in or sign up as a Student / Staff buyer to add to cart.', true);
      this.goToAuthPage('student', 'Please log in or sign up as a Student / Staff (Buyer) before adding vegetables to your cart.');
      return;
    }

    const product = this.state.products.find(p => p.id === productId);
    if (!product) return;

    const existing = this.state.cart.find(c => c.product_id === productId);
    const currentQty = existing ? existing.quantity : 0;
    const nextQty = currentQty + delta;

    if (delta > 0 && !existing) {
      const cartFarm = this.getCartFarm();
      if (cartFarm && cartFarm.farmer_id !== product.farmer_id) {
        this.openFarmSwitchModal(cartFarm, product);
        return;
      }
    }

    if (nextQty > product.stock) {
      this.toast(`Only ${product.stock} left for ${product.name}`, true);
      return;
    }

    if (nextQty <= 0) {
      this.state.cart = this.state.cart.filter(c => c.product_id !== productId);
    } else if (existing) {
      existing.quantity = nextQty;
    } else {
      this.state.cart.push({ product_id: productId, quantity: nextQty });
      this.toast(`Added ${product.name} to basket`);
    }

    this.saveLocal();
    this.renderProducts();
    this.renderCartBadge();
    this.renderCartDrawer();
  },

  getCartDetails() {
    let subtotal = 0;
    let totalItems = 0;
    const lines = [];

    for (const c of this.state.cart) {
      const p = this.state.products.find(pr => pr.id === c.product_id);
      if (!p) continue;
      const lineTotal = p.price * c.quantity;
      subtotal += lineTotal;
      totalItems += c.quantity;
      lines.push({ ...p, quantity: c.quantity, lineTotal });
    }

    const hub = this.getSelectedHub();
    const rawFee = hub ? hub.delivery_fee : 0;
    const deliveryFee = subtotal >= 15 || subtotal === 0 ? 0 : rawFee;
    const total = subtotal + deliveryFee;

    return { lines, subtotal, totalItems, deliveryFee, total, hub };
  },

  renderCartBadge() {
    const { totalItems, total } = this.getCartDetails();
    const badge = document.getElementById('cartCountBadge');
    const totalBadge = document.getElementById('cartTotalBadge');
    if (badge) badge.textContent = String(totalItems);
    if (totalBadge) totalBadge.textContent = this.rm(total);
  },

  toggleCart(open) {
    if (open && (!this.state.currentUser || this.state.currentUser.role !== 'student')) {
      this.toast('Please log in or sign up as a Student / Staff buyer to use your basket.', true);
      this.goToAuthPage('student', 'Please log in or sign up as a Student / Staff (Buyer) to view your basket and place orders.');
      return;
    }
    const drawer = document.getElementById('cartDrawer');
    const backdrop = document.getElementById('cartBackdrop');
    if (open) {
      this.renderCartDrawer();
      drawer.classList.add('open');
      backdrop.classList.remove('hidden');
    } else {
      drawer.classList.remove('open');
      backdrop.classList.add('hidden');
    }
  },

  setSplitCount(val) {
    this.state.splitCount = Math.max(1, Math.min(8, Number(val) || 1));
    this.saveLocal();
    this.renderCartDrawer();
  },

  renderCartDrawer(confirmedOrder = null) {
    const body = document.getElementById('cartBody');
    if (!body) return;

    if (confirmedOrder) {
      const perPerson = confirmedOrder.total / Math.max(1, confirmedOrder.split_count);
      body.innerHTML = `
        <div class="delivery-progress" style="text-align:center;padding:18px;">
          <div style="font-size:2rem;">🎉</div>
          <h3 style="margin:6px 0;color:var(--forest);">Order Confirmed!</h3>
          <div class="order-code">${this.esc(confirmedOrder.order_code)}</div>
          <p class="muted-small" style="margin:8px 0 0;">
            Farmers have received your order for <strong>${this.esc(confirmedOrder.hub_name)}</strong> (${this.esc(confirmedOrder.pickup_slot)}).
          </p>
        </div>

        <div class="summary-box">
          <div class="summary-line"><span>Total Paid / Due</span><strong>${this.rm(confirmedOrder.total)}</strong></div>
          <div class="summary-line"><span>Payment Method</span><span>${this.esc(confirmedOrder.payment_method)}</span></div>
          ${confirmedOrder.split_count > 1 ? `
            <div class="summary-line"><span>Split (${confirmedOrder.split_count} roommates)</span><strong>${this.rm(perPerson)} each</strong></div>
          ` : ''}
        </div>

        <button type="button" class="btn btn-outline btn-block" onclick='app.copyWhatsAppSplit(${JSON.stringify(confirmedOrder.order_code)})'>
          📋 Copy WhatsApp Summary for Roommates
        </button>
        <button type="button" class="btn btn-forest btn-block" onclick="app.toggleCart(false); app.switchView('orders');">
          Track Order Status →
        </button>
      `;
      return;
    }

    const { lines, subtotal, deliveryFee, total, hub } = this.getCartDetails();
    if (!lines.length) {
      body.innerHTML = `
        <div class="empty-state">
          <div style="font-size:2rem;margin-bottom:8px;">🧺</div>
          <h4 style="margin:0 0 6px;">Your Tamu basket is empty</h4>
          <p class="muted-small">Add fresh RM1.50 greens or an RM8–RM15 Student Saver Box to get started.</p>
          <button type="button" class="btn btn-primary" onclick="app.toggleCart(false); app.filterCategory('Student Saver Bundles');">
            Browse Student Saver Boxes
          </button>
        </div>
      `;
      return;
    }

    const freeNeed = Math.max(0, 15 - subtotal);
    const pct = Math.min(100, Math.round((subtotal / 15) * 100));
    const perPerson = total / Math.max(1, this.state.splitCount);
    const u = this.state.currentUser;
    const cartFarm = this.getCartFarm();

    body.innerHTML = `
      ${cartFarm ? `
        <div class="cart-farm-lock">
          <div>
            <div class="muted-small">Ordering from 1 farm:</div>
            <strong style="color:var(--forest);">${this.esc(cartFarm.farm_name)}</strong>
          </div>
          <button type="button" class="btn btn-outline btn-sm" onclick="app.clearCart()">Clear</button>
        </div>
      ` : ''}

      <div class="delivery-progress">
        ${freeNeed === 0
          ? '✓ <strong>Unlocked FREE campus hub delivery!</strong>'
          : `Add <strong>${this.rm(freeNeed)}</strong> more for <strong>FREE campus delivery</strong>`}
        <div class="progress-track"><div class="progress-fill" style="width:${pct}%"></div></div>
      </div>

      <div>
        ${lines.map(item => `
          <div class="cart-item">
            <div style="display:flex;align-items:center;gap:10px;">
              ${item.image_url ? `<img src="${this.esc(item.image_url)}" alt="${this.esc(item.name)}" class="cart-thumb" />` : ''}
              <div>
                <div style="font-weight:700;font-size:0.92rem;">${this.esc(item.name)}</div>
                <div class="muted-small">${this.rm(item.price)} / ${this.esc(item.unit)} • ${this.esc(item.farm_name)}</div>
              </div>
            </div>
            <div style="display:flex;align-items:center;gap:10px;">
              <div class="qty-stepper">
                <button type="button" onclick="app.changeQty(${item.id}, -1)">−</button>
                <span>${item.quantity}</span>
                <button type="button" onclick="app.changeQty(${item.id}, 1)">+</button>
              </div>
              <strong style="min-width:64px;text-align:right;">${this.rm(item.lineTotal)}</strong>
            </div>
          </div>
        `).join('')}
      </div>

      <div class="split-box">
        <div style="font-weight:800;font-size:0.86rem;color:#92400E;">🤝 Split with Roommates / Colleagues</div>
        <div class="split-row">
          <span class="muted-small" style="color:#78350F;">Number of people sharing:</span>
          <div style="display:flex;align-items:center;gap:8px;">
            <button type="button" class="btn btn-outline btn-sm" onclick="app.setSplitCount(${this.state.splitCount - 1})">−</button>
            <strong>${this.state.splitCount}</strong>
            <button type="button" class="btn btn-outline btn-sm" onclick="app.setSplitCount(${this.state.splitCount + 1})">+</button>
          </div>
        </div>
        <div class="split-row">
          <span style="font-size:0.84rem;color:#78350F;">Cost per person:</span>
          <strong style="font-size:1.05rem;color:#92400E;">${this.rm(perPerson)} / person</strong>
        </div>
      </div>

      <div class="summary-box">
        <div class="summary-line"><span>Harvest Subtotal</span><span>${this.rm(subtotal)}</span></div>
        <div class="summary-line"><span>Campus Hub Drop-off</span><span>${deliveryFee === 0 ? 'FREE' : this.rm(deliveryFee)}</span></div>
        <div class="summary-line summary-total"><span>Total</span><span>${this.rm(total)}</span></div>
      </div>

      <form onsubmit="app.handleCheckout(event)" class="stack-form">
        <div style="font-weight:800;color:var(--forest);font-size:0.94rem;">Student / Staff Pickup Details</div>
        <div class="form-row-2">
          <label>
            <span>Your Name *</span>
            <input type="text" id="chkName" required placeholder="e.g. Amirul Hakim" value="${this.esc(u?.role === 'student' ? u.full_name : '')}" />
          </label>
          <label>
            <span>Matric / Staff ID</span>
            <input type="text" id="chkMatric" placeholder="e.g. BS24110099" value="${this.esc(u?.role === 'student' ? u.matric_no : '')}" />
          </label>
        </div>
        <div class="form-row-2">
          <label>
            <span>WhatsApp Phone *</span>
            <input type="tel" id="chkPhone" required placeholder="e.g. 011-23456789" value="${this.esc(u?.role === 'student' ? u.phone : '')}" />
          </label>
          <label>
            <span>Payment Method</span>
            <select id="chkPayment">
              <option value="DuitNow QR at Hub">DuitNow QR at Hub</option>
              <option value="Cash on Pickup">Cash on Pickup</option>
              <option value="Student E-Wallet">Student E-Wallet</option>
            </select>
          </label>
        </div>
        <label>
          <span>Campus Pickup Hub *</span>
          <select id="chkHub" onchange="app.selectHub(this.value)">
            ${this.state.hubs.map(h => `
              <option value="${h.id}" ${hub && hub.id === h.id ? 'selected' : ''}>
                ${this.esc(h.university)} — ${this.esc(h.hub_name)} (${this.esc(h.pickup_window)})
              </option>
            `).join('')}
          </select>
        </label>
        <label>
          <span>Notes for Farmer (Optional)</span>
          <input type="text" id="chkNotes" placeholder="e.g. Leave at Blok B guardhouse / firm tomatoes" />
        </label>
        <button type="submit" class="btn btn-primary btn-block" id="checkoutSubmitBtn">
          Place Farm-Direct Order (${this.rm(total)})
        </button>
      </form>
    `;
  },

  handleCheckout(e) {
    e.preventDefault();
    if (!this.state.currentUser || this.state.currentUser.role !== 'student') {
      this.toast('Please choose "Continue as Student" before placing an order.', true);
      return;
    }

    const studentName = document.getElementById('chkName').value.trim();
    const matricNo = document.getElementById('chkMatric').value.trim();
    const studentPhone = document.getElementById('chkPhone').value.trim();
    const hubId = Number(document.getElementById('chkHub').value);
    const paymentMethod = document.getElementById('chkPayment').value;
    const notes = document.getElementById('chkNotes').value.trim();

    if (!studentName || !studentPhone) {
      this.toast('Please enter your name and WhatsApp phone.', true);
      return;
    }
    const hub = this.state.hubs.find(h => h.id === hubId);
    if (!hub) {
      this.toast('Selected campus pickup hub does not exist.', true);
      return;
    }
    if (!this.state.cart.length) {
      this.toast('Your Tamu basket is empty.', true);
      return;
    }

    let orderFarmerId = null;
    let subtotal = 0;
    const preparedItems = [];

    for (const reqItem of this.state.cart) {
      const prod = this.state.rawProducts.find(p => p.id === reqItem.product_id && p.active && !p.deleted);
      if (!prod) {
        this.toast(`Produce item #${reqItem.product_id} is no longer available.`, true);
        return;
      }
      if (orderFarmerId === null) {
        orderFarmerId = prod.farmer_id;
      } else if (orderFarmerId !== prod.farmer_id) {
        this.toast('You can only place an order from 1 farm at a time.', true);
        return;
      }
      if (prod.stock < reqItem.quantity) {
        this.toast(`Not enough stock for ${prod.name} (only ${prod.stock} left).`, true);
        return;
      }

      const unitPrice = Math.round(prod.price * 100) / 100;
      const lineTotal = Math.round(unitPrice * reqItem.quantity * 100) / 100;
      subtotal = Math.round((subtotal + lineTotal) * 100) / 100;
      const farmer = this.state.farmers.find(f => f.id === prod.farmer_id);

      preparedItems.push({
        id: Date.now() + preparedItems.length,
        product_id: prod.id,
        farmer_id: prod.farmer_id,
        farm_name: farmer?.farm_name || '',
        product_name: prod.name,
        unit: prod.unit,
        quantity: reqItem.quantity,
        unit_price: unitPrice,
        line_total: lineTotal
      });
    }

    // Deduct stock after full validation
    for (const pi of preparedItems) {
      const prod = this.state.rawProducts.find(p => p.id === pi.product_id);
      if (prod) prod.stock -= pi.quantity;
    }

    let deliveryFee = Math.round(hub.delivery_fee * 100) / 100;
    if (subtotal >= 15.0) deliveryFee = 0.0;
    const total = Math.round((subtotal + deliveryFee) * 100) / 100;

    const maxId = this.state.orders.reduce((mx, o) => Math.max(mx, o.id || 0), 0);
    const nextOrderId = maxId + 1;
    const orderCode = `KBT-2026-${1000 + nextOrderId}`;

    const createdOrder = {
      id: nextOrderId,
      order_code: orderCode,
      user_id: this.state.currentUser.id,
      student_name: studentName,
      matric_no: matricNo,
      student_phone: studentPhone,
      campus_hub_id: hub.id,
      university: hub.university,
      hub_name: hub.hub_name,
      pickup_slot: hub.pickup_window,
      payment_method: paymentMethod,
      split_count: this.state.splitCount,
      subtotal,
      delivery_fee: deliveryFee,
      total,
      notes,
      status: 'Confirmed',
      items: preparedItems.map(pi => ({ ...pi, order_id: nextOrderId }))
    };

    this.state.orders.unshift(createdOrder);
    this.state.cart = [];
    this.hydrateJoinedProducts();
    this.persistState();
    this.renderAll();
    this.renderCartDrawer(createdOrder);
    this.toast(`Order ${orderCode} confirmed!`);
  },

  copyWhatsAppSplit(orderCode) {
    const order = this.state.orders.find(o => o.order_code === orderCode);
    if (!order) return;
    const per = (order.total / Math.max(1, order.split_count)).toFixed(2);
    const itemsText = order.items.map(i => `• ${i.quantity}x ${i.product_name} (${this.rm(i.line_total)})`).join('\n');
    const text = `🌿 *Kaino Beli Tamu* (${order.order_code})\nPickup: ${order.university} — ${order.hub_name}\nWindow: ${order.pickup_slot}\n\n${itemsText}\n\nTotal: RM ${order.total.toFixed(2)}\nSplit (${order.split_count} pax): *RM ${per} / person*`;
    navigator.clipboard?.writeText(text)
      .then(() => this.toast('Copied WhatsApp split summary!'))
      .catch(() => this.toast('Summary ready to share from Order Tracker'));
  },

  openHubModal() {
    const list = document.getElementById('hubModalList');
    list.innerHTML = this.state.hubs.map(h => `
      <button type="button" class="hub-option ${h.id === this.state.selectedHubId ? 'selected' : ''}"
        onclick="app.selectHub(${h.id}); app.closeModals();">
        <div>
          <div style="font-weight:800;color:var(--forest);">${this.esc(h.university)}</div>
          <div style="font-weight:600;font-size:0.9rem;">${this.esc(h.hub_name)}</div>
          <div class="muted-small">🕒 ${this.esc(h.pickup_window)}</div>
        </div>
        <div class="pill-soft">${h.delivery_fee === 0 ? 'FREE Drop-off' : this.rm(h.delivery_fee) + ' (< RM15)'}</div>
      </button>
    `).join('');
    document.getElementById('hubModal').classList.remove('hidden');
  },

  selectHub(hubId) {
    this.state.selectedHubId = Number(hubId);
    this.saveLocal();
    this.renderHubBadge();
    this.renderCartBadge();
    this.renderCartDrawer();
  },

  renderFarmers() {
    const grid = document.getElementById('farmersGrid');
    if (!grid) return;
    if (this.state.currentUser?.role === 'farmer') {
      grid.innerHTML = '';
      return;
    }

    grid.innerHTML = this.state.farmers.map(f => {
      const count = this.state.products.filter(p => p.farmer_id === f.id && p.active).length;
      const initials = f.farm_name.split(' ').slice(0, 2).map(w => w[0]).join('').toUpperCase();
      return `
        <article class="farmer-card">
          <div class="farmer-head">
            <div class="farmer-avatar-lg" style="background:${this.esc(f.avatar_color)}">${this.esc(initials)}</div>
            <div>
              <h3 style="margin:0;font-size:1.05rem;color:var(--forest);">${this.esc(f.farm_name)}</h3>
              <div class="muted-small">${this.esc(f.name)}</div>
            </div>
          </div>
          <div class="farmer-meta">
            <span class="pill-soft">📍 ${this.esc(f.district)}</span>
            <span class="pill-soft">🌿 ${this.esc(f.farming_method)}</span>
            <span class="pill-soft">★ ${Number(f.rating).toFixed(1)}</span>
          </div>
          <p style="margin:0;font-size:0.88rem;color:var(--muted);flex:1;">${this.esc(f.bio)}</p>
          <div style="display:flex;justify-content:space-between;align-items:center;padding-top:10px;border-top:1px dashed var(--border);">
            <span class="muted-small">${count} active harvest${count === 1 ? '' : 's'}</span>
            <button type="button" class="btn btn-forest btn-sm" onclick="app.filterByFarmer(${f.id})">
              Shop Their Harvest →
            </button>
          </div>
        </article>
      `;
    }).join('');
  },

  openFarmerModal(farmerId) {
    const f = this.state.farmers.find(fr => fr.id === farmerId);
    if (!f) return;
    const prods = this.state.products.filter(p => p.farmer_id === f.id && p.active);
    const initials = f.farm_name.split(' ').slice(0, 2).map(w => w[0]).join('').toUpperCase();

    document.getElementById('farmerModalContent').innerHTML = `
      <div class="modal-head">
        <div class="farmer-head">
          <div class="farmer-avatar-lg" style="background:${this.esc(f.avatar_color)}">${this.esc(initials)}</div>
          <div>
            <h3 style="margin:0;">${this.esc(f.farm_name)}</h3>
            <div class="muted-small">${this.esc(f.name)} • ${this.esc(f.district)}</div>
          </div>
        </div>
        <button type="button" class="icon-close" onclick="app.closeModals()">✕</button>
      </div>
      <div class="farmer-meta" style="margin-bottom:12px;">
        <span class="pill-soft">🌿 ${this.esc(f.farming_method)}</span>
        <span class="pill-soft">📞 ${this.esc(f.phone)}</span>
        <span class="pill-soft">★ ${Number(f.rating).toFixed(1)} Verified Grower</span>
      </div>
      <p style="margin:0 0 14px;font-size:0.92rem;">${this.esc(f.bio)}</p>
      <div style="font-weight:800;margin-bottom:8px;color:var(--forest);">Available Harvests (${prods.length})</div>
      <div style="display:grid;gap:8px;margin-bottom:14px;">
        ${prods.map(p => `
          <div class="portal-item-row">
            <div style="display:flex;align-items:center;gap:10px;">
              ${p.image_url ? `<img src="${this.esc(p.image_url)}" alt="${this.esc(p.name)}" class="listing-thumb" />` : ''}
              <div>
                <strong>${this.esc(p.name)}</strong>
                <div class="muted-small">${this.rm(p.price)} / ${this.esc(p.unit)} • ${p.stock} left</div>
              </div>
            </div>
            <button type="button" class="btn btn-forest btn-sm" ${p.stock === 0 ? 'disabled' : ''} onclick="app.changeQty(${p.id}, 1)">+ Add to Cart</button>
          </div>
        `).join('')}
      </div>
      <button type="button" class="btn btn-outline btn-block" onclick="app.filterByFarmer(${f.id})">Filter Marketplace by ${this.esc(f.farm_name)}</button>
    `;
    document.getElementById('farmerModal').classList.remove('hidden');
  },

  lookupOrder() {
    this.state.orderLookupCode = document.getElementById('orderLookupInput').value.trim().toUpperCase();
    this.renderOrders();
  },

  resetOrderLookup() {
    document.getElementById('orderLookupInput').value = '';
    this.state.orderLookupCode = '';
    this.renderOrders();
  },

  statusBadgeClass(status) {
    if (status === 'Confirmed') return 'status-Confirmed';
    if (status === 'Harvested at Farm') return 'status-Harvested';
    if (status === 'At Campus Tamu Hub') return 'status-Hub';
    if (status === 'Picked Up') return 'status-Picked';
    return 'status-Cancelled';
  },

  renderOrders() {
    const list = document.getElementById('ordersList');
    if (!list) return;
    if (!this.state.currentUser || this.state.currentUser.role !== 'student') {
      list.innerHTML = `
        <div class="empty-state">
          <h3>Sign in to view your Campus Orders</h3>
          <p>Log in or sign up as a Student / Staff (Buyer) to track your fresh vegetable orders.</p>
          <div style="display:flex;gap:10px;justify-content:center;flex-wrap:wrap;">
            <button type="button" class="btn btn-forest" onclick="app.openAuthModal('student', 'login')">
              Log In / Sign Up
            </button>
            <button type="button" class="btn btn-outline" onclick="app.continueAsDemo('student')">
              Continue as Student
            </button>
          </div>
        </div>
      `;
      return;
    }

    const codeFilter = this.state.orderLookupCode;
    const filtered = codeFilter
      ? this.state.orders.filter(o => o.order_code.toUpperCase() === codeFilter)
      : this.state.orders.filter(o => o.user_id === this.state.currentUser.id);

    if (!filtered.length) {
      list.innerHTML = `<div class="empty-state"><h3>No matching orders found</h3><p>Check your order code (e.g. KBT-2026-1001) or place a fresh order in the Tamu Market.</p></div>`;
      return;
    }

    const steps = ['Confirmed', 'Harvested at Farm', 'At Campus Tamu Hub', 'Picked Up'];

    list.innerHTML = filtered.map(o => {
      const idx = steps.indexOf(o.status);
      const perPerson = o.total / Math.max(1, o.split_count);

      return `
        <article class="order-card">
          <div class="order-card-top">
            <div>
              <div class="order-code">${this.esc(o.order_code)}</div>
              <div class="muted-small">
                <strong>${this.esc(o.student_name)}</strong> ${o.matric_no ? `(${this.esc(o.matric_no)})` : ''} • ${this.esc(o.university)} — ${this.esc(o.hub_name)}
              </div>
              <div class="muted-small">🕒 Pickup: ${this.esc(o.pickup_slot)} • 💳 ${this.esc(o.payment_method)}</div>
            </div>
            <div style="text-align:right;">
              <span class="status-pill ${this.statusBadgeClass(o.status)}">${this.esc(o.status)}</span>
              <div style="font-weight:800;font-size:1.08rem;color:var(--forest);margin-top:6px;">${this.rm(o.total)}</div>
              ${o.split_count > 1 ? `<div class="muted-small">Split ${o.split_count}x: ${this.rm(perPerson)}/pax</div>` : ''}
            </div>
          </div>

          ${o.status !== 'Cancelled' ? `
            <div class="stepper">
              ${steps.map((st, sIdx) => {
                const cls = sIdx < idx ? 'done' : (sIdx === idx ? 'current' : '');
                return `<div class="step-item ${cls}">${sIdx + 1}. ${this.esc(st)}</div>`;
              }).join('')}
            </div>
          ` : ''}

          <div style="display:flex;flex-wrap:wrap;justify-content:space-between;gap:10px;align-items:center;">
            <div class="muted-small">
              ${o.items.map(it => `${it.quantity}× ${this.esc(it.product_name)} (${this.esc(it.farm_name)})`).join(' • ')}
              ${o.notes ? ` — <em>Note: "${this.esc(o.notes)}"</em>` : ''}
            </div>
            <button type="button" class="btn btn-outline btn-sm" onclick='app.copyWhatsAppSplit(${JSON.stringify(o.order_code)})'>
              Copy Roommate Split
            </button>
          </div>
        </article>
      `;
    }).join('');
  },

  /* ================= FARMER PORTAL (STOCKS, ORDER TRACKING, ADD/EDIT/DELETE) ================= */
  setPortalOrderFilter(status) {
    this.state.portalOrderFilter = status;
    this.renderFarmerPortal();
  },

  requestFarmSwitch(targetFarmerId) {
    const targetId = Number(targetFarmerId);
    const u = this.state.currentUser;
    const selectEl = document.getElementById('portalFarmSelect');
    if (selectEl && u?.farmer_id) {
      // Keep selector on current farm until linked email login succeeds
      selectEl.value = String(u.farmer_id);
    }
    if (!targetId || targetId === u?.farmer_id) return;
    this.openAuthModal('farmer', 'login', targetId);
  },

  renderFarmerPortal() {
    const workspace = document.getElementById('farmerPortalWorkspace');
    const u = this.state.currentUser;
    if (!workspace || !u || u.role !== 'farmer' || !u.farmer_id) {
      return;
    }

    this.state.portalFarmerId = u.farmer_id;
    const fid = this.state.portalFarmerId;
    const accountBar = document.getElementById('portalAccountBar');
    if (accountBar) {
      accountBar.innerHTML = `
        <label for="portalFarmSelect" style="font-size:0.82rem;font-weight:700;">Farm:</label>
        <select id="portalFarmSelect" onchange="app.requestFarmSwitch(this.value)">
          ${this.state.farmers.map(f =>
            `<option value="${f.id}" ${f.id === fid ? 'selected' : ''}>${this.esc(f.farm_name)} (${this.esc(f.district)})</option>`
          ).join('')}
        </select>
        <button type="button" class="btn btn-outline btn-sm" onclick="app.logout()">Log Out</button>
      `;
    }

    const myProducts = this.state.products.filter(p => p.farmer_id === fid);
    const myOrders = this.state.orders.filter(o => o.items.some(it => it.farmer_id === fid));
    const filteredOrders = this.state.portalOrderFilter === 'all'
      ? myOrders
      : myOrders.filter(o => o.status === this.state.portalOrderFilter);

    let revenue = 0;
    let pendingOrders = 0;
    for (const o of myOrders) {
      if (o.status !== 'Cancelled') {
        for (const it of o.items) {
          if (it.farmer_id === fid) revenue += it.line_total;
        }
      }
      if (o.status === 'Confirmed' || o.status === 'Harvested at Farm') pendingOrders++;
    }
    const lowStock = myProducts.filter(p => p.active && p.stock <= 6).length;

    document.getElementById('portalStats').innerHTML = `
      <div class="portal-stat-box"><div class="num">${myProducts.filter(p => p.active).length}</div><div class="lbl">Active Listings</div></div>
      <div class="portal-stat-box"><div class="num">${pendingOrders}</div><div class="lbl">Orders to Process</div></div>
      <div class="portal-stat-box"><div class="num">${this.rm(revenue)}</div><div class="lbl">Farm Revenue</div></div>
      <div class="portal-stat-box"><div class="num">${lowStock}</div><div class="lbl">Low Stock Alerts (≤6)</div></div>
    `;

    document.getElementById('portalListingCount').textContent = `${myProducts.length} item${myProducts.length === 1 ? '' : 's'}`;
    document.getElementById('portalListings').innerHTML = myProducts.length ? myProducts.map(p => `
      <div class="portal-item-row-col">
        <div style="display:flex;justify-content:space-between;align-items:flex-start;gap:10px;">
          <div style="display:flex;align-items:center;gap:10px;">
            ${p.image_url ? `<img src="${this.esc(p.image_url)}" alt="${this.esc(p.name)}" class="listing-thumb" />` : ''}
            <div>
              <strong>${this.esc(p.name)}</strong>
              ${p.active ? '<span class="pill-soft" style="margin-left:6px;background:var(--leaf-light);">Active</span>' : '<span class="pill-soft" style="margin-left:6px;">Paused</span>'}
              <div class="muted-small">${this.rm(p.price)} / ${this.esc(p.unit)} • Category: ${this.esc(p.category)}</div>
            </div>
          </div>
          <div class="portal-item-actions">
            <button type="button" class="btn btn-outline btn-sm" onclick="app.editProduct(${p.id})">Edit</button>
            <button type="button" class="btn btn-outline btn-sm" onclick="app.toggleProductActive(${p.id})">${p.active ? 'Pause' : 'Activate'}</button>
            <button type="button" class="btn btn-sm btn-danger-outline" onclick="app.deleteProduct(${p.id})">Delete</button>
          </div>
        </div>

        <div class="stock-inline-group">
          <span class="muted-small">Stock:</span>
          <button type="button" class="btn btn-outline btn-sm" onclick="app.adjustStock(${p.id}, -1)">−1</button>
          <input type="number" min="0" class="stock-input" id="stockInput-${p.id}" value="${p.stock}" aria-label="Stock quantity for ${this.esc(p.name)}" />
          <button type="button" class="btn btn-outline btn-sm" onclick="app.adjustStock(${p.id}, 1)">+1</button>
          <button type="button" class="btn btn-outline btn-sm" onclick="app.adjustStock(${p.id}, 10)">+10</button>
          <button type="button" class="btn btn-forest btn-sm" onclick="app.setExactStock(${p.id})">Save Stock</button>
        </div>
      </div>
    `).join('') : '<div class="muted-small">No listings yet. Use the form on the left to add your first harvest!</div>';

    document.getElementById('portalOrderCount').textContent = `Showing ${filteredOrders.length} of ${myOrders.length} order${myOrders.length === 1 ? '' : 's'}`;
    document.getElementById('portalOrders').innerHTML = filteredOrders.length ? filteredOrders.map(o => {
      const myItems = o.items.filter(it => it.farmer_id === fid);
      const nextMap = {
        'Confirmed': 'Harvested at Farm',
        'Harvested at Farm': 'At Campus Tamu Hub',
        'At Campus Tamu Hub': 'Picked Up'
      };
      const nextStatus = nextMap[o.status];

      return `
        <div class="portal-item-row-col">
          <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;">
            <div>
              <strong>${this.esc(o.order_code)}</strong> — ${this.esc(o.student_name)} (${this.esc(o.student_phone)})
              <div class="muted-small">${this.esc(o.university)} • ${this.esc(o.hub_name)} (${this.esc(o.pickup_slot)})</div>
            </div>
            <span class="status-pill ${this.statusBadgeClass(o.status)}">${this.esc(o.status)}</span>
          </div>
          <div class="muted-small">
            ${myItems.map(it => `${it.quantity}× ${this.esc(it.product_name)} (${this.rm(it.line_total)})`).join(' • ')}
            ${o.notes ? ` — <em>"${this.esc(o.notes)}"</em>` : ''}
          </div>
          <div style="display:flex;gap:8px;flex-wrap:wrap;">
            ${nextStatus ? `
              <button type="button" class="btn btn-forest btn-sm" onclick="app.updateOrderStatus(${o.id}, '${nextStatus}')">
                Mark → ${nextStatus}
              </button>
            ` : ''}
            ${o.status !== 'Cancelled' && o.status !== 'Picked Up' ? `
              <button type="button" class="btn btn-sm btn-danger-outline" onclick="app.updateOrderStatus(${o.id}, 'Cancelled')">
                Cancel &amp; Restore Stock
              </button>
            ` : ''}
          </div>
        </div>
      `;
    }).join('') : '<div class="muted-small">No orders match this status filter.</div>';
  },

  renderSampleImageChips() {
    const row = document.getElementById('sampleImageChips');
    if (!row) return;
    row.innerHTML = `<span class="muted-small">Sample pics:</span>` + SAMPLE_IMAGES.map((img, idx) => `
      <button type="button" class="btn btn-outline btn-sm" onclick="app.pickSampleImage(${idx})">${this.esc(img.label)}</button>
    `).join('');
  },

  pickSampleImage(idx) {
    const chosen = SAMPLE_IMAGES[idx];
    if (!chosen) return;
    const fileInput = document.getElementById('prodImageFile');
    if (fileInput) fileInput.value = '';
    document.getElementById('prodImageUrl').value = chosen.url;
    this.setImagePreview(chosen.url);
  },

  setImagePreview(src) {
    const wrap = document.getElementById('prodImagePreviewWrap');
    const img = document.getElementById('prodImagePreview');
    const clearBtn = document.getElementById('clearProdImageBtn');
    if (src) {
      img.src = src;
      wrap.classList.remove('hidden');
      clearBtn.classList.remove('hidden');
    } else {
      img.src = '';
      wrap.classList.add('hidden');
      clearBtn.classList.add('hidden');
    }
  },

  previewProductFile(e) {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = ev => {
      const dataUrl = String(ev.target?.result || '');
      document.getElementById('prodImageUrl').value = dataUrl;
      this.setImagePreview(dataUrl);
    };
    reader.readAsDataURL(file);
  },

  previewProductUrl(val) {
    const fileInput = document.getElementById('prodImageFile');
    if (fileInput && fileInput.files?.length) {
      fileInput.value = '';
    }
    this.setImagePreview(val.trim());
  },

  clearProductImage() {
    const fileInput = document.getElementById('prodImageFile');
    const urlInput = document.getElementById('prodImageUrl');
    if (fileInput) fileInput.value = '';
    if (urlInput) urlInput.value = '';
    this.setImagePreview('');
  },

  editProduct(productId) {
    const p = this.state.products.find(pr => pr.id === productId);
    if (!p) return;
    document.getElementById('prodId').value = String(p.id);
    document.getElementById('prodName').value = p.name;
    document.getElementById('prodLocalName').value = p.local_name;
    document.getElementById('prodCategory').value = p.category;
    document.getElementById('prodPrice').value = String(p.price);
    document.getElementById('prodMarketPrice').value = String(p.market_price);
    document.getElementById('prodUnit').value = p.unit;
    document.getElementById('prodStock').value = String(p.stock);
    document.getElementById('prodIcon').value = p.icon_key;
    document.getElementById('prodHarvestNote').value = p.harvest_note;
    document.getElementById('prodDesc').value = p.description;
    document.getElementById('prodOrganic').checked = Boolean(p.is_organic);
    document.getElementById('prodActive').checked = Boolean(p.active);
    document.getElementById('prodImageFile').value = '';
    document.getElementById('prodImageUrl').value = p.image_url || '';
    this.setImagePreview(p.image_url || '');

    document.getElementById('productFormTitle').textContent = 'Edit Harvest Listing';
    document.getElementById('saveProdBtn').textContent = 'Update Harvest Listing';
    document.getElementById('cancelEditBtn').classList.remove('hidden');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  },

  resetProductForm() {
    document.getElementById('productForm').reset();
    document.getElementById('prodId').value = '';
    document.getElementById('prodHarvestNote').value = 'Harvested fresh this morning';
    document.getElementById('prodActive').checked = true;
    this.clearProductImage();
    document.getElementById('productFormTitle').textContent = 'Add New Harvest Listing';
    document.getElementById('saveProdBtn').textContent = 'Publish to Tamu Market';
    document.getElementById('cancelEditBtn').classList.add('hidden');
  },

  handleSaveProduct(e) {
    e.preventDefault();
    const u = this.state.currentUser;
    if (!u || u.role !== 'farmer' || !u.farmer_id) {
      this.toast('Please choose "Continue as Farmer" to publish or edit harvests.', true);
      return;
    }

    const id = Number(document.getElementById('prodId').value) || 0;
    const farmerId = u.farmer_id;
    const name = document.getElementById('prodName').value.trim();
    const localName = document.getElementById('prodLocalName').value.trim();
    const category = document.getElementById('prodCategory').value;
    const price = Math.round(Number(document.getElementById('prodPrice').value) * 100) / 100;
    let marketPrice = Math.round((Number(document.getElementById('prodMarketPrice').value) || 0) * 100) / 100;
    const unit = document.getElementById('prodUnit').value.trim() || '300g bunch';
    const stock = Math.max(0, Math.floor(Number(document.getElementById('prodStock').value) || 0));
    const iconKey = document.getElementById('prodIcon').value;
    const imageUrl = document.getElementById('prodImageUrl').value.trim();
    const harvestNote = document.getElementById('prodHarvestNote').value.trim() || 'Harvested fresh this morning';
    const description = document.getElementById('prodDesc').value.trim();
    const isOrganic = document.getElementById('prodOrganic').checked ? 1 : 0;
    const isBundle = category === 'Student Saver Bundles' ? 1 : 0;
    const active = document.getElementById('prodActive').checked ? 1 : 0;

    if (!name || price <= 0) {
      this.toast('Vegetable name and valid price (RM) are required.', true);
      return;
    }
    if (marketPrice < price) {
      marketPrice = Math.round(price * 1.35 * 100) / 100;
    }

    let msg = '';
    if (id > 0) {
      const idx = this.state.rawProducts.findIndex(p => p.id === id && p.farmer_id === farmerId && !p.deleted);
      if (idx === -1) {
        this.toast('Listing not found or belongs to another farm.', true);
        return;
      }
      this.state.rawProducts[idx] = {
        ...this.state.rawProducts[idx],
        name, local_name: localName, category, price, market_price: marketPrice,
        unit, stock, harvest_note: harvestNote, is_organic: isOrganic, is_bundle: isBundle,
        icon_key: iconKey, image_url: imageUrl, description, active
      };
      msg = 'Harvest listing updated.';
    } else {
      const maxProdId = this.state.rawProducts.reduce((mx, p) => Math.max(mx, p.id || 0), 0);
      this.state.rawProducts.push({
        id: maxProdId + 1,
        farmer_id: farmerId,
        name,
        local_name: localName,
        category,
        price,
        market_price: marketPrice,
        unit,
        stock,
        harvest_note: harvestNote,
        is_organic: isOrganic,
        is_bundle: isBundle,
        icon_key: iconKey,
        image_url: imageUrl,
        description,
        active,
        deleted: 0
      });
      msg = 'New harvest posted to Kaino Beli Tamu!';
    }

    this.hydrateJoinedProducts();
    this.persistState();
    this.resetProductForm();
    this.renderAll();
    this.toast(msg);
  },

  saveProductPatch(product, patch, toastMsg) {
    const u = this.state.currentUser;
    if (!u || u.role !== 'farmer') return;
    const idx = this.state.rawProducts.findIndex(p => p.id === product.id && p.farmer_id === u.farmer_id && !p.deleted);
    if (idx === -1) {
      this.toast('Listing not found.', true);
      return;
    }
    this.state.rawProducts[idx] = { ...this.state.rawProducts[idx], ...patch };
    this.hydrateJoinedProducts();
    this.persistState();
    this.renderAll();
    this.toast(toastMsg);
  },

  adjustStock(productId, delta) {
    const p = this.state.products.find(pr => pr.id === productId);
    if (!p) return;
    const nextStock = Math.max(0, p.stock + delta);
    this.saveProductPatch(p, { stock: nextStock }, `Updated ${p.name} stock to ${nextStock}`);
  },

  setExactStock(productId) {
    const p = this.state.products.find(pr => pr.id === productId);
    const input = document.getElementById('stockInput-' + productId);
    if (!p || !input) return;
    const nextStock = Math.max(0, Math.floor(Number(input.value) || 0));
    this.saveProductPatch(p, { stock: nextStock }, `Saved ${p.name} stock: ${nextStock}`);
  },

  toggleProductActive(productId) {
    const p = this.state.products.find(pr => pr.id === productId);
    if (!p) return;
    const nextActive = p.active ? 0 : 1;
    this.saveProductPatch(p, { active: nextActive }, `${p.name} is now ${nextActive ? 'Active' : 'Paused'}`);
  },

  deleteProduct(productId) {
    const u = this.state.currentUser;
    if (!u || u.role !== 'farmer') return;
    const p = this.state.rawProducts.find(pr => pr.id === productId && pr.farmer_id === u.farmer_id && !pr.deleted);
    if (!p) return;
    if (!window.confirm(`Delete "${p.name}" from your listings?`)) return;

    const hasOrderRef = this.state.orders.some(o => o.items.some(it => it.product_id === productId));
    if (hasOrderRef) {
      p.deleted = 1;
      p.active = 0;
    } else {
      this.state.rawProducts = this.state.rawProducts.filter(pr => pr.id !== productId);
    }

    if (Number(document.getElementById('prodId').value) === productId) {
      this.resetProductForm();
    }
    this.hydrateJoinedProducts();
    this.persistState();
    this.renderAll();
    this.toast('Harvest listing deleted.');
  },

  updateOrderStatus(orderId, newStatus) {
    const u = this.state.currentUser;
    if (!u || u.role !== 'farmer') return;
    const order = this.state.orders.find(o => o.id === orderId);
    if (!order) return;

    if (newStatus === 'Cancelled' && order.status !== 'Cancelled') {
      for (const it of order.items) {
        const prod = this.state.rawProducts.find(p => p.id === it.product_id);
        if (prod) prod.stock += it.quantity;
      }
    }

    order.status = newStatus;
    this.hydrateJoinedProducts();
    this.persistState();
    this.renderAll();
    this.toast(`Order status updated to ${newStatus}`);
  },

  closeModals() {
    this.state.pendingTargetFarmerId = null;
    document.querySelectorAll('.modal-backdrop').forEach(m => m.classList.add('hidden'));
  }
};

document.addEventListener('DOMContentLoaded', () => app.init());
