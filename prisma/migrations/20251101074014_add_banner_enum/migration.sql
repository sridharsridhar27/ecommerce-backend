/*
  Warnings:

  - Changed the type of `position` on the `Banner` table. No cast exists, the column would be dropped and recreated, which cannot be done if there is data, since the column is required.

*/
-- CreateEnum
CREATE TYPE "BannerPosition" AS ENUM ('TOP', 'BOTTOM');

-- AlterTable
ALTER TABLE "Banner" DROP COLUMN "position",
ADD COLUMN     "position" "BannerPosition" NOT NULL;
