-- Insert sample house listings for a verified owner
-- Finds the most recently created verified owner and inserts sample houses

SET @owner_id = (
  SELECT id FROM users WHERE isOwner = true AND status = 'VERIFIED' ORDER BY createdAt DESC LIMIT 1
);

-- If no owner found, user should create or verify an owner first
-- Insert sample houses
INSERT INTO houses (
  ownerId, title, description, type, addressLine1, addressLine2, city, state, pincode,
  latitude, longitude, rent, deposit, maintenanceCharges, bedrooms, bathrooms, area, floor, totalFloors,
  furnishing, amenities, images, preferredTenants, petsAllowed, status, availableFrom, createdAt, updatedAt
) VALUES
(@owner_id, 'Sunny 2BHK near Railway Station', 'Well ventilated 2BHK close to transport and markets', 'APARTMENT', '12 Station Road', 'Near Market', 'Ahmedabad', 'Gujarat', '380001', 23.0225, 72.5714, 12000, 24000, 500, 2, 2, 850, 2, 5, 'SEMI_FURNISHED', '[]', '[]', '[]', false, 'AVAILABLE', NOW(), NOW(), NOW()),
(@owner_id, 'Cozy 1BHK for couples', 'Compact 1BHK suitable for couples or single working professionals', 'APARTMENT', '4 MG Road', NULL, 'Ahmedabad', 'Gujarat', '380009', 23.025, 72.58, 8000, 16000, NULL, 1, 1, 450, 1, 3, 'FURNISHED', '[]', '[]', '[]', true, 'AVAILABLE', NOW(), NOW(), NOW());

-- Verify insertion
SELECT * FROM houses WHERE ownerId = @owner_id ORDER BY createdAt DESC LIMIT 10;
