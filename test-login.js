const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

async function test() {
  try {
    const user = await prisma.user.findFirst({ orderBy: { id: 'desc' } });
    if (!user) return console.log('No user');
    
    await prisma.user.update({
      where: { id: user.id },
      data: {
        loginAttempts: 0,
        lockedUntil: null,
        lastLoginAt: new Date()
      }
    });
    console.log('Update OK');
    
    // Now test token insert
    const token = 'test-token-' + Date.now();
    await prisma.refreshToken.create({
      data: {
        token,
        userId: user.id,
        expiresAt: new Date(Date.now() + 1000000)
      }
    });
    console.log('Token OK');
  } catch (e) {
    console.error(e);
  } finally {
    await prisma.$disconnect();
  }
}
test();