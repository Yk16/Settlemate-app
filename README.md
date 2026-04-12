# SettleMate Backend

Brokerage-Free Housing & Settlement Platform - Auth & User Module

## Quick Start

```bash
# Install dependencies
npm install

# Set up environment variables
cp .env.example .env
# Edit .env with your database URL and secrets

# Generate Prisma client
npm run prisma:generate

# Run database migrations
npm run prisma:migrate

# Start development server
npm run dev
```

## Project Structure

```
settlemate-backend/
├── prisma/
│   └── schema.prisma          # Database schema
├── src/
│   ├── config/
│   │   └── index.ts           # Environment configuration
│   ├── modules/
│   │   ├── auth/              # Authentication module
│   │   │   ├── auth.controller.ts
│   │   │   ├── auth.routes.ts
│   │   │   ├── auth.schema.ts
│   │   │   ├── auth.service.ts
│   │   │   └── index.ts
│   │   └── user/              # User management module
│   │       ├── admin.routes.ts
│   │       ├── user.controller.ts
│   │       ├── user.routes.ts
│   │       ├── user.schema.ts
│   │       ├── user.service.ts
│   │       └── index.ts
│   ├── shared/
│   │   ├── database/
│   │   │   └── prisma.ts      # Prisma client
│   │   ├── errors/
│   │   │   ├── AppError.ts    # Custom error classes
│   │   │   └── index.ts
│   │   ├── middleware/
│   │   │   ├── auth.middleware.ts
│   │   │   ├── error.middleware.ts
│   │   │   ├── validate.middleware.ts
│   │   │   └── index.ts
│   │   └── utils/
│   │       ├── permissions.ts  # RBAC definitions
│   │       ├── response.ts     # API response helpers
│   │       └── index.ts
│   └── app.ts                  # Application entry point
├── .env.example
├── package.json
└── tsconfig.json
```

## API Endpoints

### Authentication

| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/v1/auth/register` | Register with email/password |
| POST | `/api/v1/auth/register/phone` | Register with phone (sends OTP) |
| POST | `/api/v1/auth/login` | Login with email/password |
| POST | `/api/v1/auth/otp/send` | Request OTP |
| POST | `/api/v1/auth/otp/verify` | Verify OTP and login |
| POST | `/api/v1/auth/refresh` | Refresh access token |
| POST | `/api/v1/auth/logout` | Logout (requires auth) |
| POST | `/api/v1/auth/oauth/:provider` | OAuth login (placeholder) |

### User Management

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/v1/users/me` | Get current user profile |
| PUT | `/api/v1/users/me` | Update profile |
| POST | `/api/v1/users/me/password` | Change password |
| POST | `/api/v1/users/kyc` | Submit KYC documents |
| GET | `/api/v1/users/kyc/status` | Get KYC status |
| GET | `/api/v1/users/:id/public` | Get public profile |

### Admin

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/v1/admin/users` | List users (with filters) |
| PUT | `/api/v1/admin/users/:id/status` | Update user status |
| POST | `/api/v1/admin/users/:id/verify` | Verify user |

## User Roles

- **USER** - Students and professionals seeking housing
- **OWNER** - House owners listing properties
- **PROVIDER** - Service providers (furniture, domestic help)
- **ADMIN** - Platform administrators

## Account States

- **PENDING** - Awaiting email/phone verification
- **VERIFIED** - Fully verified account
- **BLOCKED** - Suspended account

## Environment Variables

| Variable | Description | Default |
|----------|-------------|---------|
| `NODE_ENV` | Environment | development |
| `PORT` | Server port | 3000 |
| `DATABASE_URL` | PostgreSQL connection string | - |
| `JWT_ACCESS_SECRET` | Access token secret | - |
| `JWT_REFRESH_SECRET` | Refresh token secret | - |
| `JWT_ACCESS_EXPIRES_IN` | Access token expiry | 15m |
| `JWT_REFRESH_EXPIRES_IN` | Refresh token expiry | 7d |

## License

MIT
