import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function main() {
  console.log('Starting data migration for Report.sourceFiles...');

  const reports = await prisma.report.findMany({
    where: {
      sourceFilesOld: {
        not: null,
      },
    },
  });

  console.log(`Found ${reports.length} reports to migrate.`);

  for (const report of reports) {
    if (report.sourceFilesOld) {
      const fileIds = report.sourceFilesOld.split(',').filter(id => id);

      if (fileIds.length > 0) {
        try {
          await prisma.report.update({
            where: { id: report.id },
            data: {
              sourceFiles: {
                connect: fileIds.map(id => ({ id })),
              },
            },
          });
          console.log(`Migrated report ${report.id}`);
        } catch (error) {
          console.error(`Failed to migrate report ${report.id}:`, error);
        }
      }
    }
  }

  console.log('Data migration completed.');
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
