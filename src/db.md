
# user types
 - id
 - name
 - is_active

# users
- id
- email
- phone
- passwordHash
- isAdmin (Boolean)
- isOwner (Boolean)
- isProvider (Boolean)
- status (PENDING | VERIFIED | BLOCKED)
- firstName
- lastName
- avatar
- dateOfBirth
- gender
- occupation
- aadhaarVerified
- panVerified
- kycDocuments
- trustScore
- lastLoginAt
- loginAttempts
- lockedUntil
- oauthProvider
- oauthId
- createdAt
- updatedAt

# refresh_tokens
- id
- token
- userId
- deviceInfo
- ipAddress
- expiresAt
- createdAt
- revokedAt

# otp_codes
- id
- code
- phone
- purpose (LOGIN | REGISTRATION | PASSWORD_RESET | AGREEMENT_SIGN)
- userId
- attempts
- verified
- expiresAt
- createdAt

# audit_logs
- id
- userId
- action
- resource
- details
- ipAddress
- userAgent
- createdAt

# houses
- id
- ownerId
- title
- description
- type (APARTMENT | INDEPENDENT_HOUSE | VILLA | PG | SHARED_ROOM | STUDIO)
- addressLine1
- addressLine2
- city
- state
- pincode
- latitude
- longitude
- rent
- deposit
- maintenanceCharges
- bedrooms
- bathrooms
- area
- floor
- totalFloors
- furnishing (FURNISHED | SEMI_FURNISHED | UNFURNISHED)
- amenities
- images
- preferredTenants
- petsAllowed
- status (AVAILABLE | RENTED | INACTIVE | UNDER_MAINTENANCE)
- availableFrom
- viewCount
- inquiryCount
- createdAt
- updatedAt

# bookings
- id
- houseId
- userId
- status (REQUESTED | ACCEPTED | REJECTED | CANCELLED)
- message
- checkInDate
- checkOutDate
- createdAt
- updatedAt

# flatmate_profiles
- id
- userId
- budget
- lifestyle
- lookingFor
- occupation
- bio
- moveInDate
- createdAt
- updatedAt

# agreements
- id
- bookingId
- tenantId
- ownerId
- houseId
- status (DRAFT | SIGNED | ACTIVE | EXPIRED)
- documentUrl
- rentAmount
- depositAmount
- startDate
- endDate
- terms
- createdAt
- updatedAt

# payments
- id
- userId
- type (RENT | DEPOSIT | SERVICE | PLATFORM_FEE)
- amount
- currency
- status (PENDING | SUCCESS | FAILED)
- providerId
- paymentId
- bookingId
- serviceBookingId
- createdAt
- updatedAt

# service_providers
- id
- providerId
- type (MAID | COOK | LAUNDRY | FURNITURE | APPLIANCE)
- title
- description
- price
- pricingModel
- images
- createdAt
- updatedAt

# service_bookings
- id
- userId
- listingId
- status (REQUESTED | ACCEPTED | COMPLETED | CANCELLED)
- startDate
- endDate
- totalAmount
- createdAt
- updatedAt

# messages
- id
- senderId
- roomId
- content
- isRead
- createdAt

# reviews
- id
- authorId
- targetUserId
- houseId
- serviceId
- rating
- comment
- createdAt
- updatedAt
