ALTER TABLE "Masterlist2022"
ALTER COLUMN "date_of_visa_expiry" SET DATA TYPE TEXT
USING "date_of_visa_expiry"::text;
