-- AlterTable
ALTER TABLE "order" DROP COLUMN "roomNumber",
ADD COLUMN     "restoId" INTEGER NOT NULL;

-- AlterTable
ALTER TABLE "userWallet" ALTER COLUMN "modeOfPayment" DROP NOT NULL;

-- CreateTable
CREATE TABLE "mealPlan" (
    "id" SERIAL NOT NULL,
    "day" TEXT NOT NULL,
    "time" TEXT NOT NULL,
    "menu" TEXT NOT NULL,

    CONSTRAINT "mealPlan_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "PixelTrace" (
    "id" SERIAL NOT NULL,
    "name" TEXT NOT NULL,
    "email" TEXT NOT NULL,
    "number" TEXT NOT NULL,
    "college" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "PixelTrace_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "menu_restoId_idx" ON "menu"("restoId");

-- CreateIndex
CREATE INDEX "menu_availability_idx" ON "menu"("availability");

-- CreateIndex
CREATE INDEX "menu_category_idx" ON "menu"("category");

-- CreateIndex
CREATE INDEX "menu_restoId_availability_idx" ON "menu"("restoId", "availability");

-- CreateIndex
CREATE INDEX "menu_restoId_category_idx" ON "menu"("restoId", "category");

-- CreateIndex
CREATE INDEX "order_restoId_idx" ON "order"("restoId");

-- CreateIndex
CREATE INDEX "order_status_idx" ON "order"("status");

-- CreateIndex
CREATE INDEX "order_createdAt_idx" ON "order"("createdAt");

-- CreateIndex
CREATE INDEX "order_restoId_status_idx" ON "order"("restoId", "status");

-- CreateIndex
CREATE INDEX "order_restoId_createdAt_idx" ON "order"("restoId", "createdAt");

-- CreateIndex
CREATE INDEX "order_status_createdAt_idx" ON "order"("status", "createdAt");

-- CreateIndex
CREATE INDEX "order_restoId_status_createdAt_idx" ON "order"("restoId", "status", "createdAt");

-- CreateIndex
CREATE INDEX "resto_open_idx" ON "resto"("open");

-- CreateIndex
CREATE INDEX "resto_location_idx" ON "resto"("location");

-- AddForeignKey
ALTER TABLE "order" ADD CONSTRAINT "order_restoId_fkey" FOREIGN KEY ("restoId") REFERENCES "resto"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

