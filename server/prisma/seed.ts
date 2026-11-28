// Demo data: three cafés with menus, and one customer with wallet money.
// Dish photos (from Wikimedia Commons) are copied into the menu-images bucket, so the app serves its own files.
// Run with: npx ts-node prisma/seed.ts   (safe to re-run; it skips anything that already exists)
import "dotenv/config";
import bcrypt from "bcrypt";
import prisma from "../src/config/db";
import { uploadPublicFile } from "../src/config/storage";

async function hostPhoto(name: string, sourceUrl: string): Promise<string> {
  let res: Response | undefined;
  for (let attempt = 0; attempt < 5; attempt++) {
    // Wikimedia rate-limits bursts, so pace the downloads and back off on 429
    await new Promise(r => setTimeout(r, attempt ? 2000 * 2 ** attempt : 800));
    res = await fetch(sourceUrl, { headers: { "User-Agent": "cafe-chain-seed/1.0 (demo data loader)" } });
    if (res.status !== 429) break;
  }
  if (!res || !res.ok) throw new Error(`photo download failed (${res?.status}) for ${name}`);
  const key = `menu/seed/${name.toLowerCase().replace(/[^a-z0-9]+/g, "-")}.jpg`;
  return uploadPublicFile(key, Buffer.from(await res.arrayBuffer()), res.headers.get("content-type") || "image/jpeg");
}

const img = (path: string) => `https://upload.wikimedia.org/wikipedia/commons/thumb/${path}`;

const CAFES = [
  {
    name: "Sojo Café", location: "Koramangala, Bengaluru", number: "9800000001", email: "sojo@cafechain.local",
    menu: [
      { name: "Cappuccino", price: 140, veg: true, category: "Coffee", description: "Double espresso with steamed milk and a thick foam cap.", imageUrl: img("7/70/Cappuccino_in_original.jpg/330px-Cappuccino_in_original.jpg") },
      { name: "Cold Brew", price: 170, veg: true, category: "Coffee", description: "Steeped for 16 hours, served over ice.", imageUrl: img("f/f4/Preparation_of_cold_brew_coffee_06.jpg/330px-Preparation_of_cold_brew_coffee_06.jpg") },
      { name: "Club Sandwich", price: 220, veg: false, category: "Sandwiches", description: "Toasted triple-decker with chicken, egg, lettuce and tomato.", imageUrl: img("5/51/Club_sandwich_at_Caf%C3%A9_Picnic.jpg/330px-Club_sandwich_at_Caf%C3%A9_Picnic.jpg") },
      { name: "Margherita Pizza", price: 280, veg: true, category: "Mains", description: "Tomato, mozzarella and basil on a thin crust.", imageUrl: img("5/57/Neapolitan_pizza_at_Trappica_%2848701940197%29.jpg/330px-Neapolitan_pizza_at_Trappica_%2848701940197%29.jpg") },
      { name: "Chocolate Brownie", price: 120, veg: true, category: "Desserts", description: "Warm, fudgy and dense.", imageUrl: img("6/68/Chocolatebrownie.JPG/330px-Chocolatebrownie.JPG") },
    ],
  },
  {
    name: "Chai Junction", location: "Indiranagar, Bengaluru", number: "9800000002", email: "chai@cafechain.local",
    menu: [
      { name: "Masala Chai", price: 40, veg: true, category: "Chai", description: "Strong tea brewed with ginger, cardamom and milk.", imageUrl: img("8/89/Chai_In_Sakora.jpg/330px-Chai_In_Sakora.jpg") },
      { name: "Vada Pav", price: 50, veg: true, category: "Snacks", description: "Spiced potato fritter in a soft bun with chutneys.", imageUrl: img("4/4e/Vada_Pav-Indian_street_food.JPG/330px-Vada_Pav-Indian_street_food.JPG") },
      { name: "Pav Bhaji", price: 130, veg: true, category: "Snacks", description: "Buttery vegetable mash with toasted pav.", imageUrl: img("4/4a/Bambayya_Pav_bhaji.jpg/330px-Bambayya_Pav_bhaji.jpg") },
      { name: "French Fries", price: 90, veg: true, category: "Snacks", description: "Crisp salted fries with ketchup.", imageUrl: img("8/83/French_Fries.JPG/330px-French_Fries.JPG") },
    ],
  },
  {
    name: "South Spice", location: "HSR Layout, Bengaluru", number: "9800000003", email: "southspice@cafechain.local",
    menu: [
      { name: "Masala Dosa", price: 110, veg: true, category: "Breakfast", description: "Crisp rice crêpe with potato masala, sambar and chutney.", imageUrl: img("b/ba/Masala_Dosa_2023.jpg/330px-Masala_Dosa_2023.jpg") },
      { name: "Idli Sambar", price: 80, veg: true, category: "Breakfast", description: "Three steamed idlis with sambar and coconut chutney.", imageUrl: img("1/11/Idli_Sambar.JPG/330px-Idli_Sambar.JPG") },
      { name: "Paneer Tikka", price: 240, veg: true, category: "Mains", description: "Tandoor-grilled paneer with peppers and onion.", imageUrl: img("f/f2/Paneer_tikka.jpg/330px-Paneer_tikka.jpg") },
      { name: "Hyderabadi Biryani", price: 290, veg: false, category: "Mains", description: "Dum-cooked chicken biryani with raita.", imageUrl: img("5/5a/%22Hyderabadi_Dum_Biryani%22.jpg/330px-%22Hyderabadi_Dum_Biryani%22.jpg") },
    ],
  },
];

async function main() {
  for (const { menu, ...cafe } of CAFES) {
    const existing = await prisma.resto.findUnique({ where: { email: cafe.email } });
    if (existing) { console.log(`skip ${cafe.name} (exists)`); continue; }
    // same password rule the admin "create restaurant" endpoint uses
    const password = await bcrypt.hash(`${cafe.number}@payment`, 10);
    const items = [];
    for (const item of menu) items.push({ ...item, imageUrl: await hostPhoto(item.name, item.imageUrl) });
    await prisma.resto.create({ data: { ...cafe, password, menus: { create: items } } });
    console.log(`added ${cafe.name} with ${menu.length} items`);
  }

  const email = "demo@cafechain.local";
  if (!(await prisma.user.findUnique({ where: { email } }))) {
    const user = await prisma.user.create({
      data: { name: "Riya Kapoor", email, password: await bcrypt.hash("demo-password", 10), number: BigInt("9876543210"), isVerify: true, balance: 1000 },
    });
    await prisma.userWallet.create({ data: { userId: user.id, amount: 1000, modeOfPayment: "UPI" } });
    console.log(`added demo customer ${email} with ₹1000 in the wallet`);
  } else console.log("skip demo customer (exists)");
}

main().catch(e => { console.error(e); process.exitCode = 1; }).finally(() => prisma.$disconnect());
