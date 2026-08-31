/*
  Warnings:

  - You are about to drop the column `createdAt` on the `Booking` table. All the data in the column will be lost.
  - You are about to drop the column `deskNumber` on the `Booking` table. All the data in the column will be lost.
  - You are about to drop the column `serviceId` on the `Booking` table. All the data in the column will be lost.
  - You are about to drop the column `capacity` on the `Service` table. All the data in the column will be lost.
  - Added the required column `deskId` to the `Booking` table without a default value. This is not possible if the table is not empty.

*/
-- DropForeignKey
ALTER TABLE "Booking" DROP CONSTRAINT "Booking_serviceId_fkey";

-- AlterTable
ALTER TABLE "Booking" DROP COLUMN "createdAt",
DROP COLUMN "deskNumber",
DROP COLUMN "serviceId",
ADD COLUMN     "deskId" TEXT NOT NULL;

-- AlterTable
ALTER TABLE "Service" DROP COLUMN "capacity";

-- CreateTable
CREATE TABLE "Desk" (
    "id" TEXT NOT NULL,
    "deskNumber" INTEGER NOT NULL,
    "serviceId" TEXT NOT NULL,

    CONSTRAINT "Desk_pkey" PRIMARY KEY ("id")
);

-- AddForeignKey
ALTER TABLE "Desk" ADD CONSTRAINT "Desk_serviceId_fkey" FOREIGN KEY ("serviceId") REFERENCES "Service"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Booking" ADD CONSTRAINT "Booking_deskId_fkey" FOREIGN KEY ("deskId") REFERENCES "Desk"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
