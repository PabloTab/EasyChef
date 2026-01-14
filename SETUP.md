# EasyChef Setup Guide

## Quick Start

1. **Install dependencies:**
   ```bash
   npm install
   ```

2. **Configure Firebase:**
   - Update `src/config/firebase.ts` with your Firebase config
   - Set up Firestore database
   - Enable Email/Password authentication
   - Configure Firestore security rules (see README.md)

3. **Start development:**
   ```bash
   npm start
   ```

## Firebase Setup Details

### 1. Create Firebase Project
- Go to [Firebase Console](https://console.firebase.google.com/)
- Create a new project
- Enable Google Analytics (optional)

### 2. Enable Authentication
- Go to Authentication > Sign-in method
- Enable Email/Password provider

### 3. Create Firestore Database
- Go to Firestore Database
- Create database in production mode (we'll add rules)
- Choose a location

### 4. Set Firestore Security Rules
Copy the rules from README.md to Firestore > Rules

### 5. Create Composite Index
- Go to Firestore > Indexes
- Create index:
  - Collection: `weeklyPlans`
  - Fields: `isPublic` (Ascending), `createdAt` (Descending)
  - Query scope: Collection

### 6. Get Firebase Config
- Go to Project Settings > General
- Scroll to "Your apps"
- Add a web app (if not exists)
- Copy the config object
- Paste into `src/config/firebase.ts`

## Testing the App

1. Start the app: `npm start`
2. Scan QR code with Expo Go (Android) or Camera (iOS)
3. Create an account on the onboarding screen
4. Create your first weekly meal plan
5. Test grocery list generation
6. Test meal prep planning
7. Test community features (make a plan public, browse feed)

## Common Issues

### Firebase Config Error
- Make sure you've replaced the placeholder values in `src/config/firebase.ts`
- Check that your Firebase project is active

### Firestore Permission Denied
- Check your security rules
- Make sure you're authenticated
- Verify the composite index is created

### Navigation Errors
- Make sure all screens are properly imported
- Check that navigation types match

### TypeScript Errors
- Run `npm install` to ensure all types are installed
- Check that Firebase types are compatible
