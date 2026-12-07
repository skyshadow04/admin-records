/*
  Warnings:

  - You are about to drop the column `deployement_date` on the `Masterlist2022` table. All the data in the column will be lost.

*/
-- AlterTable
ALTER TABLE "Masterlist2022" DROP COLUMN "deployement_date";

-- AlterTable
ALTER TABLE "Sponsor2022" ADD COLUMN     "deployement_date" TEXT;
