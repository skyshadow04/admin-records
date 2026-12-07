-- CreateTable
CREATE TABLE "Masterlist2022" (
    "id" TEXT NOT NULL,
    "sn" TEXT NOT NULL,
    "agent_code" TEXT NOT NULL,
    "employee_code" TEXT NOT NULL,
    "name_of_housemaid" TEXT NOT NULL,
    "nationality" TEXT NOT NULL,
    "passport_num" TEXT NOT NULL,
    "passport_expiry" TIMESTAMP(3) NOT NULL,
    "date_of_birth" TIMESTAMP(3) NOT NULL,
    "age" TEXT NOT NULL,
    "experience_status" BOOLEAN NOT NULL,
    "date_of_arrival" TIMESTAMP(3) NOT NULL,
    "joining_date" TIMESTAMP(3) NOT NULL,
    "maid_status" TEXT NOT NULL,
    "curr_visa_status" TEXT NOT NULL,
    "date_of_visa_expiry" TIMESTAMP(3) NOT NULL,
    "remaining_days" TEXT NOT NULL,
    "passport_handover" TEXT NOT NULL,
    "package_details" TEXT NOT NULL,
    "marketing" TEXT NOT NULL,
    "contract_status" TEXT NOT NULL,
    "housemaid_status" TEXT NOT NULL,
    "deployement_date" TEXT NOT NULL,

    CONSTRAINT "Masterlist2022_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Sponsor2022" (
    "id" TEXT NOT NULL,
    "masterlist_id" TEXT NOT NULL,
    "name_of_sponsor" TEXT NOT NULL,
    "sponsor_contact_num" TEXT NOT NULL,
    "replacement_for" TEXT,
    "date_of_return" TIMESTAMP(3),
    "replace_by" TEXT,
    "reason_of_return" TEXT,

    CONSTRAINT "Sponsor2022_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "Sponsor2022_masterlist_id_idx" ON "Sponsor2022"("masterlist_id");

-- AddForeignKey
ALTER TABLE "Sponsor2022" ADD CONSTRAINT "Sponsor2022_masterlist_id_fkey" FOREIGN KEY ("masterlist_id") REFERENCES "Masterlist2022"("id") ON DELETE CASCADE ON UPDATE CASCADE;
