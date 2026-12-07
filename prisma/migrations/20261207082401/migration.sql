/*
  Warnings:

  - You are about to drop the column `deployement_date` on the `Sponsor2022` table. All the data in the column will be lost.

*/
-- AlterTable
ALTER TABLE "Sponsor2022" DROP COLUMN "deployement_date",
ADD COLUMN     "deployment_date" TEXT;
