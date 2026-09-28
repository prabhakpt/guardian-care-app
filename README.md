# Golden Ages - Elderly Care Service Platform

A cross-platform application (responsive web + Android + iOS) for "Golden Ages" to sell/subscribe packages for elderly care services.

## 🎯 Project Summary

This platform enables families and users to:
- Browse and subscribe to elderly care service packages
- Manage subscriptions and preferences
- Request services and track their delivery
- Access emergency support

Administrators can:
- Review and approve/reject user registrations
- Manage services and packages
- Handle payments and subscriptions
- Maintain audit logs

## 🚀 Tech Stack

### Frontend (Web + Mobile)
- **Web**: Next.js 14 (React + SSR/SSG + App Router) with TypeScript
- **Mobile**: React Native (Expo) for cross-platform (Android/iOS)
- **UI**: Tailwind CSS + shadcn/ui components
- **State Management**: 
  - React Query (TanStack Query) for server state
  - Zustand for local state

### Backend & Server
- **Runtime**: Node.js + TypeScript
- **Framework**: NestJS (modular, dependency injection, great for APIs and auth)
- **ORM**: Prisma with PostgreSQL
- **Auth**: JWT with refresh tokens
- **Caching & Sessions**: Redis
- **Background Jobs**: BullMQ (Redis backed)
- **Containerization**: Docker
- **CI/CD**: GitHub Actions

### Database & Storage
- **Primary DB**: PostgreSQL (ACID, relational)
- **File Storage**: S3-compatible (AWS S3 / DigitalOcean Spaces)
- **Search**: ElasticSearch (optional, for services/packages search)

### Payment
- **Global**: Stripe (Subscriptions, webhooks, PCI compliance)
- **India**: Razorpay or Stripe India
- Server-side payment processing and webhooks

### Testing & Monitoring
- **Testing**: Jest + React Testing Library (frontend), Supertest (backend)
- **Logging**: Structured logs (Winston/Pino), Sentry for errors
- **Security**: Dependabot, Snyk

## 📐 Architecture

### Monorepo Structure
```
golden_ages/
├── apps/
│   ├── web/          # Next.js 14 web application
│   └── mobile/       # React Native (Expo) mobile app
├── packages/
│   ├── api/          # NestJS backend API
│   ├── db/           # Prisma schema and migrations
│   └── common/       # Shared TypeScript types and utilities
├── infra/            # Docker compose, deployment configs
└── tests/            # E2E and integration tests
```

### Data Flow
1. API Gateway (NestJS/Next backend) → PostgreSQL + Redis → S3
2. Payments handled by Payments service processing webhooks
3. Updates `payments` and `subscriptions` tables

## 🎨 Homepage UI Design

### Design Principles
- Clean, airy layout with soft pastel palette
- Large, readable fonts with high contrast (elderly-friendly)
- Big, accessible CTA buttons
- Responsive design (mobile-first)
- WCAG AA accessibility compliance

### Sections
1. **Hero Section**: Large image + 3 value propositions
   - Trusted carers
   - Flexible packages
   - Emergency support

2. **Feature Cards**: Icons + short bullets
   - Daily consultation
   - Daily helper
   - Medication reminders

3. **Packages Carousel**: Price & features with "View details" and "Buy/Request" CTAs

4. **Testimonials**: Photos & short quotes

5. **Footer**: Quick links + customer support (phone & WhatsApp)

## 🗄️ Database Schema

### Core Tables (PostgreSQL + Prisma)

#### Users
- Both normal users (elderly/family) and admins (flagged by role)
- Fields: id, email, password_hash, name, role, phone, avatar_url, preferences (JSONB), address, created_at, updated_at, is_active, rejected_reason, accepted_at

#### Services
- Service offerings with categories
- Fields: id, title, short_description, long_description, category, duration_minutes, created_at, updated_at

#### Packages
- Subscription packages with pricing
- Fields: id, title, description, price_cents, currency, duration_days, includes (JSONB), is_public, created_at

#### Subscriptions
- User package subscriptions
- Fields: id, user_id, package_id, start_date, end_date, status, auto_renew, created_at

#### Service Requests
- Service delivery requests
- Fields: id, user_id, service_id, date_requested, status, assigned_helper_id, notes, created_at

#### Payments
- Payment transactions
- Fields: id, user_id, subscription_id, amount_cents, currency, payment_provider, provider_payment_id, status, created_at

#### Audit Logs
- Administrative action logs
- Fields: id, actor_user_id, action, entity_type, entity_id, metadata, created_at

## 🔌 API Endpoints (REST)

### Authentication
- `POST /api/auth/register` - Register user
- `POST /api/auth/login` - Login (returns JWT)
- `POST /api/auth/forgot-password` - Password reset request
- `POST /api/auth/reset-password` - Password reset

### User
- `GET /api/users/me` - Get profile
- `PUT /api/users/me` - Update profile/preferences
- `POST /api/users/me/request-acceptance` - Request admin approval

### Admin
- `POST /api/admin/register` - Admin registration (protected)
- `GET /api/admin/users?status=pending` - List pending users
- `POST /api/admin/users/:id/accept` - Accept user (creates 3-month subscription)
- `POST /api/admin/users/:id/reject` - Reject user with reason
- `GET /api/admin/dashboard` - Analytics dashboard
- `GET /api/admin/audit-logs` - Paginated audit logs

### Services & Packages
- `GET /api/services` - List services
- `GET /api/services/:id` - Service detail
- `GET /api/packages` - List packages
- `GET /api/packages/:id` - Package detail
- `POST /api/packages/:id/subscribe` - Create subscription + payment

### Payments
- `POST /api/payments/create-intent` - Create payment intent (server-side)
- `POST /api/payments/webhook` - Payment webhook handler

### Search
- `GET /api/search` - Search services/packages

## 🔄 Business Logic & Flows

### User Registration Flow
1. User registers (unapproved status)
2. User completes profile/preferences
3. User requests approval
4. Admin reviews and decides:
   - **Accept**: Sets `accepted_at`, creates 3-month subscription (90 days), triggers welcome notification
   - **Reject**: Sets `rejected_reason`, `is_active=false`, notifies user with reason

### Subscription Lifecycle
- Initial 3-month package granted on admin acceptance
- User can later choose long-term packages
- Payment required for paid packages
- Webhooks update payment status and activate subscriptions
- Auto-renew handled via Stripe subscriptions or manual charge

### Admin Actions
- All admin actions logged in audit_logs
- Rejection reasons captured (structured + free text)

## 🔒 Security & Compliance

### Must-Have Security Measures
- **Transport**: TLS everywhere (HTTPS), HSTS
- **Passwords**: bcrypt/argon2 with secure cost factor
- **Auth**: JWT with short expirations + refresh tokens OR server sessions with HTTP-only cookies
- **Input Validation**: Server-side validation (class-validator)
- **SQL Injection**: Parameterized queries via ORM
- **XSS**: Escape user inputs, Content Security Policy (CSP)
- **CSRF**: CSRF tokens for cookie-based auth
- **Rate Limiting**: IP + account throttling on auth endpoints
- **Secrets**: Store in vault/ENV (AWS Secrets Manager / GCP Secret Manager)
- **PCI Compliance**: No card details on server (use Stripe Elements / Razorpay checkout)
- **Data Encryption**: Encrypt sensitive fields at rest
- **Access Control**: RBAC (roles: guest, user, admin, superadmin)
- **Audit Logging**: All admin actions logged

### Privacy & Compliance
- GDPR compliance: account deletion, data export
- Local regulations compliance (India: RBI guidance for payments)

## 💳 Payment Integration

### Implementation Notes
- Use provider SDKs (Stripe/Razorpay)
- Create `PaymentIntent` / `Order` from server
- Return client secret to frontend
- Implement webhook endpoint with signature validation
- On successful payment:
  - Mark payment as succeeded
  - Activate subscription
  - Send invoice/receipt notifications

## 📅 Development Plan

### Milestones
1. **Week 0**: Repo setup, CI, infrastructure (DB, Redis, S3 emulation)
2. **Week 1**: Auth, user registration, admin roles, basic pages (Home, Services)
3. **Week 2**: Services & packages CRUD, list/detail pages
4. **Week 3**: Admin dashboard (accept/reject users), subscription creation
5. **Week 4**: Payment integration + webhooks + subscription lifecycle
6. **Week 5**: Mobile app skeleton + auth + package purchase integration
7. **Week 6**: QA, accessibility audit, performance tuning, security hardening, deployment

## 🚀 Getting Started

### Prerequisites
- Node.js 18+
- Docker & Docker Compose
- PostgreSQL 14+
- Redis 7+

### Local Development Setup

1. **Clone the repository**
   ```bash
   git clone <repository-url>
   cd golden_ages
   ```

2. **Start infrastructure services**
   ```bash
   docker-compose -f infra/docker-compose.yml up -d
   ```

3. **Install dependencies**
   ```bash
   npm install
   ```

4. **Set up environment variables**
   ```bash
   cp .env.example .env
   # Edit .env with your configuration
   ```

5. **Run database migrations**
   ```bash
   cd packages/db
   npx prisma migrate dev
   npx prisma generate
   ```

6. **Seed database**
   ```bash
   npx prisma db seed
   ```

7. **Start development servers**
   ```bash
   # Web app
   cd apps/web
   npm run dev

   # API (in another terminal)
   cd apps/api
   npm run start:dev
   ```

### Environment Variables
See `.env.example` for required variables:
- Database connection strings
- Redis connection
- JWT secrets
- Payment provider keys (Stripe/Razorpay)
- S3 credentials
- Email service credentials

## 🧪 Testing

```bash
# Run all tests
npm test

# Run tests with coverage
npm run test:coverage

# Run E2E tests
npm run test:e2e
```

## 📦 Deployment

### Production Deployment
- Containerize with Docker
- Use Kubernetes or Cloud Run / ECS
- Set up CI/CD with GitHub Actions
- Configure production environment variables
- Set up monitoring and logging (Sentry, structured logs)

## 🎯 Optional Features
- Multi-language support (i18n)
- Emergency quick-call button
- Accessibility audit (WCAG AA)
- Analytics integration (Mixpanel/Google Analytics GA4)

## 📝 License
[Specify your license]

## 👥 Contributors
[Your team]

---

**Note**: This is a comprehensive platform for elderly care services. All code should prioritize accessibility, security, and user-friendliness for elderly users and their families.

----------------------------------------------------------------------------------------
netstat -ano | findstr :3001