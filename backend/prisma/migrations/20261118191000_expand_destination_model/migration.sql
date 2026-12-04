/*
  Warnings:

  - You are about to drop the column `bestTime` on the `Destination` table. All the data in the column will be lost.
  - A unique constraint covering the columns `[slug]` on the table `Destination` will be added. If there are existing duplicate values, this will fail.
  - Added the required column `category` to the `Destination` table without a default value. This is not possible if the table is not empty.
  - Added the required column `slug` to the `Destination` table without a default value. This is not possible if the table is not empty.

*/
-- AlterTable
ALTER TABLE "Destination" DROP COLUMN "bestTime",
ADD COLUMN     "activities" TEXT[],
ADD COLUMN     "attractions" TEXT[],
ADD COLUMN     "bestFor" TEXT,
ADD COLUMN     "category" TEXT NOT NULL,
ADD COLUMN     "duration" TEXT,
ADD COLUMN     "highlights" TEXT[],
ADD COLUMN     "slug" TEXT NOT NULL;

-- CreateIndex
CREATE UNIQUE INDEX "Destination_slug_key" ON "Destination"("slug");
