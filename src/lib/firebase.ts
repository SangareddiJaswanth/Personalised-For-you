import { initializeApp } from 'firebase/app';
import { getAuth, signInWithPhoneNumber, RecaptchaVerifier } from 'firebase/auth';

const firebaseConfig = {
  apiKey: process.env.NEXT_PUBLIC_FIREBASE_API_KEY,
  authDomain: process.env.NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN,
  projectId: process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID,
  storageBucket: process.env.NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET,
  messagingSenderId: process.env.NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID,
  appId: process.env.NEXT_PUBLIC_FIREBASE_APP_ID,
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);
export const auth = getAuth(app);

// Setup reCAPTCHA verifier
export const setupRecaptcha = (containerId: string = 'recaptcha-container') => {
  if (!window.recaptchaVerifier) {
    window.recaptchaVerifier = new RecaptchaVerifier(auth, containerId, {
      size: 'invisible',
      callback: (response: any) => {
        console.log('✅ reCAPTCHA solved successfully');
      },
      'expired-callback': () => {
        console.log('❌ reCAPTCHA expired');
      }
    });
  }
  return window.recaptchaVerifier;
};

// Send OTP function - REAL Firebase with FREE tier (10,000 SMS/month) + Mock fallback
export const sendOTP = async (phoneNumber: string) => {
  try {
    console.log('🔄 Setting up Firebase Phone Authentication...');
    console.log('📱 First 10,000 SMS are FREE per month!');

    // Setup reCAPTCHA if not already done
    const recaptchaVerifier = setupRecaptcha();

    // Format phone number
    const formattedPhone = phoneNumber.startsWith('+') ? phoneNumber : `+91${phoneNumber}`;

    console.log('📱 Sending REAL OTP to:', formattedPhone);
    console.log('🔥 Using Firebase project:', process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID);
    console.log('💰 FREE tier: 10,000 SMS/month included');

    // Send REAL OTP using Firebase (will use free tier)
    const confirmationResult = await signInWithPhoneNumber(auth, formattedPhone, recaptchaVerifier);

    console.log('✅ REAL OTP sent successfully via Firebase!');
    console.log('📨 Check your phone for SMS (FREE under 10,000/month)');
    console.log('🎉 Firebase FREE tier active!');

    return confirmationResult;

  } catch (error: any) {
    console.error('❌ Error sending REAL OTP:', error);

    // More detailed error logging
    if (error.code) {
      console.error('🔍 Firebase Error Code:', error.code);
      console.error('📝 Firebase Error Message:', error.message);

      // Handle specific Firebase errors
      if (error.code === 'auth/billing-not-enabled') {
        console.error('💳 BILLING NOT ENABLED - Using MOCK auth for development');
        console.error('   For production: Enable billing in Firebase Console');
        console.error('   1. Go to Firebase Console → Project Settings → Usage and billing');
        console.error('   2. Enable billing with a payment method');
        console.error('   3. Get 10,000 FREE SMS per month!');

        // Return mock confirmation result for development
        return {
          confirm: async (otp: string) => {
            if (otp === '123456') {
              console.log('✅ MOCK OTP verified successfully');
              const formattedPhone = phoneNumber.startsWith('+') ? phoneNumber : `+91${phoneNumber}`;
              return {
                user: {
                  uid: `mock-${phoneNumber}`,
                  phoneNumber: formattedPhone,
                  displayName: `User ${phoneNumber.slice(-4)}`,
                  email: null,
                  photoURL: null,
                  emailVerified: false,
                  isAnonymous: false,
                  metadata: {},
                  providerData: [],
                  refreshToken: 'mock-token',
                  tenantId: null,
                  delete: () => Promise.resolve(),
                  getIdToken: () => Promise.resolve('mock-id-token'),
                  getIdTokenResult: () => Promise.resolve({ token: 'mock-id-token', claims: {}, signInProvider: 'phone', signInSecondFactor: null, issuedAtTime: Date.now().toString(), expirationTime: (Date.now() + 3600000).toString(), authTime: Date.now().toString() }),
                  reload: () => Promise.resolve(),
                  toJSON: () => ({}),
                }
              };
            } else {
              throw new Error('Invalid OTP. Use 123456 for mock auth.');
            }
          }
        };
      } else if (error.code === 'auth/quota-exceeded') {
        console.error('📊 SOLUTION: SMS quota exceeded, wait for monthly reset');
        console.error('   FREE tier resets monthly with 10,000 SMS');
      } else if (error.code === 'auth/invalid-phone-number') {
        console.error('📞 SOLUTION: Check phone number format');
      }
    }

    throw error;
  }
};

// Verify OTP function
export const verifyOTP = async (confirmationResult: any, otp: string) => {
  try {
    const result = await confirmationResult.confirm(otp);
    console.log('OTP verified successfully');
    return result;
  } catch (error) {
    console.error('Error verifying OTP:', error);
    throw error;
  }
};

// Declare global type for recaptcha
declare global {
  interface Window {
    recaptchaVerifier: RecaptchaVerifier;
  }
}