// Demo data: three cafés with full menus, and one customer with wallet money.
// Menus live in prisma/seed-menu.json. Each dish photo is a file in prisma/seed-photos/ (from Wikimedia Commons;
// authors and licences in seed-photos/CREDITS.md) that is uploaded to the menu-images bucket, so the app serves
// its own files. Photo keys carry a content hash, so a replaced photo never collides with a cached old one.
// Run with: npx ts-node prisma/seed.ts   (safe to re-run: cafés and the customer are created once, dishes upserted by name)
import "dotenv/config";
import { createHash } from "crypto";
import { readFileSync } from "fs";
import path from "path";
import bcrypt from "bcrypt";
import prisma from "../src/config/db";
import { uploadPublicFile } from "../src/config/storage";

type Dish = { name: string; price: number; description: string; veg: boolean; category: string; photo: string };
type Cafe = { name: string; location: string; number: string; email: string; menu: Dish[] };

const CAFES: Cafe[] = JSON.parse(readFileSync(path.join(__dirname, "seed-menu.json"), "utf8"));

async function hostPhoto(photo: string): Promise<string> {
  const body = readFileSync(path.join(__dirname, "seed-photos", photo));
  const hash = createHash("sha1").update(body).digest("hex").slice(0, 10);
  return uploadPublicFile(`menu/v2/${photo.replace(/\.jpg$/, "")}-${hash}.jpg`, body, "image/jpeg");
}

async function main() {
  for (const { menu, ...cafe } of CAFES) {
    let resto = await prisma.resto.findUnique({ where: { email: cafe.email } });
    if (!resto) {
      const password = await bcrypt.hash(`${cafe.number}@payment`, 10); // same rule as the admin "create restaurant" endpoint
      resto = await prisma.resto.create({ data: { ...cafe, password } });
      console.log(`added ${cafe.name}`);
    }
    let added = 0, updated = 0;
    for (const { photo, ...dish } of menu) {
      const imageUrl = await hostPhoto(photo);
      const row = await prisma.menu.findFirst({ where: { restoId: resto.id, name: dish.name } });
      if (row) { await prisma.menu.update({ where: { id: row.id }, data: { ...dish, imageUrl } }); updated++; }
      else { await prisma.menu.create({ data: { ...dish, imageUrl, restoId: resto.id } }); added++; }
    }
    // browsers cache each café's menu until this number changes
    await prisma.resto.update({ where: { id: resto.id }, data: { menuVersion: { increment: 1 } } });
    console.log(`${cafe.name}: ${added} dishes added, ${updated} updated`);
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
