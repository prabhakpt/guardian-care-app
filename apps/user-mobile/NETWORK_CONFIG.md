# User Mobile App - Network Configuration Guide

## Finding Your Computer's IP Address

To test the user-mobile app on a physical device, you need to update the API base URL with your computer's local IP address.

### Windows (PowerShell or Command Prompt)
```bash
ipconfig
```
Look for "IPv4 Address" under your active network adapter (usually WiFi or Ethernet).

### Mac/Linux
```bash
ifconfig
```
or
```bash
ip addr show
```

## Updating the API Configuration

1. Open `apps/user-mobile/src/services/api.ts`
2. Replace `192.168.56.1` with your computer's IP address on line 7:
   ```typescript
   const API_BASE_URL = __DEV__
       ? 'http://YOUR_IP_ADDRESS:3001'  // Replace YOUR_IP_ADDRESS
       : 'https://your-production-api.com';
   ```

## Important Notes

1. **Same Network**: Your mobile device and computer must be on the same WiFi network
2. **Backend Running**: Make sure the backend API is running on port 3001
3. **Firewall**: Ensure your firewall allows connections on port 3001

## Testing the Connection

1. Start the backend: `cd packages/api && npm run start:dev`
2. Start the mobile app: `cd apps/user-mobile && npm start`
3. Scan the QR code with Expo Go
4. Check the console logs for API requests/responses

## Common Issues

### "Network Error"
- Backend is not running
- Wrong IP address
- Firewall blocking the connection
- Not on the same network

### "Request Timeout"
- Slow network connection
- Backend is overloaded
- Timeout value too low (increased to 30s in api.ts)

### "Invalid Credentials"
- Wrong email/password
- User doesn't exist in database

## API Endpoints Used

- **Login**: `POST /auth/login`
  - Body: `{ email_or_phone: string, password: string }`
  - Response: `{ access_token: string, user: User }`

- **Register**: `POST /auth/register`
  - Body: `{ email: string, password: string, name: string, phone: string, role: string }`
  - Response: `{ id: string, email: string, name: string, ... }`
  - Note: After registration, the app automatically logs in to get the token
