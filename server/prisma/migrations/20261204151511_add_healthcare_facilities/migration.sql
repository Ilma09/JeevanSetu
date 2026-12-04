-- CreateTable
CREATE TABLE "HealthcareFacility" (
    "id" TEXT NOT NULL,
    "externalId" TEXT,
    "name" TEXT NOT NULL,
    "facilityType" TEXT NOT NULL,
    "ownership" TEXT NOT NULL DEFAULT 'UNKNOWN',
    "state" TEXT NOT NULL,
    "district" TEXT NOT NULL,
    "city" TEXT,
    "address" TEXT,
    "pincode" TEXT,
    "phone" TEXT,
    "website" TEXT,
    "latitude" DOUBLE PRECISION NOT NULL,
    "longitude" DOUBLE PRECISION NOT NULL,
    "sourceName" TEXT NOT NULL,
    "sourceUrl" TEXT,
    "isVerified" BOOLEAN NOT NULL DEFAULT false,
    "isActive" BOOLEAN NOT NULL DEFAULT true,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "HealthcareFacility_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "HealthcareFacility_externalId_key" ON "HealthcareFacility"("externalId");

-- CreateIndex
CREATE INDEX "HealthcareFacility_state_district_idx" ON "HealthcareFacility"("state", "district");

-- CreateIndex
CREATE INDEX "HealthcareFacility_facilityType_state_idx" ON "HealthcareFacility"("facilityType", "state");

-- CreateIndex
CREATE INDEX "HealthcareFacility_name_idx" ON "HealthcareFacility"("name");

-- CreateIndex
CREATE INDEX "HealthcareFacility_latitude_longitude_idx" ON "HealthcareFacility"("latitude", "longitude");
