import { Prisma, PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

type ProductSeed = {
  category: "electronics" | "fashion";
  name: string;
  slug: string;
  price: number;
  shortDescription: string;
  description: string;
  attributes: Prisma.InputJsonObject;
};

type CategorySlug =
  | "audio"
  | "mobile-accessories"
  | "computer-office"
  | "networking-smart-home"
  | "displays-storage"
  | "home-power"
  | "mens-unisex-clothing"
  | "womens-clothing"
  | "activewear"
  | "footwear"
  | "bags-accessories";

type SubcategorySeed = {
  slug: CategorySlug;
  name: string;
  parentSlug: "electronics" | "fashion";
  description: string;
};

type AttributeSeed = {
  name: string;
  slug: string;
  fieldType: "text" | "select";
  categorySlugs: CategorySlug[];
  options?: string[];
};

const subcategories: SubcategorySeed[] = [
  { slug: "audio", name: "Audio & Headphones", parentSlug: "electronics", description: "Headphones, speakers and audio accessories." },
  { slug: "mobile-accessories", name: "Mobile & Tablet Accessories", parentSlug: "electronics", description: "Charging, mobile accessories and portable devices." },
  { slug: "computer-office", name: "Computer & Office Accessories", parentSlug: "electronics", description: "Computer accessories and work-from-home essentials." },
  { slug: "networking-smart-home", name: "Networking & Smart Home", parentSlug: "electronics", description: "Home networking equipment and connected devices." },
  { slug: "displays-storage", name: "Displays & Storage", parentSlug: "electronics", description: "Computer displays and portable digital storage." },
  { slug: "home-power", name: "Home Electronics & Power", parentSlug: "electronics", description: "Useful electronics and power accessories for home." },
  { slug: "mens-unisex-clothing", name: "Men's & Unisex Clothing", parentSlug: "fashion", description: "Everyday clothing and casual wardrobe essentials." },
  { slug: "womens-clothing", name: "Women's Clothing", parentSlug: "fashion", description: "Everyday clothing, dresses and layering pieces." },
  { slug: "activewear", name: "Activewear", parentSlug: "fashion", description: "Clothing for training, running and active days." },
  { slug: "footwear", name: "Footwear", parentSlug: "fashion", description: "Casual shoes and comfortable everyday footwear." },
  { slug: "bags-accessories", name: "Bags & Accessories", parentSlug: "fashion", description: "Bags and finishing touches for everyday outfits." },
];

const productCategoryAssignments: Array<[CategorySlug, string[]]> = [
  ["audio", ["wireless-bluetooth-earbuds", "over-ear-wireless-headphones", "portable-bluetooth-speaker", "usb-condenser-microphone", "wired-gaming-headset"]],
  ["mobile-accessories", ["20000mah-power-bank", "30w-usb-c-fast-charger", "braided-usb-c-cable-2m", "10-inch-android-tablet", "universal-smartphone-tripod", "smart-watch-fitness-tracking", "multi-device-charging-dock"]],
  ["computer-office", ["7-in-1-usb-c-hub", "wireless-optical-mouse", "mechanical-keyboard", "adjustable-aluminium-laptop-stand", "full-hd-usb-webcam", "high-speed-hdmi-cable-2m"]],
  ["networking-smart-home", ["dual-band-wifi-router", "wifi-smart-plug"]],
  ["displays-storage", ["24-inch-full-hd-monitor", "128gb-usb-flash-drive", "1tb-portable-external-ssd"]],
  ["home-power", ["led-desk-lamp-usb", "six-outlet-surge-protector"]],
  ["mens-unisex-clothing", ["classic-cotton-polo-shirt", "linen-blend-long-sleeve-shirt", "straight-leg-denim-jeans", "slim-fit-chino-trousers", "casual-cotton-shorts", "cotton-crewneck-sweatshirt", "zip-front-hoodie", "classic-denim-jacket"]],
  ["womens-clothing", ["womens-everyday-blouse", "floral-print-day-dress", "womens-maxi-dress", "soft-knit-cardigan"]],
  ["activewear", ["high-waist-sports-leggings", "lightweight-running-shorts", "quick-dry-athletic-t-shirt"]],
  ["footwear", ["everyday-lace-up-sneakers", "canvas-slip-on-shoes", "comfort-slide-sandals"]],
  ["bags-accessories", ["reversible-casual-belt", "water-resistant-day-backpack", "compact-crossbody-bag", "adjustable-cotton-baseball-cap", "lightweight-patterned-scarf", "cotton-crew-socks-3-pack", "compact-everyday-wallet"]],
];

const attributeSeeds: AttributeSeed[] = [
  { name: "Product type", slug: "type", fieldType: "text", categorySlugs: subcategories.map(category => category.slug) },
  { name: "Colour", slug: "colour", fieldType: "text", categorySlugs: subcategories.map(category => category.slug) },
  { name: "Material", slug: "material", fieldType: "text", categorySlugs: ["computer-office", "home-power", "mens-unisex-clothing", "womens-clothing", "activewear", "footwear", "bags-accessories"] },
  { name: "Size", slug: "size", fieldType: "text", categorySlugs: ["mens-unisex-clothing", "womens-clothing", "activewear", "footwear", "bags-accessories"] },
  { name: "Fit", slug: "fit", fieldType: "select", options: ["Regular", "Slim", "Relaxed", "High waist", "Adjustable"], categorySlugs: ["mens-unisex-clothing", "womens-clothing", "activewear", "footwear", "bags-accessories"] },
  { name: "Connectivity", slug: "connectivity", fieldType: "select", options: ["Bluetooth", "Wi-Fi", "USB", "USB-C", "HDMI", "Wired", "Wireless"], categorySlugs: ["audio", "mobile-accessories", "computer-office", "networking-smart-home", "displays-storage"] },
  { name: "Compatibility", slug: "compatibility", fieldType: "text", categorySlugs: ["audio", "mobile-accessories", "computer-office", "networking-smart-home", "displays-storage"] },
  { name: "Capacity", slug: "capacity", fieldType: "text", categorySlugs: ["mobile-accessories", "displays-storage", "bags-accessories"] },
  { name: "Connection", slug: "connection", fieldType: "text", categorySlugs: ["computer-office"] },
  { name: "Resolution", slug: "resolution", fieldType: "text", categorySlugs: ["computer-office", "displays-storage"] },
  { name: "Screen size", slug: "screen", fieldType: "text", categorySlugs: ["mobile-accessories", "computer-office", "displays-storage"] },
  { name: "Connector", slug: "connector", fieldType: "text", categorySlugs: ["mobile-accessories", "computer-office", "displays-storage"] },
  { name: "Power output", slug: "output", fieldType: "text", categorySlugs: ["mobile-accessories", "home-power"] },
  { name: "Cable length", slug: "length", fieldType: "text", categorySlugs: ["mobile-accessories", "computer-office"] },
  { name: "Closure", slug: "closure", fieldType: "select", options: ["Lace-up", "Slip-on", "Zip front", "Button front"], categorySlugs: ["mens-unisex-clothing", "womens-clothing", "footwear", "bags-accessories"] },
  { name: "Occasion", slug: "occasion", fieldType: "select", options: ["Casual", "Work", "Active", "Everyday"], categorySlugs: ["mens-unisex-clothing", "womens-clothing", "activewear", "footwear", "bags-accessories"] },
  { name: "Feature", slug: "feature", fieldType: "text", categorySlugs: ["audio", "mobile-accessories", "computer-office", "networking-smart-home", "displays-storage", "home-power", "bags-accessories"] },
  { name: "Design", slug: "design", fieldType: "text", categorySlugs: ["audio", "mens-unisex-clothing"] },
  { name: "Adjustable", slug: "adjustable", fieldType: "text", categorySlugs: ["computer-office", "home-power", "bags-accessories"] },
  { name: "Layout", slug: "layout", fieldType: "text", categorySlugs: ["computer-office"] },
  { name: "Lighting", slug: "lighting", fieldType: "text", categorySlugs: ["home-power"] },
  { name: "Microphone", slug: "microphone", fieldType: "text", categorySlugs: ["audio"] },
  { name: "Neckline", slug: "neckline", fieldType: "text", categorySlugs: ["mens-unisex-clothing", "womens-clothing", "activewear"] },
  { name: "Operating system", slug: "operatingSystem", fieldType: "text", categorySlugs: ["mobile-accessories"] },
  { name: "Number of outlets", slug: "outlets", fieldType: "text", categorySlugs: ["home-power"] },
  { name: "Pack size", slug: "packSize", fieldType: "text", categorySlugs: ["bags-accessories"] },
  { name: "Pattern", slug: "pattern", fieldType: "text", categorySlugs: ["womens-clothing", "bags-accessories"] },
  { name: "Placement", slug: "placement", fieldType: "text", categorySlugs: ["home-power"] },
  { name: "Number of ports", slug: "ports", fieldType: "text", categorySlugs: ["computer-office", "networking-smart-home"] },
  { name: "Sensor", slug: "sensor", fieldType: "text", categorySlugs: ["computer-office"] },
  { name: "Sleeve", slug: "sleeve", fieldType: "text", categorySlugs: ["mens-unisex-clothing", "womens-clothing", "activewear"] },
  { name: "Upper material", slug: "upper", fieldType: "text", categorySlugs: ["footwear"] },
  { name: "Use", slug: "use", fieldType: "text", categorySlugs: subcategories.map(category => category.slug) },
  { name: "Weight", slug: "weight", fieldType: "text", categorySlugs: ["bags-accessories"] },
  { name: "Wi-Fi bands", slug: "bands", fieldType: "text", categorySlugs: ["networking-smart-home"] },
];

const catalogue: ProductSeed[] = [
  {
    category: "electronics",
    name: "Wireless Bluetooth Earbuds",
    slug: "wireless-bluetooth-earbuds",
    price: 7990,
    shortDescription: "Compact wireless earbuds for everyday listening.",
    description: "Enjoy convenient wireless listening at home, at work or on the move. Upload product images and add final specifications before publishing.",
    attributes: { type: "Earbuds", connectivity: "Bluetooth", colour: "Black" },
  },
  {
    category: "electronics",
    name: "Over-Ear Wireless Headphones",
    slug: "over-ear-wireless-headphones",
    price: 12900,
    shortDescription: "Comfortable over-ear headphones with wireless connectivity.",
    description: "A comfortable over-ear design for music, video and calls. Upload product images and add final specifications before publishing.",
    attributes: { type: "Headphones", connectivity: "Bluetooth", design: "Over-ear" },
  },
  {
    category: "electronics",
    name: "Portable Bluetooth Speaker",
    slug: "portable-bluetooth-speaker",
    price: 8900,
    shortDescription: "Portable speaker for music around the home.",
    description: "Take your playlists around the home with this convenient portable Bluetooth speaker. Upload product images and add final specifications before publishing.",
    attributes: { type: "Speaker", connectivity: "Bluetooth", use: "Portable" },
  },
  {
    category: "electronics",
    name: "20,000mAh Power Bank",
    slug: "20000mah-power-bank",
    price: 9500,
    shortDescription: "High-capacity portable power for compatible devices.",
    description: "Keep compatible mobile devices charged while travelling or away from a wall outlet. Upload product images and confirm output specifications before publishing.",
    attributes: { type: "Power bank", capacity: "20000mAh", colour: "Black" },
  },
  {
    category: "electronics",
    name: "30W USB-C Fast Charger",
    slug: "30w-usb-c-fast-charger",
    price: 4200,
    shortDescription: "Compact USB-C wall charger for compatible devices.",
    description: "A compact wall charger for compatible USB-C phones, tablets and accessories. Upload product images and confirm device compatibility before publishing.",
    attributes: { type: "Wall charger", output: "30W", connector: "USB-C" },
  },
  {
    category: "electronics",
    name: "Braided USB-C Cable 2m",
    slug: "braided-usb-c-cable-2m",
    price: 1450,
    shortDescription: "Two-metre braided cable with USB-C connectors.",
    description: "A durable-feel braided cable for charging and data transfer on compatible USB-C devices. Upload product images and confirm specifications before publishing.",
    attributes: { type: "Cable", connector: "USB-C", length: "2m" },
  },
  {
    category: "electronics",
    name: "7-in-1 USB-C Hub",
    slug: "7-in-1-usb-c-hub",
    price: 8900,
    shortDescription: "Multi-port hub for compatible USB-C laptops.",
    description: "Expand connectivity on compatible laptops with a compact multi-port USB-C hub. Upload product images and confirm the exact port configuration before publishing.",
    attributes: { type: "USB hub", ports: "7", connector: "USB-C" },
  },
  {
    category: "electronics",
    name: "Wireless Optical Mouse",
    slug: "wireless-optical-mouse",
    price: 2750,
    shortDescription: "Wireless optical mouse for work and everyday browsing.",
    description: "A practical wireless mouse for everyday computing, study and office use. Upload product images and add final specifications before publishing.",
    attributes: { type: "Mouse", connectivity: "Wireless", sensor: "Optical" },
  },
  {
    category: "electronics",
    name: "Mechanical Keyboard",
    slug: "mechanical-keyboard",
    price: 11900,
    shortDescription: "Full-size keyboard for desk and gaming setups.",
    description: "A full-size mechanical keyboard for typing, work and gaming. Upload product images and confirm layout and switch specifications before publishing.",
    attributes: { type: "Keyboard", layout: "Full-size", connection: "Wired" },
  },
  {
    category: "electronics",
    name: "Adjustable Aluminium Laptop Stand",
    slug: "adjustable-aluminium-laptop-stand",
    price: 5600,
    shortDescription: "Adjustable stand to raise a laptop on your desk.",
    description: "Raise a compatible laptop to a comfortable viewing height with this adjustable desk stand. Upload product images and confirm supported device sizes before publishing.",
    attributes: { type: "Laptop stand", material: "Aluminium", adjustable: "Yes" },
  },
  {
    category: "electronics",
    name: "Full HD USB Webcam",
    slug: "full-hd-usb-webcam",
    price: 7200,
    shortDescription: "USB webcam for meetings, classes and video calls.",
    description: "Connect a webcam to a compatible computer for video calls, classes and meetings. Upload product images and confirm resolution and compatibility before publishing.",
    attributes: { type: "Webcam", resolution: "Full HD", connection: "USB" },
  },
  {
    category: "electronics",
    name: "Dual-Band Wi-Fi Router",
    slug: "dual-band-wifi-router",
    price: 13900,
    shortDescription: "Dual-band wireless router for home connectivity.",
    description: "A home networking router for connecting compatible wireless devices. Upload product images and confirm speed and provider compatibility before publishing.",
    attributes: { type: "Router", bands: "Dual-band", use: "Home networking" },
  },
  {
    category: "electronics",
    name: "Wi-Fi Smart Plug",
    slug: "wifi-smart-plug",
    price: 3900,
    shortDescription: "Connected plug for compatible home devices.",
    description: "Add connected control to compatible home devices. Upload product images and confirm voltage, plug type and app compatibility before publishing.",
    attributes: { type: "Smart plug", connectivity: "Wi-Fi", use: "Home" },
  },
  {
    category: "electronics",
    name: "LED Desk Lamp with USB Port",
    slug: "led-desk-lamp-usb",
    price: 6500,
    shortDescription: "LED desk lamp for a study or work space.",
    description: "A practical LED desk lamp for reading, studying and focused work. Upload product images and confirm brightness and power specifications before publishing.",
    attributes: { type: "Desk lamp", lighting: "LED", feature: "USB port" },
  },
  {
    category: "electronics",
    name: "24-Inch Full HD Monitor",
    slug: "24-inch-full-hd-monitor",
    price: 48900,
    shortDescription: "Full HD monitor for work, study and entertainment.",
    description: "A Full HD display for a desktop computer, home office or study setup. Upload product images and confirm refresh rate and ports before publishing.",
    attributes: { type: "Monitor", size: "24 inch", resolution: "Full HD" },
  },
  {
    category: "electronics",
    name: "128GB USB Flash Drive",
    slug: "128gb-usb-flash-drive",
    price: 3200,
    shortDescription: "Portable 128GB storage for compatible devices.",
    description: "Carry files between compatible computers with this compact USB flash drive. Upload product images and confirm connector and read/write details before publishing.",
    attributes: { type: "Flash drive", capacity: "128GB", connection: "USB" },
  },
  {
    category: "electronics",
    name: "1TB Portable External SSD",
    slug: "1tb-portable-external-ssd",
    price: 32900,
    shortDescription: "Portable solid-state storage for compatible devices.",
    description: "Add portable storage for files and backups on compatible devices. Upload product images and confirm interface and transfer speeds before publishing.",
    attributes: { type: "External SSD", capacity: "1TB", use: "Portable storage" },
  },
  {
    category: "electronics",
    name: "10-Inch Android Tablet",
    slug: "10-inch-android-tablet",
    price: 54900,
    shortDescription: "Large-screen tablet for browsing, reading and video.",
    description: "A versatile tablet for browsing, reading and entertainment. Upload product images and confirm memory, storage and network configuration before publishing.",
    attributes: { type: "Tablet", screen: "10 inch", operatingSystem: "Android" },
  },
  {
    category: "electronics",
    name: "Universal Smartphone Tripod",
    slug: "universal-smartphone-tripod",
    price: 3900,
    shortDescription: "Adjustable tripod for compatible smartphones.",
    description: "Stabilize a compatible smartphone for photos, video calls and recording. Upload product images and confirm size and included accessories before publishing.",
    attributes: { type: "Phone tripod", compatibility: "Smartphones", adjustable: "Yes" },
  },
  {
    category: "electronics",
    name: "USB Condenser Microphone",
    slug: "usb-condenser-microphone",
    price: 9900,
    shortDescription: "USB microphone for calls, streaming and recording.",
    description: "Connect to a compatible computer for calls, streaming and voice recording. Upload product images and confirm included stand and compatibility before publishing.",
    attributes: { type: "Microphone", connection: "USB", use: "Recording and calls" },
  },
  {
    category: "electronics",
    name: "Wired Gaming Headset",
    slug: "wired-gaming-headset",
    price: 6900,
    shortDescription: "Over-ear gaming headset with an integrated microphone.",
    description: "A wired headset for gaming, calls and everyday listening on compatible devices. Upload product images and confirm connector compatibility before publishing.",
    attributes: { type: "Gaming headset", connection: "Wired", microphone: "Integrated" },
  },
  {
    category: "electronics",
    name: "Smart Watch with Fitness Tracking",
    slug: "smart-watch-fitness-tracking",
    price: 11900,
    shortDescription: "Smart watch with everyday activity tracking features.",
    description: "A wearable companion for everyday notifications and activity tracking. Upload product images and confirm phone compatibility and supported features before publishing.",
    attributes: { type: "Smart watch", feature: "Activity tracking", connectivity: "Bluetooth" },
  },
  {
    category: "electronics",
    name: "High-Speed HDMI Cable 2m",
    slug: "high-speed-hdmi-cable-2m",
    price: 1650,
    shortDescription: "Two-metre HDMI cable for compatible displays.",
    description: "Connect compatible computers, consoles and displays with a two-metre HDMI cable. Upload product images and confirm supported resolution before publishing.",
    attributes: { type: "HDMI cable", length: "2m", connector: "HDMI" },
  },
  {
    category: "electronics",
    name: "Six-Outlet Surge Protector",
    slug: "six-outlet-surge-protector",
    price: 4600,
    shortDescription: "Multi-outlet power strip for home or office use.",
    description: "Provide additional outlets for compatible electronics in a home or office. Upload product images and confirm plug type, rating and safety details before publishing.",
    attributes: { type: "Power strip", outlets: "6", feature: "Surge protection" },
  },
  {
    category: "electronics",
    name: "Multi-Device Charging Dock",
    slug: "multi-device-charging-dock",
    price: 7200,
    shortDescription: "Organize charging for compatible personal devices.",
    description: "Keep compatible personal devices organized together on a desk or bedside table. Upload product images and confirm included cables and device compatibility before publishing.",
    attributes: { type: "Charging dock", use: "Multi-device", placement: "Desk or bedside" },
  },
  {
    category: "fashion",
    name: "Classic Cotton Polo Shirt",
    slug: "classic-cotton-polo-shirt",
    price: 3490,
    shortDescription: "Everyday cotton polo shirt with a classic collar.",
    description: "A versatile cotton polo for casual and smart-casual outfits. Upload product images and confirm available colours and sizes before publishing.",
    attributes: { type: "Polo shirt", material: "Cotton", fit: "Regular" },
  },
  {
    category: "fashion",
    name: "Linen Blend Long-Sleeve Shirt",
    slug: "linen-blend-long-sleeve-shirt",
    price: 5290,
    shortDescription: "Lightweight long-sleeve shirt for everyday wear.",
    description: "A relaxed long-sleeve shirt suited to casual and smart-casual looks. Upload product images and confirm fabric blend and available sizes before publishing.",
    attributes: { type: "Shirt", material: "Linen blend", sleeve: "Long sleeve" },
  },
  {
    category: "fashion",
    name: "Women's Everyday Blouse",
    slug: "womens-everyday-blouse",
    price: 3890,
    shortDescription: "Easy-to-style blouse for work and casual outfits.",
    description: "A versatile blouse designed to pair with workwear or casual outfits. Upload product images and confirm colours, fabric and available sizes before publishing.",
    attributes: { type: "Blouse", fit: "Regular", sleeve: "Short sleeve" },
  },
  {
    category: "fashion",
    name: "Straight-Leg Denim Jeans",
    slug: "straight-leg-denim-jeans",
    price: 6490,
    shortDescription: "Classic straight-leg jeans for daily wear.",
    description: "A timeless straight-leg denim style for everyday outfits. Upload product images and confirm wash, waist sizes and fabric composition before publishing.",
    attributes: { type: "Jeans", material: "Denim", fit: "Straight leg" },
  },
  {
    category: "fashion",
    name: "Slim-Fit Chino Trousers",
    slug: "slim-fit-chino-trousers",
    price: 5790,
    shortDescription: "Smart-casual chino trousers with a slim fit.",
    description: "Versatile chinos that work for office-casual and weekend outfits. Upload product images and confirm available colours and waist sizes before publishing.",
    attributes: { type: "Trousers", material: "Cotton blend", fit: "Slim" },
  },
  {
    category: "fashion",
    name: "Casual Cotton Shorts",
    slug: "casual-cotton-shorts",
    price: 2990,
    shortDescription: "Comfortable shorts for casual everyday wear.",
    description: "Casual cotton shorts suited to warm-weather outfits and relaxed days. Upload product images and confirm colours and size range before publishing.",
    attributes: { type: "Shorts", material: "Cotton", fit: "Regular" },
  },
  {
    category: "fashion",
    name: "Floral Print Day Dress",
    slug: "floral-print-day-dress",
    price: 5990,
    shortDescription: "Floral-print dress for casual daywear.",
    description: "A floral-print dress for casual outings and everyday wear. Upload product images and confirm fabric, length and size range before publishing.",
    attributes: { type: "Dress", pattern: "Floral", occasion: "Casual" },
  },
  {
    category: "fashion",
    name: "Women's Maxi Dress",
    slug: "womens-maxi-dress",
    price: 7290,
    shortDescription: "Full-length dress for casual and occasion wear.",
    description: "A full-length dress that can be styled for daytime or special occasions. Upload product images and confirm fabric and available sizes before publishing.",
    attributes: { type: "Maxi dress", length: "Full length", fit: "Relaxed" },
  },
  {
    category: "fashion",
    name: "Cotton Crewneck Sweatshirt",
    slug: "cotton-crewneck-sweatshirt",
    price: 4890,
    shortDescription: "Soft crewneck sweatshirt for comfortable layering.",
    description: "A classic crewneck layer for cool evenings, travel and casual outfits. Upload product images and confirm fabric weight and available sizes before publishing.",
    attributes: { type: "Sweatshirt", material: "Cotton blend", neckline: "Crewneck" },
  },
  {
    category: "fashion",
    name: "Zip-Front Hoodie",
    slug: "zip-front-hoodie",
    price: 6290,
    shortDescription: "Everyday zip-front hoodie with a practical hood.",
    description: "A versatile zip-front layer for casual wear and travel. Upload product images and confirm colours, fabric and available sizes before publishing.",
    attributes: { type: "Hoodie", closure: "Zip front", fit: "Regular" },
  },
  {
    category: "fashion",
    name: "Classic Denim Jacket",
    slug: "classic-denim-jacket",
    price: 8990,
    shortDescription: "Timeless denim jacket for layering.",
    description: "A classic denim layer that pairs easily with everyday outfits. Upload product images and confirm wash, fabric and available sizes before publishing.",
    attributes: { type: "Jacket", material: "Denim", fit: "Regular" },
  },
  {
    category: "fashion",
    name: "High-Waist Sports Leggings",
    slug: "high-waist-sports-leggings",
    price: 3690,
    shortDescription: "Stretch leggings for training and active days.",
    description: "Comfortable stretch leggings for workouts, walking and active everyday wear. Upload product images and confirm fabric composition and size range before publishing.",
    attributes: { type: "Leggings", fit: "High waist", use: "Activewear" },
  },
  {
    category: "fashion",
    name: "Lightweight Running Shorts",
    slug: "lightweight-running-shorts",
    price: 2790,
    shortDescription: "Lightweight shorts for running and training.",
    description: "Lightweight active shorts suited to running, training and warm-weather exercise. Upload product images and confirm available sizes before publishing.",
    attributes: { type: "Sports shorts", use: "Running", fit: "Regular" },
  },
  {
    category: "fashion",
    name: "Quick-Dry Athletic T-Shirt",
    slug: "quick-dry-athletic-t-shirt",
    price: 2490,
    shortDescription: "Breathable-feel athletic shirt for training.",
    description: "A practical athletic top for workouts and active days. Upload product images and confirm fabric technology, colours and size range before publishing.",
    attributes: { type: "Sports shirt", sleeve: "Short sleeve", use: "Training" },
  },
  {
    category: "fashion",
    name: "Soft Knit Cardigan",
    slug: "soft-knit-cardigan",
    price: 5490,
    shortDescription: "Button-front cardigan for an extra layer.",
    description: "A soft knit layer for work, travel and relaxed everyday outfits. Upload product images and confirm fabric, colours and sizes before publishing.",
    attributes: { type: "Cardigan", material: "Knit", closure: "Button front" },
  },
  {
    category: "fashion",
    name: "Everyday Lace-Up Sneakers",
    slug: "everyday-lace-up-sneakers",
    price: 7990,
    shortDescription: "Lace-up sneakers for everyday outfits.",
    description: "Versatile lace-up footwear for commuting, casual outings and daily wear. Upload product images and confirm size range and material before publishing.",
    attributes: { type: "Sneakers", closure: "Lace-up", use: "Everyday" },
  },
  {
    category: "fashion",
    name: "Canvas Slip-On Shoes",
    slug: "canvas-slip-on-shoes",
    price: 4490,
    shortDescription: "Easy slip-on canvas shoes for casual wear.",
    description: "Convenient slip-on shoes for relaxed outfits and everyday errands. Upload product images and confirm colours and size range before publishing.",
    attributes: { type: "Slip-on shoes", upper: "Canvas", closure: "Slip-on" },
  },
  {
    category: "fashion",
    name: "Reversible Casual Belt",
    slug: "reversible-casual-belt",
    price: 2490,
    shortDescription: "Reversible belt for casual and smart-casual outfits.",
    description: "A versatile accessory to pair with jeans, chinos and other everyday outfits. Upload product images and confirm length and material before publishing.",
    attributes: { type: "Belt", feature: "Reversible", use: "Accessory" },
  },
  {
    category: "fashion",
    name: "Water-Resistant Day Backpack",
    slug: "water-resistant-day-backpack",
    price: 6990,
    shortDescription: "Everyday backpack for work, study and travel.",
    description: "A practical day bag for carrying everyday essentials to work, class or on short trips. Upload product images and confirm capacity and pocket details before publishing.",
    attributes: { type: "Backpack", feature: "Water-resistant", use: "Everyday" },
  },
  {
    category: "fashion",
    name: "Compact Crossbody Bag",
    slug: "compact-crossbody-bag",
    price: 4290,
    shortDescription: "Compact bag for everyday essentials.",
    description: "A compact crossbody style for carrying personal essentials while out and about. Upload product images and confirm dimensions and material before publishing.",
    attributes: { type: "Crossbody bag", size: "Compact", use: "Everyday" },
  },
  {
    category: "fashion",
    name: "Adjustable Cotton Baseball Cap",
    slug: "adjustable-cotton-baseball-cap",
    price: 1790,
    shortDescription: "Classic adjustable cap for casual outfits.",
    description: "A simple everyday cap with an adjustable fit. Upload product images and confirm available colours and material before publishing.",
    attributes: { type: "Baseball cap", material: "Cotton", fit: "Adjustable" },
  },
  {
    category: "fashion",
    name: "Lightweight Patterned Scarf",
    slug: "lightweight-patterned-scarf",
    price: 1590,
    shortDescription: "Lightweight scarf to complement everyday outfits.",
    description: "A versatile lightweight accessory for adding colour and detail to everyday outfits. Upload product images and confirm dimensions and material before publishing.",
    attributes: { type: "Scarf", pattern: "Patterned", weight: "Lightweight" },
  },
  {
    category: "fashion",
    name: "Cotton Crew Socks 3-Pack",
    slug: "cotton-crew-socks-3-pack",
    price: 1290,
    shortDescription: "Three pairs of everyday crew-length socks.",
    description: "A three-pair pack of everyday socks for work, school and casual wear. Upload product images and confirm available sizes and colours before publishing.",
    attributes: { type: "Socks", material: "Cotton blend", packSize: "3 pairs" },
  },
  {
    category: "fashion",
    name: "Compact Everyday Wallet",
    slug: "compact-everyday-wallet",
    price: 2890,
    shortDescription: "Compact wallet for cards and everyday essentials.",
    description: "A practical compact wallet for carrying cards and daily essentials. Upload product images and confirm dimensions and material before publishing.",
    attributes: { type: "Wallet", size: "Compact", use: "Everyday" },
  },
  {
    category: "fashion",
    name: "Comfort Slide Sandals",
    slug: "comfort-slide-sandals",
    price: 2490,
    shortDescription: "Easy-wear slide sandals for casual use.",
    description: "Convenient slide sandals for relaxed wear at home or on casual outings. Upload product images and confirm colours, material and size range before publishing.",
    attributes: { type: "Sandals", closure: "Slip-on", use: "Casual" },
  },
];

async function main() {
  const electronics = await prisma.category.upsert({
    where: { slug: "electronics" },
    update: {},
    create: { name: "Electronics", slug: "electronics", description: "Phones, computers and accessories" },
  });
  const fashion = await prisma.category.upsert({
    where: { slug: "fashion" },
    update: {},
    create: { name: "Fashion", slug: "fashion" },
  });
  const subcategoryRows = await Promise.all(subcategories.map((category, index) => prisma.category.upsert({
    where: { slug: category.slug },
    update: {},
    create: {
      name: category.name,
      slug: category.slug,
      parentId: category.parentSlug === "electronics" ? electronics.id : fashion.id,
      description: category.description,
      sortOrder: index + 1,
      isActive: true,
    },
  })));
  const categoryIds: Record<string, string> = { electronics: electronics.id, fashion: fashion.id };
  subcategoryRows.forEach(category => { categoryIds[category.slug] = category.id; });

  const brand = await prisma.attribute.upsert({
    where: { slug: "brand" },
    update: {},
    create: { name: "Brand", slug: "brand", fieldType: "text", scope: "GLOBAL", isFilterable: true },
  });
  const attributeRows = await Promise.all(attributeSeeds.map((attribute, index) => prisma.attribute.upsert({
    where: { slug: attribute.slug },
    update: {},
    create: {
      name: attribute.name,
      slug: attribute.slug,
      fieldType: attribute.fieldType,
      config: { options: attribute.options || [], placeholder: "" },
      scope: "CATEGORY",
      isFilterable: attribute.fieldType === "select",
      isVisible: true,
      sortOrder: index + 1,
    },
  })));
  await prisma.categoryAttribute.createMany({
    data: [
      { categoryId: electronics.id, attributeId: brand.id },
      { categoryId: fashion.id, attributeId: brand.id },
      ...subcategoryRows.map(category => ({ categoryId: category.id, attributeId: brand.id })),
      ...attributeSeeds.flatMap((attribute, index) => attribute.categorySlugs.map(categorySlug => ({
        categoryId: categoryIds[categorySlug],
        attributeId: attributeRows[index].id,
      }))),
    ],
    skipDuplicates: true,
  });

  await prisma.product.upsert({
    where: { sku: "DEMO-PHONE-001" },
    update: {},
    create: {
      name: "Demo Smartphone",
      slug: "demo-smartphone",
      sku: "DEMO-PHONE-001",
      categoryId: electronics.id,
      shortDescription: "A sample product to test your store.",
      description: "Replace this demo listing with your real catalogue.",
      basePrice: 89900,
      stockQuantity: 10,
      status: "PUBLISHED",
      attributes: { brand: "Example", storage: "128GB" },
    },
  });
  await prisma.product.upsert({
    where: { sku: "DEMO-TEE-001" },
    update: {},
    create: {
      name: "Classic Cotton T-shirt",
      slug: "classic-cotton-t-shirt",
      sku: "DEMO-TEE-001",
      categoryId: fashion.id,
      shortDescription: "A sample clothing product.",
      basePrice: 2190,
      stockQuantity: 25,
      status: "PUBLISHED",
      attributes: { size: "M", colour: "Black" },
    },
  });

  const categoryByProductSlug = new Map<string, CategorySlug>();
  for (const [categorySlug, productSlugs] of productCategoryAssignments) {
    for (const productSlug of productSlugs) {
      if (categoryByProductSlug.has(productSlug)) throw new Error(`Product "${productSlug}" has multiple subcategories.`);
      categoryByProductSlug.set(productSlug, categorySlug);
    }
  }
  for (const product of catalogue) {
    if (!categoryByProductSlug.has(product.slug)) throw new Error(`Product "${product.slug}" has no subcategory assignment.`);
    const subcategory = subcategories.find(category => category.slug === categoryByProductSlug.get(product.slug));
    if (!subcategory || subcategory.parentSlug !== product.category) throw new Error(`Product "${product.slug}" is assigned to the wrong category group.`);
  }
  const categoryForProduct = (slug: string) => {
    const categorySlug = categoryByProductSlug.get(slug);
    if (!categorySlug) throw new Error(`Product "${slug}" has no subcategory assignment.`);
    return categorySlug;
  };
  const seededProducts: Prisma.ProductCreateManyInput[] = catalogue.map((product, index) => ({
    name: product.name,
    slug: product.slug,
    sku: `NWL-SEED-${String(index + 1).padStart(3, "0")}`,
    categoryId: categoryIds[categoryForProduct(product.slug)],
    shortDescription: product.shortDescription,
    description: product.description,
    attributes: product.attributes,
    basePrice: product.price,
    stockQuantity: 0,
    status: "PUBLISHED",
    imageUrl: null,
  }));
  const result = await prisma.product.createMany({ data: seededProducts, skipDuplicates: true });

  for (let index = 0; index < catalogue.length; index++) {
    const product = catalogue[index];
    const subcategorySlug = categoryForProduct(product.slug);
    await prisma.product.updateMany({
      where: {
        sku: `NWL-SEED-${String(index + 1).padStart(3, "0")}`,
        categoryId: product.category === "electronics" ? electronics.id : fashion.id,
      },
      data: { categoryId: categoryIds[subcategorySlug] },
    });
  }

  console.log(`Seeded ${result.count} new catalog products and ensured ${subcategories.length} subcategories and ${attributeSeeds.length + 1} catalog attributes are available.`);
}

main()
  .catch(error => {
    console.error("Database seeding failed:", error);
    process.exitCode = 1;
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
