
import XLSX from 'xlsx';
import { fileURLToPath } from 'node:url';
import { prisma } from '../src/db.js';

const filePath = fileURLToPath(
  new URL('./data/disease.xlsx', import.meta.url)
);

async function importDiseases() {
  try {
    const workbook = XLSX.readFile(filePath);
    const sheet = workbook.Sheets[workbook.SheetNames[0]];

    const rows = XLSX.utils.sheet_to_json(sheet, {
      defval: '',
      raw: false,
    });

    const diseases = rows
      .filter((row) => {
        return (
          String(row.Condition_id ?? '').trim() !== '' &&
          String(row.Condition_name ?? '').trim() !== ''
        );
      })
      .map((row) => ({
        conditionId: String(row.Condition_id).trim(),
        conditionName: String(row.Condition_name).trim(),
        category: String(row.Category ?? '').trim(),
        symptoms: String(row.Symptoms ?? '').trim(),
        warningSigns: String(row.Warning_signs ?? '').trim(),
        generalGuidance: String(row.General_guidance ?? '').trim(),
        careLevel: String(row.Care_level ?? '').trim(),
        sourceName: String(row.Source_name ?? '').trim(),
        sourceUrl: String(row.Source_url ?? '').trim(),
        verificationStatus: String(row.Verification_status ?? '').trim(),
        remark: String(row.Remark ?? '').trim(),
      }));

    if (diseases.length === 0) {
      throw new Error('No valid disease records were found in the Excel file.');
    }

    const operations = diseases.map((disease) =>
      prisma.disease.upsert({
        where: { conditionId: disease.conditionId },
        create: disease,
        update: disease,
      })
    );

    await prisma.$transaction(operations);

    const total = await prisma.disease.count();

    console.log(`Excel records processed: ${diseases.length}`);
    console.log(`Total disease records in database: ${total}`);
    console.log('Existing records updated and missing records inserted.');
  } catch (error) {
    console.error('Disease import failed:', error);
    process.exitCode = 1;
  } finally {
    await prisma.$disconnect();
  }
}

importDiseases();
