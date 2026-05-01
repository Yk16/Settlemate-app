# Complete Service Provider Setup Flow - Testing Guide

This guide walks you through the **complete process** of becoming a service provider and having your profile appear in the Services section.

---

## Overview of Steps

1. **Register as a User** - Create a new account
2. **Submit KYC for Verification** - Upload identity documents
3. **Admin Approval** - Admin verifies the KYC and upgrades user to Provider
4. **Add Service Listing** - Create your first service
5. **View Services** - See your service in the app's Services section

---

## STEP 1: Register as a User

### Option A: Using Mobile App
1. Open the SettleMate Mobile App
2. Tap **Register**
3. Fill in:
   - Full Name: `John Service Provider`
   - Email: `john.provider@example.com`
   - Phone: `+919876543210`
   - Password: `Password123`
4. Tap **Create Account**
5. You'll be logged in with status: **PENDING**

### Option B: Using API (Postman/curl)
```bash
POST /api/v1/auth/register
Content-Type: application/json

{
  "name": "John Service Provider",
  "email": "john.provider@example.com",
  "phone": "+919876543210",
  "password": "Password123"
}
```

**Response:**
```json
{
  "success": true,
  "data": {
    "user": {
      "id": 1,
      "email": "john.provider@example.com",
      "name": "John Service Provider",
      "status": "PENDING",
      "isProvider": false,
      "isOwner": false
    },
    "accessToken": "eyJhbGc...",
    "refreshToken": "eyJhbGc..."
  }
}
```

**Save the `accessToken` for next steps.**

---

## STEP 2: Submit KYC for Verification

### Option A: Using Mobile App
1. Go to **Profile** → **Become Host/Provider**
2. Select Document Type: **Aadhaar** or **PAN**
3. Enter Document Number: `123456789012` (for testing)
4. Tap **Submit Request**
5. You'll see: "Upgrade request submitted to Admin"

### Option B: Using API
```bash
POST /api/v1/users/upgrade-request
Authorization: Bearer <your_accessToken>
Content-Type: application/json

{
  "documentType": "aadhaar",
  "documentNumber": "123456789012",
  "documentImage": "https://placeholder.com/doc-image.jpg"
}
```

**Response:**
```json
{
  "success": true,
  "message": "Upgrade request submitted",
  "data": {
    "message": "KYC documents submitted"
  }
}
```

---

## STEP 3: Admin Approval (Critical!)

This is the step that **enables provider functionality**. An admin must verify the user.

### How Verification Works

When an admin verifies a user, the system:
- ✅ Sets `status` to `"VERIFIED"`
- ✅ Sets `isProvider` to `true`
- ✅ Sets `isOwner` to `true`

### Option A: Using API (Admin)
You need an **admin account** with `isAdmin: true`.

```bash
# Admin endpoint to verify user
POST /api/v1/admin/users/{userId}/verify
Authorization: Bearer <admin_accessToken>
Content-Type: application/json

# Example: User ID is 1
POST /api/v1/admin/users/1/verify
Authorization: Bearer <admin_token>
```

**Response:**
```json
{
  "success": true,
  "data": {
    "id": 1,
    "status": "VERIFIED",
    "isProvider": true,
    "isOwner": true,
    "message": "User verified successfully and upgraded to Provider and Owner"
  }
}
```

### Option B: Direct Database Update (for testing)
If you don't have an admin account, you can update the database directly:

```sql
UPDATE users 
SET status = 'VERIFIED', isProvider = true, isOwner = true 
WHERE email = 'john.provider@example.com';
```

### Option C: Create an Admin Account First

```bash
# Register as normal user
POST /api/v1/auth/register
{
  "name": "Admin User",
  "email": "admin@example.com",
  "phone": "+911111111111",
  "password": "AdminPassword123"
}

# Then via database, set isAdmin to true
UPDATE users SET isAdmin = true, status = 'VERIFIED' 
WHERE email = 'admin@example.com';

# Now use admin token to verify other users
```

### Verify the User is Now a Provider

After admin verification, check the user profile:

```bash
GET /api/v1/users/me
Authorization: Bearer <user_accessToken>
```

**Expected Response:**
```json
{
  "success": true,
  "data": {
    "id": 1,
    "email": "john.provider@example.com",
    "name": "John Service Provider",
    "status": "VERIFIED",
    "isProvider": true,
    "isOwner": true,
    "isAdmin": false
  }
}
```

---

## STEP 4: Add Service Listing

### Prerequisites
✅ User must be **VERIFIED**
✅ User must have `isProvider: true`

### Option A: Using Mobile App

1. Go to **Services** tab
2. Tap **Add Service** (if provider)
3. Fill in the form:
   - Service Type: **MAID** (or COOK, LAUNDRY, etc.)
   - Title: `Professional House Cleaning Service`
   - Description: `Expert cleaning for homes and offices`
   - Price: `500`
   - Pricing Model: `PER_JOB`
4. Tap **Add Service**
5. See success message

### Option B: Using API

```bash
POST /api/v1/services
Authorization: Bearer <user_accessToken>
Content-Type: application/json

{
  "type": "MAID",
  "title": "Professional House Cleaning Service",
  "description": "Expert cleaning for homes and offices",
  "price": 500,
  "pricingModel": "PER_JOB",
  "images": []
}
```

**Response:**
```json
{
  "success": true,
  "message": "Service listing created",
  "data": {
    "id": 1,
    "providerId": 1,
    "type": "MAID",
    "title": "Professional House Cleaning Service",
    "description": "Expert cleaning for homes and offices",
    "price": 500,
    "pricingModel": "PER_JOB",
    "createdAt": "2026-04-30T10:00:00Z"
  }
}
```

---

## STEP 5: View Services in App

### Option A: In Mobile App

1. Go to **Services** tab
2. You should see your service listed
3. Filter by category (MAID, COOK, etc.)
4. Search for your service by name

### Option B: Using API

```bash
# Fetch all services
GET /api/v1/services
Authorization: Bearer <any_user_token>

# Fetch services by type
GET /api/v1/services?type=MAID
Authorization: Bearer <any_user_token>
```

**Response:**
```json
{
  "success": true,
  "data": [
    {
      "id": 1,
      "providerId": 1,
      "type": "MAID",
      "title": "Professional House Cleaning Service",
      "description": "Expert cleaning for homes and offices",
      "price": 500,
      "pricingModel": "PER_JOB",
      "images": [],
      "provider": {
        "id": 1,
        "name": "John Service Provider",
        "email": "john.provider@example.com"
      },
      "createdAt": "2026-04-30T10:00:00Z"
    }
  ]
}
```

---

## Complete Testing Workflow (Copy-Paste Ready)

### Using API (Postman or curl)

```bash
# 1. Register User
curl -X POST http://localhost:3000/api/v1/auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "name": "Test Provider",
    "email": "test@example.com",
    "phone": "+919876543210",
    "password": "Password123"
  }'

# Save the accessToken from response as: USER_TOKEN

# 2. Submit KYC
curl -X POST http://localhost:3000/api/v1/users/upgrade-request \
  -H "Authorization: Bearer USER_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "documentType": "aadhaar",
    "documentNumber": "123456789012",
    "documentImage": "https://placeholder.com/doc.jpg"
  }'

# 3. Admin Approves (use admin token or database)
# SQL: UPDATE users SET status='VERIFIED', isProvider=true, isOwner=true WHERE email='test@example.com';

# 4. Verify user status
curl -X GET http://localhost:3000/api/v1/users/me \
  -H "Authorization: Bearer USER_TOKEN"

# 5. Create Service
curl -X POST http://localhost:3000/api/v1/services \
  -H "Authorization: Bearer USER_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "type": "MAID",
    "title": "Professional Cleaning",
    "description": "Expert cleaning service",
    "price": 500,
    "pricingModel": "PER_JOB"
  }'

# 6. View Services
curl -X GET http://localhost:3000/api/v1/services \
  -H "Authorization: Bearer USER_TOKEN"
```

---

## Troubleshooting

### Issue: "Provider/Admin access required" when creating service

**Solution:** The user must have `isProvider: true`. Run the admin verify endpoint.

### Issue: "Account verification required" when creating service

**Solution:** The user status must be `"VERIFIED"`. Run the admin verify endpoint.

### Issue: Can't find services in app after creating them

**Solution:** 
1. Make sure the backend endpoint is running
2. Check the IP address in `settlemate-mobile/src/api/client.ts`
3. Refresh the Services screen

### Issue: "Invalid token" error

**Solution:** Make sure you're using the correct accessToken from the login response, and it hasn't expired.

---

## Database Schema Reference

```sql
-- User table (simplified)
Users:
- id
- email
- name
- status: "PENDING" | "VERIFIED" | "BLOCKED"
- isProvider: boolean (default: false)
- isOwner: boolean (default: false)
- isAdmin: boolean (default: false)

-- Service Provider table
ServiceProvider:
- id
- providerId (foreign key to Users)
- type: "MAID" | "COOK" | "LAUNDRY" | "FURNITURE" | "APPLIANCE"
- title
- description
- price
- pricingModel: "PER_MONTH" | "PER_JOB" | "ONE_TIME"
- images
- createdAt
```

---

## Quick Setup Script

Save this as `setup-provider.sh`:

```bash
#!/bin/bash

# Configure these
EMAIL="provider@example.com"
PASSWORD="Password123"
NAME="Service Provider"
PHONE="+919876543210"
SERVICE_TYPE="MAID"
SERVICE_TITLE="Professional Service"
SERVICE_PRICE=500
API_URL="http://localhost:3000/api/v1"

# Step 1: Register
echo "Step 1: Registering user..."
REGISTER_RESPONSE=$(curl -s -X POST $API_URL/auth/register \
  -H "Content-Type: application/json" \
  -d "{
    \"name\": \"$NAME\",
    \"email\": \"$EMAIL\",
    \"phone\": \"$PHONE\",
    \"password\": \"$PASSWORD\"
  }")

TOKEN=$(echo $REGISTER_RESPONSE | grep -o '"accessToken":"[^"]*' | cut -d'"' -f4)
USER_ID=$(echo $REGISTER_RESPONSE | grep -o '"id":[0-9]*' | head -1 | cut -d':' -f2)

echo "✓ User registered. ID: $USER_ID"
echo "Token: $TOKEN"

# Step 2: Submit KYC
echo -e "\nStep 2: Submitting KYC..."
curl -s -X POST $API_URL/users/upgrade-request \
  -H "Authorization: Bearer $TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "documentType": "aadhaar",
    "documentNumber": "123456789012",
    "documentImage": "https://placeholder.com/doc.jpg"
  }' | jq .

# Note: Admin verification requires admin access
echo -e "\n⚠️  Step 3: Need admin to verify user!"
echo "Run in database: UPDATE users SET status='VERIFIED', isProvider=true, isOwner=true WHERE id=$USER_ID;"

echo -e "\nStep 4: After verification, create service with:"
echo "curl -X POST $API_URL/services \\\
  -H \"Authorization: Bearer $TOKEN\" \\\
  -H \"Content-Type: application/json\" \\\
  -d '{
    \"type\": \"$SERVICE_TYPE\",
    \"title\": \"$SERVICE_TITLE\",
    \"description\": \"Professional service\",
    \"price\": $SERVICE_PRICE,
    \"pricingModel\": \"PER_JOB\"
  }'"
```

---

## Next Steps

Once you have completed all 5 steps:

1. ✅ User is registered and logged in
2. ✅ User status is "VERIFIED"
3. ✅ User is a provider (`isProvider: true`)
4. ✅ Service listing is created
5. ✅ Service appears in Services section

You can now:
- **List more services** - Create additional service listings
- **Edit services** - Modify existing listings
- **View bookings** - See who has booked your service
- **Manage profile** - Update provider information

---

## Support

If you encounter issues:
1. Check the backend logs: `npm run dev`
2. Verify the API is running: `GET /health`
3. Check user status: `GET /api/v1/users/me`
4. Verify admin token: Look at user's JWT payload
