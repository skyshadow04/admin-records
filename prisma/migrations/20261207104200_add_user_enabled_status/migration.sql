-- AlterTable
ALTER TABLE "User" ADD COLUMN "isEnabled" BOOLEAN NOT NULL DEFAULT false;

-- Revoke sessions created before accounts required administrator approval.
DELETE FROM "Session";
