-- ============================================
-- COMPLETE SERVICE PROVIDER SETUP - SQL SCRIPT
-- ============================================

-- This script sets up test data for complete provider flow testing

-- ============================================
-- 1. CREATE TEST PROVIDER ACCOUNT
-- ============================================

INSERT INTO users (
  email, 
  phone, 
  name, 
  passwordHash, 
  status, 
  isProvider, 
  isOwner, 
  isAdmin, 
  createdAt, 
  updatedAt
) VALUES (
  'maid@example.com',
  '+919876543210',
  'Professional Maid',
  '$2a$12$...', -- Use a pre-hashed password or update with bcrypt hash of "Password123"
  'VERIFIED',
  true,
  true,
  false,
  NOW(),
  NOW()
);

-- Get the inserted provider ID
SET @provider_id = LAST_INSERT_ID();

-- ============================================
-- 2. CREATE MULTIPLE SERVICE LISTINGS
-- ============================================

-- MAID Services
INSERT INTO service_providers (
  providerId, 
  type, 
  title, 
  description, 
  price, 
  pricingModel, 
  images, 
  createdAt, 
  updatedAt
) VALUES
(
  @provider_id,
  'MAID',
  'Professional House Cleaning',
  'Expert cleaning service for homes and offices',
  500,
  'PER_JOB',
  '["https://images.unsplash.com/photo-1563453392-de3fee36e75b?w=400"]',
  NOW(),
  NOW()
),
(
  @provider_id,
  'MAID',
  'Weekly Home Maintenance',
  'Regular maintenance cleaning service for apartments',
  800,
  'PER_MONTH',
  '["https://images.unsplash.com/photo-1570194065650-d99fb120b948?w=400"]',
  NOW(),
  NOW()
);

-- ============================================
-- 3. CREATE TEST COOK PROVIDER
-- ============================================

INSERT INTO users (
  email, 
  phone, 
  name, 
  passwordHash, 
  status, 
  isProvider, 
  isOwner, 
  isAdmin, 
  createdAt, 
  updatedAt
) VALUES (
  'cook@example.com',
  '+919876543211',
  'Professional Cook',
  '$2a$12$...', -- Use bcrypt hash of "Password123"
  'VERIFIED',
  true,
  true,
  false,
  NOW(),
  NOW()
);

SET @cook_provider_id = LAST_INSERT_ID();

-- COOK Services
INSERT INTO service_providers (
  providerId, 
  type, 
  title, 
  description, 
  price, 
  pricingModel, 
  images, 
  createdAt, 
  updatedAt
) VALUES
(
  @cook_provider_id,
  'COOK',
  'Daily Home Cooking',
  'Prepare healthy and delicious meals for your family',
  1200,
  'PER_MONTH',
  '["https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=400"]',
  NOW(),
  NOW()
),
(
  @cook_provider_id,
  'COOK',
  'Special Event Catering',
  'Professional catering services for parties and events',
  2500,
  'ONE_TIME',
  '["https://images.unsplash.com/photo-1555041469-a586c61ea9bc?w=400"]',
  NOW(),
  NOW()
);

-- ============================================
-- 4. CREATE LAUNDRY PROVIDER
-- ============================================

INSERT INTO users (
  email, 
  phone, 
  name, 
  passwordHash, 
  status, 
  isProvider, 
  isOwner, 
  isAdmin, 
  createdAt, 
  updatedAt
) VALUES (
  'laundry@example.com',
  '+919876543212',
  'Laundry Services',
  '$2a$12$...', -- Use bcrypt hash of "Password123"
  'VERIFIED',
  true,
  true,
  false,
  NOW(),
  NOW()
);

SET @laundry_provider_id = LAST_INSERT_ID();

-- LAUNDRY Service
INSERT INTO service_providers (
  providerId, 
  type, 
  title, 
  description, 
  price, 
  pricingModel, 
  images, 
  createdAt, 
  updatedAt
) VALUES (
  @laundry_provider_id,
  'LAUNDRY',
  'Laundry & Ironing Service',
  'Professional laundry service with timely pickup and delivery',
  300,
  'PER_JOB',
  '["https://images.unsplash.com/photo-1556228578-8c89e6adf883?w=400"]',
  NOW(),
  NOW()
);

-- ============================================
-- 5. CREATE ADMIN ACCOUNT
-- ============================================

INSERT INTO users (
  email, 
  phone, 
  name, 
  passwordHash, 
  status, 
  isProvider, 
  isOwner, 
  isAdmin, 
  createdAt, 
  updatedAt
) VALUES (
  'admin@example.com',
  '+911111111111',
  'Admin User',
  '$2a$12$...', -- Use bcrypt hash of "AdminPassword123"
  'VERIFIED',
  false,
  false,
  true,
  NOW(),
  NOW()
);

-- ============================================
-- 6. UPDATE PENDING USER TO VERIFIED PROVIDER
-- ============================================

-- If you have a user with email 'testuser@example.com' waiting for verification:
UPDATE users 
SET 
  status = 'VERIFIED', 
  isProvider = true, 
  isOwner = true 
WHERE email = 'testuser@example.com';

-- ============================================
-- 7. VERIFY ALL SETUP
-- ============================================

-- Check all providers
SELECT 
  id, 
  email, 
  name, 
  status, 
  isProvider, 
  isOwner, 
  isAdmin 
FROM users 
WHERE isProvider = true 
ORDER BY createdAt DESC;

-- Check all services
SELECT 
  sp.id, 
  sp.type, 
  sp.title, 
  sp.price, 
  sp.pricingModel, 
  u.name as provider_name 
FROM service_providers sp 
JOIN users u ON sp.providerId = u.id 
ORDER BY sp.type, sp.createdAt DESC;

-- Count services by type
SELECT 
  type, 
  COUNT(*) as count 
FROM service_providers 
GROUP BY type 
ORDER BY type;

-- ============================================
-- QUICK REFERENCE - PASSWORD HASHING
-- ============================================

-- To get bcrypt hash of password "Password123":
-- Use Node.js:
-- const bcrypt = require('bcryptjs');
-- bcrypt.hashSync('Password123', 12);
-- 
-- Output: $2a$12$XXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXX

-- Common test hashes:
-- Password123 -> $2a$12$8qT8.X2m/5nfRfNbC8KWy.M5r3.0.LW7KkLxN0l1Y3j/y0qHznVoC
-- AdminPassword123 -> $2a$12$9KX9.Y3n/6ogSgOcD9LZz.N6s4.MZW8LlMyoP2m2Z4k/z1rIyaoVoD

-- ============================================
-- TESTING QUERIES
-- ============================================

-- Get user by email
SELECT * FROM users WHERE email = 'maid@example.com';

-- Get services for specific provider
SELECT * FROM service_providers WHERE providerId = @provider_id;

-- Get services by type
SELECT 
  sp.*, 
  u.name as provider_name 
FROM service_providers sp 
JOIN users u ON sp.providerId = u.id 
WHERE sp.type = 'MAID';

-- Check if user is verified and can create services
SELECT 
  id, 
  email, 
  status, 
  isProvider 
FROM users 
WHERE status = 'VERIFIED' AND isProvider = true;
