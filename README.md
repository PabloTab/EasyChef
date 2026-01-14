# EasyChef - Weekly Meal Planning App

A cross-platform mobile app (iOS + Android) for meal planning with strong community features.

## Features

- **Weekly Meal Planning**: Create and manage weekly meal plans with breakfast, lunch, and dinner
- **Grocery List Generation**: Automatically generate consolidated grocery lists from your meal plans
- **Meal Prep Instructions**: Get meal prep suggestions based on your weekly plan
- **Community Feed**: Share your weekly plans and discover plans from other users
- **Copy & Remix**: Copy community plans and remix them for your household size

## Tech Stack

- **React Native** with **Expo** (v50)
- **TypeScript** for type safety
- **Firebase** (Firestore + Authentication) for backend
- **React Navigation** for navigation
- **Expo Vector Icons** for icons

## Setup Instructions

### Prerequisites

- Node.js (v16 or higher)
- npm or yarn
- Expo CLI (install globally: `npm install -g expo-cli`)
- Firebase account (for backend)

### Installation

1. **Install dependencies:**
   ```bash
   npm install
   ```

2. **Set up Firebase:**
   - Create a Firebase project at [Firebase Console](https://console.firebase.google.com/)
   - Enable Authentication (Email/Password)
   - Create a Firestore database
   - Get your Firebase config from Project Settings > General > Your apps
   - Update `src/config/firebase.ts` with your Firebase configuration:
     ```typescript
     const firebaseConfig = {
       apiKey: "your-api-key",
       authDomain: "your-project.firebaseapp.com",
       projectId: "your-project-id",
       storageBucket: "your-project.appspot.com",
       messagingSenderId: "123456789",
       appId: "your-app-id"
     };
     ```

3. **Set up Firestore Security Rules:**
   ```
   rules_version = '2';
   service cloud.firestore {
     match /databases/{database}/documents {
       match /users/{userId} {
         allow read, write: if request.auth != null && request.auth.uid == userId;
       }
       match /weeklyPlans/{planId} {
         allow read: if resource.data.isPublic == true || request.auth != null && resource.data.userId == request.auth.uid;
         allow create: if request.auth != null;
         allow update, delete: if request.auth != null && resource.data.userId == request.auth.uid;
       }
     }
   }
   ```

4. **Create Firestore Indexes:**
   - Go to Firestore > Indexes
   - Create a composite index for `weeklyPlans` collection:
     - Fields: `isPublic` (Ascending), `createdAt` (Descending)
     - Query scope: Collection

5. **Start the development server:**
   ```bash
   npm start
   ```

6. **Run on your device:**
   - **iOS**: Press `i` in the terminal or scan QR code with Camera app
   - **Android**: Press `a` in the terminal or scan QR code with Expo Go app
   - **Web**: Press `w` in the terminal

## Project Structure

```
EasyChef/
├── src/
│   ├── components/          # Reusable components
│   │   └── MealCard.tsx
│   ├── config/              # Configuration files
│   │   └── firebase.ts
│   ├── context/             # React Context providers
│   │   └── AppContext.tsx
│   ├── navigation/          # Navigation setup
│   │   ├── AppNavigator.tsx
│   │   └── types.ts
│   ├── screens/             # Screen components
│   │   ├── OnboardingScreen.tsx
│   │   ├── WeeklyPlannerScreen.tsx
│   │   ├── GroceryListScreen.tsx
│   │   ├── MealPrepScreen.tsx
│   │   ├── CommunityFeedScreen.tsx
│   │   └── PlanDetailScreen.tsx
│   ├── services/            # API services
│   │   ├── authService.ts
│   │   └── planService.ts
│   ├── types/               # TypeScript type definitions
│   │   └── index.ts
│   └── utils/               # Utility functions
│       └── planUtils.ts
├── App.tsx                  # Root component
├── app.json                 # Expo configuration
├── package.json
└── tsconfig.json
```

## Core Data Models

- **User**: Household size, budget range, dietary preferences
- **WeeklyPlan**: Complete weekly meal plan with meals by day
- **Meal**: Individual meal with ingredients, prep time, servings
- **GroceryItem**: Consolidated grocery items grouped by category
- **MealPrepStep**: Meal prep instructions with storage suggestions

## Key Features Implementation

### Weekly Meal Planning
- Calendar view showing 7 days
- Add meals manually for breakfast, lunch, dinner
- Duplicate meals across days
- Edit servings per meal
- Display total weekly cost and prep time

### Grocery List Generation
- Automatically consolidates ingredients from all meals
- Groups by category (produce, meat, dairy, pantry, etc.)
- Adjusts quantities based on household size
- Checkbox interaction for shopping

### Meal Prep Planning
- Generated only when user requests it
- Identifies batch cooking opportunities
- Provides storage suggestions (fridge/freezer)
- Estimates total prep time

### Community Features
- Share weekly plans publicly
- Browse community feed
- Like and comment on plans
- Copy plans to your planner
- Remix plans (adjust servings, budget, etc.)

## Development Notes

- The app uses Firebase Authentication for user management
- All data is stored in Firestore
- Plans can be public (shared) or private
- Grocery lists and meal prep plans are generated on-demand
- The app is optimized for weekly meal planning habits

## MVP Scope

✅ Included:
- User authentication
- Weekly meal planning
- Grocery list generation
- Meal prep suggestions
- Community feed
- Plan sharing and copying

❌ Not included (future features):
- Payments
- Live grocery pricing
- Nutrition tracking
- Recipe discovery feed
- Social login (currently email/password only)

## License

Private - All rights reserved
