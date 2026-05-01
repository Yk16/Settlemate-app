/**
 * Migration script to add status to existing service providers
 * Run with: node scripts/migrate-service-status.js
 */

const prisma = require('../node_modules/@prisma/client').PrismaClient;

const db = new prisma();

async function migrateServiceStatus() {
  try {
    console.log('🔄 Starting service provider status migration...');

    // Get all services - we'll update all that don't have APPROVED status
    const allServices = await db.serviceProvider.findMany();

    console.log(`Found ${allServices.length} total services`);

    // Filter services without status or null status
    const servicesNeedingUpdate = allServices.filter(s => !s.status);

    console.log(`Found ${servicesNeedingUpdate.length} services without status`);

    if (servicesNeedingUpdate.length === 0) {
      console.log('✅ All services already have status set');
      return;
    }

    // Update services without status to PENDING
    for (const service of servicesNeedingUpdate) {
      await db.serviceProvider.update({
        where: { id: service.id },
        data: { status: 'PENDING' },
      });
    }

    console.log(`✅ Updated ${servicesNeedingUpdate.length} services to PENDING status`);

    // Show stats
    const stats = await db.serviceProvider.groupBy({
      by: ['status'],
      _count: true,
    });

    console.log('\n📊 Service Provider Status Distribution:');
    stats.forEach((stat) => {
      console.log(`  ${stat.status}: ${stat._count}`);
    });

    console.log('\n✅ Migration complete!');
  } catch (error) {
    console.error('❌ Migration failed:', error);
    process.exit(1);
  } finally {
    await db.$disconnect();
  }
}

migrateServiceStatus();
