import { Request, Response, NextFunction } from 'express';
import { admin, isMockAuth } from '../config/firebase';
import User, { IUser } from '../models/User';

export interface AuthenticatedRequest extends Request {
  user?: IUser;
  firebaseUser?: {
    uid: string;
    email?: string;
    name?: string;
    picture?: string;
  };
}

export const requireAuth = async (
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    let uid = '';
    let email = '';
    let name = '';
    let photoURL = '';

    if (isMockAuth) {
      // In Mock Auth, we bypass verification and check headers or default to a mock profile
      const mockUid = (req.headers['x-mock-uid'] as string) || 'mock-user-123';
      const mockEmail = (req.headers['x-mock-email'] as string) || 'testtraveler@example.com';
      const mockName = (req.headers['x-mock-name'] as string) || 'Alex Traveler';
      const mockPhoto = (req.headers['x-mock-photo'] as string) || 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&w=150&h=150&q=80';

      uid = mockUid;
      email = mockEmail;
      name = mockName;
      photoURL = mockPhoto;

      req.firebaseUser = { uid, email, name, picture: photoURL };
    } else {
      const authHeader = req.headers.authorization;
      if (!authHeader || !authHeader.startsWith('Bearer ')) {
        res.status(401).json({ success: false, message: 'Unauthorized: Missing or invalid token format' });
        return;
      }

      const token = authHeader.split('Bearer ')[1];
      const decodedToken = await admin.auth().verifyIdToken(token);

      uid = decodedToken.uid;
      email = decodedToken.email || '';
      name = (decodedToken.name as string) || email.split('@')[0];
      photoURL = (decodedToken.picture as string) || '';

      req.firebaseUser = {
        uid,
        email,
        name,
        picture: photoURL,
      };
    }

    // Sync user with MongoDB database
    let mongoUser = await User.findOne({ firebaseId: uid });

    if (!mongoUser) {
      console.log(`[Auth] Creating new MongoDB User document for Firebase UID: ${uid}`);
      mongoUser = await User.create({
        firebaseId: uid,
        email,
        name,
        photoURL,
        role: email.endsWith('@aitripplanner.com') ? 'admin' : 'user', // simple admin logic
        preferences: {
          darkMode: false,
          dietary: 'None',
          interests: [],
          defaultCurrency: 'INR'
        }
      });
    } else {
      // Optionally update name/photoURL if it changed in auth provider
      if (mongoUser.name !== name || mongoUser.photoURL !== photoURL) {
        mongoUser.name = name;
        mongoUser.photoURL = photoURL;
        await mongoUser.save();
      }
    }

    req.user = mongoUser;
    next();
  } catch (error) {
    console.error('[AuthMiddleware Error]:', error);
    res.status(401).json({
      success: false,
      message: 'Unauthorized: Authentication token is invalid or expired',
      error: (error as Error).message,
    });
  }
};

export const requireAdmin = async (
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction
): Promise<void> => {
  if (!req.user || req.user.role !== 'admin') {
    res.status(403).json({ success: false, message: 'Forbidden: Admin access only' });
    return;
  }
  next();
};
