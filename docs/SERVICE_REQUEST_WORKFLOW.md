# Service Request Workflow Implementation Plan

## Overview
This document outlines the implementation of the User → Service Provider → Admin integration workflow for service requests.

## Workflow Steps

### 1. User Submits Service Request
**Current Status**: ✅ Implemented
- User navigates to `/user/dashboard/services`
- Selects service type and booking details
- Submits request with status `'requested'`

### 2. Notify Service Providers
**Status**: 🔄 To Be Implemented

#### Requirements:
- When a service request is created, send notifications to all active service providers
- Notification should contain ONLY:
  - User name
  - Location (address)
  - Expected service type

#### Implementation Steps:

##### A. Update Database Schema
Add a new table for provider notifications:

```prisma
model ProviderNotification {
  id                String          @id @default(uuid())
  provider_id       String
  service_request_id String
  user_name         String
  user_location     String
  service_type      String
  status            String          @default("pending") // pending, accepted, rejected, expired
  created_at        DateTime        @default(now())
  responded_at      DateTime?
  
  provider          ServiceProvider @relation(fields: [provider_id], references: [id], onDelete: Cascade)
  service_request   ServiceRequest  @relation(fields: [service_request_id], references: [id], onDelete: Cascade)
  
  @@map("provider_notifications")
}
```

Update ServiceRequest model to add relation:
```prisma
model ServiceRequest {
  // ... existing fields
  provider_notifications ProviderNotification[]
}
```

##### B. Create Notification API Endpoint
**File**: `apps/web/src/app/api/provider-notifications/route.ts`

```typescript
// POST /api/provider-notifications
// Creates notifications for all active providers when a service request is created

export async function POST(request: NextRequest) {
  // 1. Get service request details
  // 2. Find all active service providers
  // 3. Create notification records for each provider
  // 4. Send push notifications (optional - for mobile apps)
  // 5. Return success
}

// GET /api/provider-notifications
// Get all notifications for a specific provider (authenticated)

export async function GET(request: NextRequest) {
  // 1. Verify provider authentication
  // 2. Get provider_id from token
  // 3. Fetch all notifications for this provider
  // 4. Return notifications with status
}
```

##### C. Update Service Request Creation
**File**: `apps/web/src/app/api/service-requests/route.ts`

Modify the POST handler to create notifications after creating the service request:

```typescript
// After creating service request
const serviceRequest = await prisma.serviceRequest.create({...});

// Create notifications for all active providers
await createProviderNotifications(serviceRequest.id, {
  user_name: user.name,
  user_location: user.address,
  service_type: service.title
});
```

### 3. Service Provider Views and Accepts Request
**Status**: 🔄 To Be Implemented

#### Requirements:
- Provider sees list of pending service requests
- Provider can view limited information (name, location, service type)
- Provider can accept or reject the request

#### Implementation Steps:

##### A. Provider Dashboard Page
**File**: `apps/web/src/app/provider/notifications/page.tsx`

Create a new page showing:
- List of pending notifications
- Accept/Reject buttons
- Limited user information (name, location, service type only)

##### B. Provider Response API
**File**: `apps/web/src/app/api/provider-notifications/[id]/respond/route.ts`

```typescript
// PUT /api/provider-notifications/:id/respond
// Provider accepts or rejects a service request

export async function PUT(request: NextRequest) {
  // 1. Verify provider authentication
  // 2. Get notification ID and response (accept/reject)
  // 3. Update notification status
  // 4. If accepted, update service_request status to 'provider_accepted'
  // 5. If rejected, just update notification status
  // 6. Return success
}
```

### 4. Admin Reviews and Assigns Helper
**Status**: ✅ Partially Implemented (View), 🔄 Assignment Pending

#### Requirements:
- Admin sees all service requests with provider acceptance status
- Admin can review request details
- Admin assigns a helper (service person) to the request
- Helper details become visible after admin assignment

#### Implementation Steps:

##### A. Update Service Request Status Flow
Add new status values:
- `'requested'` - Initial user request
- `'provider_accepted'` - Provider has accepted
- `'admin_approved'` - Admin has reviewed and approved
- `'assigned'` - Helper has been assigned
- `'in_progress'` - Service is being delivered
- `'completed'` - Service completed
- `'rejected'` - Rejected by admin
- `'cancelled'` - Cancelled by user

##### B. Admin Assignment API
**File**: `apps/web/src/app/api/admin/service-requests/[id]/assign/route.ts`

```typescript
// PUT /api/admin/service-requests/:id/assign
// Admin assigns a helper to a service request

export async function PUT(request: NextRequest) {
  // 1. Verify admin authentication
  // 2. Get service_request_id and helper_id
  // 3. Update service_request with assigned_helper_id
  // 4. Update status to 'assigned'
  // 5. Send notification to user (optional)
  // 6. Send notification to helper (optional)
  // 7. Return updated service request
}
```

##### C. Update Admin Service Requests Page
**File**: `apps/web/src/app/admin/service-requests/page.tsx`

Add functionality to:
- Show provider acceptance status
- Assign helper from dropdown of available helpers
- Update request status

### 5. Helper Details Visibility
**Status**: 🔄 To Be Implemented

#### Requirements:
- Helper details are NOT visible to user until admin assigns
- After assignment, user can see helper information

#### Implementation:
- Already handled in current schema
- `assigned_helper_id` is null until admin assigns
- Frontend only shows helper details when `assigned_helper` exists

## Database Migration Steps

1. Create migration file:
```bash
cd packages/db
npx prisma migrate dev --name add_provider_notifications
```

2. Update schema.prisma with ProviderNotification model

3. Run migration:
```bash
npx prisma migrate deploy
```

4. Generate Prisma client:
```bash
npx prisma generate
```

## API Endpoints Summary

### New Endpoints to Create:

1. **POST /api/provider-notifications**
   - Create notifications for providers
   - Called automatically when service request is created

2. **GET /api/provider-notifications**
   - Get all notifications for authenticated provider
   - Used in provider dashboard

3. **PUT /api/provider-notifications/:id/respond**
   - Provider accepts/rejects a request
   - Updates notification and service request status

4. **PUT /api/admin/service-requests/:id/assign**
   - Admin assigns helper to request
   - Updates service request with helper details

5. **GET /api/admin/service-requests/:id/available-helpers**
   - Get list of available helpers for assignment
   - Filtered by service type if needed

## Frontend Pages to Create/Update

### New Pages:
1. `/provider/notifications` - Provider notification dashboard
2. `/provider/requests` - Provider's accepted requests

### Pages to Update:
1. ✅ `/admin/service-requests` - Add assignment functionality
2. `/user/dashboard/services` - Show assigned helper details

## Testing Checklist

- [ ] User can create service request
- [ ] Service request creates notifications for all providers
- [ ] Provider can view notifications with limited info
- [ ] Provider can accept/reject requests
- [ ] Admin can see provider acceptance status
- [ ] Admin can assign helper to accepted requests
- [ ] User can see helper details after assignment
- [ ] User cannot see helper details before assignment
- [ ] Status transitions work correctly
- [ ] Notifications are properly filtered by provider

## Security Considerations

1. **Data Privacy**:
   - Providers only see: name, location, service type
   - Full user details (phone, email, etc.) only visible to admin
   - Helper details only visible after admin assignment

2. **Authorization**:
   - Verify provider authentication for notification endpoints
   - Verify admin authentication for assignment endpoints
   - Ensure users can only see their own requests

3. **Validation**:
   - Validate helper availability before assignment
   - Validate service type matches provider capabilities
   - Prevent duplicate acceptances

## Timeline Estimate

- Database schema updates: 1 hour
- Provider notification system: 4 hours
- Provider dashboard: 3 hours
- Admin assignment functionality: 3 hours
- Testing and bug fixes: 2 hours

**Total**: ~13 hours

## Next Steps

1. Review and approve this implementation plan
2. Create database migration for ProviderNotification
3. Implement provider notification API endpoints
4. Create provider dashboard pages
5. Add admin assignment functionality
6. Test complete workflow
7. Deploy to production
