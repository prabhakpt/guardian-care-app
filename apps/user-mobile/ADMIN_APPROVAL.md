# Admin Approval Requirement - Implementation Summary

## Overview
Updated the user registration flow to require admin approval before users can login, matching the desktop application's behavior.

## Changes Made

### Backend (`packages/api/src/auth/auth.service.ts`)

#### 1. **Registration Changes**
- New users are created with `is_active: false` by default
- Registration no longer returns an access token
- Returns a message: "Registration successful! Your account is pending admin approval."

```typescript
// Before
return {
    access_token: this.jwtService.sign(payload),
    user: result,
};

// After
return {
    user: result,
    message: 'Registration successful! Your account is pending admin approval.',
};
```

#### 2. **Login Validation**
- Enhanced error messages to distinguish between:
  - **Pending approval**: "Your account is pending admin approval. Please wait for approval before logging in."
  - **Deactivated account**: "Your account has been deactivated. Please contact support."

```typescript
if (!user.is_active) {
    if (!user.accepted_at) {
        throw new UnauthorizedException('Your account is pending admin approval...');
    }
    throw new UnauthorizedException('Your account has been deactivated...');
}
```

### Mobile App (`apps/user-mobile/`)

#### 1. **AuthContext (`src/contexts/AuthContext.tsx`)**
- Updated `register()` to return response data instead of auto-logging in
- Changed return type from `Promise<void>` to `Promise<any>`
- Removed token storage logic from registration

```typescript
const register = async (data: any, role: string = 'user') => {
    // ... registration logic ...
    return response.data; // Contains user data and message
};
```

#### 2. **RegisterScreen (`src/screens/auth/RegisterScreen.tsx`)**
- Shows approval message after successful registration
- Navigates to login screen instead of auto-login
- Displays backend message to user

```typescript
Alert.alert(
    'Registration Successful!', 
    result.message || 'Your account has been created and is pending admin approval...',
    [{ text: 'OK', onPress: () => navigation.navigate('Login') }]
);
```

## User Flow

### Registration Flow
1. User fills registration form (name, email, phone, password)
2. User submits registration
3. Backend creates user with `is_active: false`
4. Mobile app shows success message with approval notice
5. User is redirected to login screen
6. **User cannot login until admin approves**

### Login Flow (Before Approval)
1. User enters credentials
2. Backend validates credentials (correct)
3. Backend checks `is_active` status (false)
4. Backend checks `accepted_at` (null)
5. Returns error: "Your account is pending admin approval..."
6. User sees error message and cannot proceed

### Login Flow (After Admin Approval)
1. Admin approves user (sets `is_active: true`, `accepted_at: <timestamp>`)
2. User enters credentials
3. Backend validates credentials (correct)
4. Backend checks `is_active` status (true)
5. Backend generates and returns access token
6. User is logged in successfully

## Database Fields Used

From `packages/db/prisma/schema.prisma`:

```prisma
model User {
  // ... other fields ...
  is_active       Boolean   @default(true)   // Changed to false on registration
  accepted_at     DateTime?                   // Set when admin approves
  rejected_reason String?                     // Optional rejection reason
  // ... other fields ...
}
```

## Admin Actions Required

For users to login after registration, an admin must:

1. **View pending users** (where `is_active = false` and `accepted_at IS NULL`)
2. **Approve user**:
   - Set `is_active = true`
   - Set `accepted_at = NOW()`
3. **Or Reject user**:
   - Keep `is_active = false`
   - Set `rejected_reason = "reason text"`

## Testing

### Test Registration
1. Open user-mobile app
2. Go to Register screen
3. Fill in all fields
4. Submit registration
5. **Expected**: Success message with approval notice
6. **Expected**: Redirected to login screen

### Test Login (Before Approval)
1. Try to login with newly registered credentials
2. **Expected**: Error message "Your account is pending admin approval..."

### Test Login (After Approval)
1. Admin approves the user (via admin panel)
2. Try to login with credentials
3. **Expected**: Successful login with token

## API Endpoints

### Register
```
POST /auth/register
Body: {
  "email": "user@example.com",
  "password": "password123",
  "name": "User Name",
  "phone": "1234567890",
  "role": "user"
}

Response (Success):
{
  "user": {
    "id": "...",
    "email": "user@example.com",
    "name": "User Name",
    "is_active": false,
    "accepted_at": null,
    ...
  },
  "message": "Registration successful! Your account is pending admin approval."
}
```

### Login (Pending Approval)
```
POST /auth/login
Body: {
  "email_or_phone": "user@example.com",
  "password": "password123"
}

Response (Error 401):
{
  "statusCode": 401,
  "message": "Your account is pending admin approval. Please wait for approval before logging in."
}
```

### Login (After Approval)
```
POST /auth/login
Body: {
  "email_or_phone": "user@example.com",
  "password": "password123"
}

Response (Success):
{
  "access_token": "eyJhbGc...",
  "user": {
    "id": "...",
    "email": "user@example.com",
    "is_active": true,
    "accepted_at": "2025-12-04T00:00:00.000Z",
    ...
  }
}
```

## Consistency with Desktop App

This implementation now matches the desktop application's behavior:
- ✅ Users register but cannot login immediately
- ✅ Admin approval required before first login
- ✅ Clear error messages for pending approval
- ✅ Distinction between pending and deactivated accounts

## Notes

- The `is_active` field controls whether a user can login
- The `accepted_at` field tracks when admin approved the user
- Users with `is_active: false` and `accepted_at: null` are pending approval
- Users with `is_active: false` and `accepted_at: <date>` were approved but later deactivated
- The `rejected_reason` field can store why a user was rejected (future feature)
