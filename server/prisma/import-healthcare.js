
import 'dotenv/config';
import XLSX from 'xlsx';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const FILE_PATH = path.join(
  __dirname,
  'data',
  'healthcare',
  'national_hospital_directory.csv'
);

const SOURCE_NAME = 'National Hospital Directory (downloaded CSV)';

function clean(value) {
  if (value === null || value === undefined) return null;

  const text = String(value).trim();

  if (!text || ['0', '0.0', 'null', 'undefined', 'NA', 'N/A'].includes(text)) {
    return null;
  }

  return text;
}

function parseCoordinates(value) {
  const text = clean(value);
  if (!text) return { latitude: null, longitude: null };

  const parts = text.split(',').map(Number);

  if (parts.length !== 2 || !parts.every(Number.isFinite)) {
    return { latitude: null, longitude: null };
  }

  const [latitude, longitude] = parts;

  // Broad India bounds to reject invalid or misplaced coordinates.
  if (
    latitude < 6 || latitude > 38 ||
    longitude < 68 || longitude > 98
  ) {
    return { latitude: null, longitude: null };
  }

  return { latitude, longitude };
}

function getOwnership(category) {
  const value = (category || '').toLowerCase();

  if (value.includes('government') || value.includes('public')) {
    return 'GOVERNMENT';
  }

  if (value.includes('private')) {
    return 'PRIVATE';
  }

  return 'UNKNOWN';
}

function getFacilityType(careType) {
  const value = (careType || '').toLowerCase();

  if (value.includes('dispensary')) return 'DISPENSARY';

  return 'HOSPITAL';
}

async function main() {
  console.log('Reading hospital directory...');

  const workbook = XLSX.readFile(FILE_PATH, { raw: false });
  const sheet = workbook.Sheets[workbook.SheetNames[0]];

  const rows = XLSX.utils.sheet_to_json(sheet, {
    defval: '',
    raw: false,
  });

  const uttarakhandRows = rows.filter((row) => {
    return String(row.State || '').trim().toLowerCase() === 'uttarakhand';
  });

  console.log(`Uttarakhand source records: ${uttarakhandRows.length}`);

  let inserted = 0;
  let updated = 0;
  let skipped = 0;
  let withoutCoordinates = 0;

  for (const row of uttarakhandRows) {
    const sourceId = clean(row.Sr_No);
    const name = clean(row.Hospital_Name);
    const district = clean(row.District);

    if (!sourceId || !name || !district) {
      skipped++;
      continue;
    }

    const externalId = `NHD-${sourceId}`;

    const coordinates = parseCoordinates(row.Location_Coordinates);

    if (coordinates.latitude === null) {
      withoutCoordinates++;
    }

    const address =
      clean(row.Address_Original_First_Line) ||
      clean(row.Location);

    const city =
      clean(row.Town) ||
      clean(row.Subtown) ||
      clean(row.Village);

    const phone = clean(row.Telephone);
    const website = clean(row.Website);
    const pincode = clean(row.Pincode);

    const facilityData = {
      externalId,
      name,
      facilityType: getFacilityType(row.Hospital_Care_Type),
      ownership: getOwnership(row.Hospital_Category),
      state: 'Uttarakhand',
      district,
      city,
      address,
      pincode,
      phone,
      website,
      latitude: coordinates.latitude,
      longitude: coordinates.longitude,
      sourceName: SOURCE_NAME,
      sourceUrl: null,
      isVerified: false,
      isActive: true,
    };

    const existing = await prisma.healthcareFacility.findUnique({
      where: { externalId },
      select: { id: true },
    });

    await prisma.healthcareFacility.upsert({
      where: { externalId },
      create: facilityData,
      update: facilityData,
    });

    if (existing) {
      updated++;
    } else {
      inserted++;
    }
  }

  console.log('\nHealthcare import completed.');
  console.log('Inserted:', inserted);
  console.log('Updated:', updated);
  console.log('Skipped:', skipped);
  console.log('Without coordinates:', withoutCoordinates);

  const total = await prisma.healthcareFacility.count({
    where: { state: 'Uttarakhand', isActive: true },
  });

  console.log('Total Uttarakhand facilities in database:', total);
}

main()
  .catch((error) => {
    console.error('Healthcare import failed:', error);
    process.exitCode = 1;
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
