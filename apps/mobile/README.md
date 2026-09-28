# Golden Ages Mobile App

React Native mobile application for the Golden Ages elderly care service platform.

## 🚀 Features

### Authentication
- **Multi-role Login**: Separate login flows for Users, Providers, and Admins
- **User Registration**: Complete registration with profile details
- **Provider Registration**: Company registration with contact details
- **Password Reset**: Forgot password functionality
- **Secure Storage**: JWT tokens stored securely using Expo SecureStore

### User Features
- **Dashboard**: Overview of service requests and quick actions
- **Service Booking**: 
  - On-demand service (same-day booking)
  - Pre-booking service (schedule for future dates)
- **Service Request Tracking**: View all service requests with status
- **Settings**: Update profile, change password, account management

### Provider Features
- **Dashboard**: Overview of service persons and statistics
- **Service Persons Management**:
  - View all service persons
  - Add new service persons with complete details
  - Activate/deactivate service persons
  - Track service types and assignments

### Admin Features
- **Dashboard**: Comprehensive statistics and management overview
- **User Management**:
  - View pending, active, and all users
  - Approve user registrations
  - Reject users with reasons
- **Services Management**: View and manage all available services

## 📱 Tech Stack

- **Framework**: React Native with Expo
- **Navigation**: React Navigation (Native Stack)
- **State Management**: React Context API
- **API Client**: Axios
- **Secure Storage**: Expo SecureStore
- **UI**: Custom components with beautiful gradients and animations
- **TypeScript**: Full TypeScript support

## 🛠️ Setup Instructions

### Prerequisites
- Node.js 18+
- Expo CLI
- iOS Simulator (for iOS development) or Android Emulator (for Android development)

### Installation

1. **Navigate to mobile directory**
   ```bash
   cd apps/mobile
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Configure API endpoint**
   Update the API base URL in `src/services/api.ts`:
   ```typescript
   const API_BASE_URL = __DEV__ 
     ? 'http://localhost:3000' // Your local backend
     : 'https://your-production-api.com';
   ```

4. **Start the development server**
   ```bash
   npm start
   ```

5. **Run on device/emulator**
   - Press `a` for Android
   - Press `i` for iOS
   - Scan QR code with Expo Go app on your phone

## 📂 Project Structure

```
apps/mobile/
├── src/
│   ├── contexts/
│   │   └── AuthContext.tsx          # Authentication context
│   ├── navigation/
│   │   └── AppNavigator.tsx         # Main navigation setup
│   ├── screens/
│   │   ├── auth/                    # Authentication screens
│   │   │   ├── WelcomeScreen.tsx
│   │   │   ├── UserLoginScreen.tsx
│   │   │   ├── UserRegisterScreen.tsx
│   │   │   ├── AdminLoginScreen.tsx
│   │   │   ├── ProviderLoginScreen.tsx
│   │   │   ├── ProviderRegisterScreen.tsx
│   │   │   └── ForgotPasswordScreen.tsx
│   │   ├── user/                    # User screens
│   │   │   ├── UserDashboardScreen.tsx
│   │   │   ├── UserServicesScreen.tsx
│   │   │   ├── UserServiceRequestScreen.tsx
│   │   │   └── UserSettingsScreen.tsx
│   │   ├── provider/                # Provider screens
│   │   │   ├── ProviderDashboardScreen.tsx
│   │   │   ├── ServicePersonsScreen.tsx
│   │   │   └── AddServicePersonScreen.tsx
│   │   └── admin/                   # Admin screens
│   │       ├── AdminDashboardScreen.tsx
│   │       ├── AdminUserManagementScreen.tsx
│   │       └── AdminServicesScreen.tsx
│   └── services/
│       └── api.ts                   # API client configuration
├── App.js                           # Main app entry point
├── package.json
└── README.md
```

## 🎨 Design Features

- **Beautiful Gradients**: Eye-catching gradient backgrounds
- **Modern UI**: Clean, professional interface
- **Responsive Design**: Works on all screen sizes
- **Smooth Animations**: Polished user experience
- **Role-based Theming**: Different color schemes for different roles
  - Users: Purple theme
  - Providers: Green theme
  - Admins: Red theme

## 🔐 Authentication Flow

1. User opens the app and sees the Welcome screen
2. User selects their role (User/Provider/Admin)
3. User logs in or registers
4. JWT token is stored securely
5. User is redirected to their role-specific dashboard
6. Token is automatically included in all API requests

## 📱 Screens Overview

### Welcome Screen
- Beautiful gradient background
- Feature highlights
- Role selection buttons

### User Dashboard
- Service request statistics
- Quick action buttons
- Emergency support button

### Provider Dashboard
- Service persons statistics
- Management quick actions
- Information panel

### Admin Dashboard
- Comprehensive statistics
- User management access
- Services management access

## 🚀 Building for Production

### Android
```bash
expo build:android
```

### iOS
```bash
expo build:ios
```

## 🔧 Configuration

### API Endpoints
All API endpoints are configured in `src/services/api.ts`. The app automatically uses:
- `http://localhost:3000` for development
- Production URL for release builds

### Environment Variables
Create a `.env` file in the mobile directory:
```
API_BASE_URL=http://localhost:3000
```

## 📝 Testing

### Test Credentials

**Admin:**
- Email: `admin@test.com`
- Password: `AdminPassword123!`

**User/Provider:**
- Register through the app

## 🐛 Troubleshooting

### Common Issues

1. **Cannot connect to backend**
   - Ensure backend is running on `http://localhost:3000`
   - For physical devices, use your computer's IP address instead of localhost

2. **Expo Go not connecting**
   - Ensure your phone and computer are on the same network
   - Try restarting the Expo development server

3. **Dependencies not installing**
   - Clear npm cache: `npm cache clean --force`
   - Delete `node_modules` and reinstall: `rm -rf node_modules && npm install`

## 📄 License

Part of the Golden Ages project.

## 👥 Support

For issues and questions, please contact the development team.
