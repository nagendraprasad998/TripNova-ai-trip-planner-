import * as admin from 'firebase-admin';

let firebaseApp: admin.app.App | null = null;
let isMockAuth = false;

try {
  const projectId = process.env.FIREBASE_PROJECT_ID;
  const clientEmail = process.env.FIREBASE_CLIENT_EMAIL;
  // Handle newlines in private key
  const privateKey = process.env.FIREBASE_PRIVATE_KEY
    ? process.env.FIREBASE_PRIVATE_KEY.replace(/\\n/g, '\n')
    : undefined;

  if (projectId === 'mock-firebase-project' || !projectId || !clientEmail || !privateKey) {
    console.log('[Auth] Firebase credentials not fully configured or set to mock. Running Auth in Mock/Bypass mode.');
    isMockAuth = true;
  } else {
    firebaseApp = admin.initializeApp({
      credential: admin.credential.cert({
        projectId,
        clientEmail,
        privateKey,
      }),
    });
    console.log('[Auth] Firebase Admin SDK successfully initialized.');
  }
} catch (error) {
  console.error('[Auth] Error initializing Firebase Admin SDK:', (error as Error).message);
  console.log('[Auth] Falling back to Mock Auth mode.');
  isMockAuth = true;
}

export { admin, firebaseApp, isMockAuth };
