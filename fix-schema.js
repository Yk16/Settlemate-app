const fs = require('fs');
const path = require('path');

const schemaPath = path.join(__dirname, 'prisma', 'schema.prisma');
let schemaDoc = fs.readFileSync(schemaPath, 'utf8');

// 1. Change all `id String @id @default(uuid())` to `id Int @id @default(autoincrement())`
schemaDoc = schemaDoc.replace(/id\s+String\s+@id\s+@default\(uuid\(\)\)/g, 'id Int @id @default(autoincrement())');

// 2. Change relations to Int
// User relations
schemaDoc = schemaDoc.replace(/userId\s+String\?/g, 'userId Int?');
schemaDoc = schemaDoc.replace(/userId\s+String/g, 'userId Int');
schemaDoc = schemaDoc.replace(/ownerId\s+String/g, 'ownerId Int');
schemaDoc = schemaDoc.replace(/tenantId\s+String/g, 'tenantId Int');
schemaDoc = schemaDoc.replace(/senderId\s+String/g, 'senderId Int');
schemaDoc = schemaDoc.replace(/targetUserId\s+String\?/g, 'targetUserId Int?');
schemaDoc = schemaDoc.replace(/authorId\s+String/g, 'authorId Int');

// House relations
schemaDoc = schemaDoc.replace(/houseId\s+String\?/g, 'houseId Int?');
schemaDoc = schemaDoc.replace(/houseId\s+String/g, 'houseId Int');

// Booking relations
schemaDoc = schemaDoc.replace(/bookingId\s+String\?/g, 'bookingId Int?');
schemaDoc = schemaDoc.replace(/bookingId\s+String/g, 'bookingId Int');
schemaDoc = schemaDoc.replace(/serviceBookingId\s+String\?/g, 'serviceBookingId Int?');

// Service / Provider relations
schemaDoc = schemaDoc.replace(/listingId\s+String/g, 'listingId Int');
schemaDoc = schemaDoc.replace(/serviceId\s+String\?/g, 'serviceId Int?');
// Be careful with Payment.providerId, it is Razorpay Order ID. Wait, ServiceProvider.providerId refers to User.id.
schemaDoc = schemaDoc.replace(/providerId\s+String\n\s+provider\s+User/g, 'providerId Int\n  provider   User');

// Flatmate Profile
// (Already handled userId)

// 3. Change firstName and lastName to name
schemaDoc = schemaDoc.replace(/firstName\s+String\?/g, 'name String?');
schemaDoc = schemaDoc.replace(/lastName\s+String\?/g, '');

fs.writeFileSync(schemaPath, schemaDoc);
console.log('Schema updated successfully');
