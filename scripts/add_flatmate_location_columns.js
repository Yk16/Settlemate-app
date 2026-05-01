require('dotenv').config();
const { PrismaClient } = require('@prisma/client');

const prisma = new PrismaClient();

async function addColumns() {
  try {
    console.log('Adding location columns to flatmate_profiles...');
    
    // Check if columns already exist
    const result = await prisma.$queryRaw`
      SELECT COLUMN_NAME FROM INFORMATION_SCHEMA.COLUMNS 
      WHERE TABLE_NAME = 'flatmate_profiles' AND COLUMN_NAME IN ('city', 'state', 'preferredLocation')
    `;
    
    const existingCols = result.map(r => r.COLUMN_NAME);
    
    if (!existingCols.includes('city')) {
      await prisma.$executeRawUnsafe(`ALTER TABLE flatmate_profiles ADD COLUMN city VARCHAR(191)`);
      console.log('✓ Added city column');
    } else {
      console.log('✓ city column already exists');
    }
    
    if (!existingCols.includes('state')) {
      await prisma.$executeRawUnsafe(`ALTER TABLE flatmate_profiles ADD COLUMN \`state\` VARCHAR(191)`);
      console.log('✓ Added state column');
    } else {
      console.log('✓ state column already exists');
    }
    
    if (!existingCols.includes('preferredLocation')) {
      await prisma.$executeRawUnsafe(`ALTER TABLE flatmate_profiles ADD COLUMN preferredLocation VARCHAR(191)`);
      console.log('✓ Added preferredLocation column');
    } else {
      console.log('✓ preferredLocation column already exists');
    }
    
    console.log('\n✓ Database schema updated successfully!');
    process.exit(0);
  } catch (error) {
    console.error('✗ Error:', error.message);
    process.exit(1);
  }
}

addColumns();
