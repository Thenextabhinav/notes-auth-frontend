// Firebase configuration and initialization
import { initializeApp, FirebaseApp } from 'firebase/app';
import { getAuth, GoogleAuthProvider, signInWithPopup, signOut, Auth } from 'firebase/auth';

// Firebase configuration
const firebaseConfig = {
  apiKey: import.meta.env.VITE_FIREBASE_API_KEY,
  authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN,
  projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID,
  storageBucket: import.meta.env.VITE_FIREBASE_STORAGE_BUCKET,
  messagingSenderId: import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID,
  appId: import.meta.env.VITE_FIREBASE_APP_ID,
};

// Demo configuration for development
const demoConfig = {
  apiKey: "demo-api-key",
  authDomain: "demo-project.firebaseapp.com",
  projectId: "demo-project",
  storageBucket: "demo-project.appspot.com",
  messagingSenderId: "123456789012",
  appId: "1:123456789012:web:demo123456789012345",
};

// Use production config if available, otherwise warn
const hasRequiredConfig = import.meta.env.VITE_FIREBASE_API_KEY && 
                         import.meta.env.VITE_FIREBASE_PROJECT_ID &&
                         !import.meta.env.VITE_FIREBASE_API_KEY.includes('Demo') &&
                         !import.meta.env.VITE_FIREBASE_API_KEY.includes('Your');

const isProduction = import.meta.env.VITE_DEMO_MODE !== 'true' && hasRequiredConfig;

if (!isProduction) {
  console.warn('🚨 Using demo Firebase config. Update your .env file with real Firebase credentials for Google Auth.');
} else {
  console.log('✅ Using production Firebase configuration');
}

const config = hasRequiredConfig ? firebaseConfig : demoConfig;

// Initialize Firebase
let app: FirebaseApp | null = null;
let auth: Auth | null = null;
let googleProvider: GoogleAuthProvider | null = null;

try {
  app = initializeApp(config);
  auth = getAuth(app);
  googleProvider = new GoogleAuthProvider();
  
  // Configure Google provider
  googleProvider.addScope('email');
  googleProvider.addScope('profile');
  googleProvider.setCustomParameters({
    prompt: 'select_account'
  });
  
  console.log('Firebase initialized successfully', isProduction ? '(Production Mode)' : '(Demo Mode)');
} catch (error) {
  console.warn('Firebase initialization failed, using demo mode:', (error as Error).message);
  // Fallback for demo mode
  auth = null;
  googleProvider = null;
}

// Google Sign In function
export const signInWithGoogle = async (): Promise<any> => {
  if (!isProduction || !auth || !googleProvider) {
    // Demo mode - return mock user data
    const mockUser = {
      uid: `demo_${Date.now()}`,
      email: 'demo@example.com',
      displayName: 'Demo User',
      photoURL: 'https://via.placeholder.com/150?text=Demo',
      providerId: 'google.com',
      accessToken: `demo_token_${Date.now()}`
    };
    
    console.log('🔐 Demo Google Sign In:', mockUser);
    return {
      user: mockUser,
      providerId: 'google.com',
      _tokenResponse: {
        idToken: `demo_id_token_${Date.now()}`,
        accessToken: mockUser.accessToken,
      }
    };
  }

  try {
    const result = await signInWithPopup(auth, googleProvider);
    console.log('✅ Google Sign In successful:', result.user);
    return result;
  } catch (error) {
    console.error('Google Sign In error:', error);
    throw new Error(`Google Sign In failed: ${(error as Error).message}`);
  }
};

// Sign out function
export const signOutUser = async (): Promise<void> => {
  if (!isProduction || !auth) {
    console.log('🔐 Demo Sign Out');
    return Promise.resolve();
  }

  try {
    await signOut(auth);
    console.log('✅ User signed out successfully');
  } catch (error) {
    console.error('❌ Sign out error:', error);
    throw new Error(`Sign out failed: ${(error as Error).message}`);
  }
};

// Get current user
export const getCurrentUser = () => {
  if (!isProduction || !auth) {
    return null;
  }
  return auth.currentUser;
};

// Auth state observer
export const onAuthStateChanged = (callback: (user: any) => void) => {
  if (!isProduction || !auth) {
    // In demo mode, immediately call callback with null
    callback(null);
    return () => {}; // Return empty unsubscribe function
  }

  return auth.onAuthStateChanged(callback);
};

export { auth, googleProvider, isProduction };
export default app;
