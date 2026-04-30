require('dotenv').config();
const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

async function main() {
  try {
    const users = await prisma.user.findMany({
      take: 20,
      select: {
        id: true,
        email: true,
        name: true,
        status: true,
        aadhaarVerified: true,
        panVerified: true,
        kycDocuments: true,
        createdAt: true,
      },
      orderBy: { createdAt: 'desc' },
    });

    console.log('Found', users.length, 'users');
    users.forEach((u) => {
      console.log(`ID:${u.id} email:${u.email} name:${u.name} status:${u.status} aadhaar:${u.aadhaarVerified} pan:${u.panVerified} docs:${u.kycDocuments}`);
    });
  } catch (err) {
    console.error('DB query error:', err);
  } finally {
    await prisma.$disconnect();
  }
}

main();
