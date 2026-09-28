# User-Mobile Login & Registration Fix - Summary

## Issues Fixed

### 1. **API Endpoint Mismatch**
- **Problem**: Mobile app was calling `/api/auth/login` and `/api/auth/register`, but backend was mounted at `/auth`
- **Solution**: Updated all API endpoints in `AuthContext.tsx` to use `/auth/*` instead of `/api/auth/*`

### 2. **Login Response Format Mismatch**
- **Problem**: Backend returns `access_token`, but mobile app expected `token`
- **Solution**: Updated login handler to accept both formats: `response.data.access_token || response.data.token`

### 3. **Registration Token Missing**
- **Problem**: Backend's register endpoint didn't return a token, requiring a separate login call
- **Solution**: 
  - Updated backend `auth.service.ts` to return both `access_token` and `user` data after registration
  - Updated mobile app to handle the token directly from registration response

### 4. **Role Parameter Required**
- **Problem**: `login()` and `register()` functions required a `role` parameter, but screens weren't passing it
- **Solution**: Made `role` parameter optional with default value `'user'` in both functions

### 5. **Poor Error Handling**
- **Problem**: Generic error messages made debugging difficult
- **Solution**: 
  - Added detailed logging in API interceptors
  - Added specific error handling for network issues, timeouts, and auth failures
  - Increased timeout from 10s to 30s for slower mobile networks

## Files Modified

### Backend (`packages/api`)
1. **`src/auth/auth.service.ts`**
   - Updated `register()` method to return `access_token` along with user data
   - Now consistent with login response format

### Mobile App (`apps/user-mobile`)
1. **`src/services/api.ts`**
   - Increased timeout to 30 seconds
   - Enhanced request/response interceptors with detailed logging
   - Added specific error handling for network issues

2. **`src/contexts/AuthContext.tsx`**
   - Made `role` parameter optional (defaults to `'user'`)
   - Fixed API endpoints (removed `/api` prefix)
   - Updated login to handle both `access_token` and `token` formats
   - Updated register to use token from response directly
   - Added better error logging

## Testing Instructions

### 1. Update Network Configuration
1. Find your computer's IP address:
   - Windows: `ipconfig`
   - Mac/Linux: `ifconfig` or `ip addr show`
2. Update `apps/user-mobile/src/services/api.ts` line 7 with your IP
3. Ensure mobile device and computer are on the same WiFi network

### 2. Start Backend
```bash
cd packages/api
npm run start:dev
```
Backend should be running on `http://localhost:3001`

### 3. Start Mobile App
```bash
cd apps/user-mobile
npm start
```

### 4. Test on Device
1. Open Expo Go on your mobile device
2. Scan the QR code
3. Try the following:
   - **Login**: Use existing credentials (e.g., `user3@gmail.com` / `password123`)
   - **Register**: Create a new account with email, name, phone, and password

### 5. Check Logs
Monitor the terminal for API request/response logs:
- `API Request: POST /auth/login`
- `API Response: /auth/login - Status: 200`
- Any errors will show detailed messages

## Expected Behavior

### Login Flow
1. User enters email/password
2. App sends POST to `/auth/login`
3. Backend validates credentials
4. Backend returns `{ access_token: "...", user: {...} }`
5. App stores token and user data in SecureStore
6. User is logged in and redirected to home screen

### Registration Flow
1. User enters name, email, phone, password
2. App sends POST to `/auth/register`
3. Backend creates user account
4. Backend returns `{ access_token: "...", user: {...} }`
5. App stores token and user data in SecureStore
6. User is automatically logged in and redirected to home screen

## Common Issues & Solutions

### "Network Error"
- ✅ Check backend is running: `curl http://localhost:3001`
- ✅ Verify IP address in `api.ts` matches your computer
- ✅ Ensure both devices on same WiFi
- ✅ Check firewall allows port 3001

### "Request Timeout"
- ✅ Timeout increased to 30s
- ✅ Check network speed
- ✅ Restart backend if overloaded

### "Invalid Credentials"
- ✅ Check user exists in database
- ✅ Verify password is correct
- ✅ Check console logs for detailed error

### "Registration Failed"
- ✅ Email might already exist
- ✅ Check all required fields are filled
- ✅ Check backend logs for validation errors

## API Endpoints Reference

### Login
```
POST /auth/login
Body: {
  "email_or_phone": "user@example.com",
  "password": "password123"
}
Response: {
  "access_token": "eyJhbGc...",
  "user": {
    "id": "...",
    "email": "user@example.com",
    "name": "User Name",
    "role": "user",
    ...
  }
}
```

### Register
```
POST /auth/register
Body: {
  "email": "newuser@example.com",
  "password": "password123",
  "name": "New User",
  "phone": "1234567890",
  "role": "user"
}
Response: {
  "access_token": "eyJhbGc...",
  "user": {
    "id": "...",
    "email": "newuser@example.com",
    "name": "New User",
    "role": "user",
    ...
  }
}
```

## Next Steps

1. Test login with existing user
2. Test registration with new user
3. Verify token is stored correctly
4. Check that user stays logged in after app restart
5. Test logout functionality

## Notes

- All passwords are hashed with bcrypt before storage
- Tokens are JWT tokens signed with the backend's secret
- Tokens are stored securely using Expo SecureStore
- The app automatically adds `Authorization: Bearer <token>` header to all authenticated requests
