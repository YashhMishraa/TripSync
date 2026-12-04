/*
  Warnings:

  - Added the required column `country` to the `Trip` table without a default value. This is not possible if the table is not empty.
  - Added the required column `duration` to the `Trip` table without a default value. This is not possible if the table is not empty.

*/
-- AlterTable
ALTER TABLE "Trip" ADD COLUMN     "activities" TEXT[],
ADD COLUMN     "budgetLimit" DOUBLE PRECISION,
ADD COLUMN     "country" TEXT NOT NULL,
ADD COLUMN     "departureCity" TEXT,
ADD COLUMN     "duration" TEXT NOT NULL,
ADD COLUMN     "image" TEXT,
ADD COLUMN     "itineraryText" TEXT[],
ADD COLUMN     "travelers" INTEGER NOT NULL DEFAULT 1,
ALTER COLUMN "startDate" DROP NOT NULL,
ALTER COLUMN "endDate" DROP NOT NULL;
