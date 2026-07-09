import mongoose, { Schema, Document } from 'mongoose';

export interface IUser extends Document {
  firebaseId: string;
  email: string;
  name: string;
  photoURL?: string;
  role: 'user' | 'admin';
  preferences: {
    darkMode: boolean;
    dietary: string;
    interests: string[];
    defaultCurrency: string;
  };
  createdAt: Date;
  updatedAt: Date;
}

const UserSchema: Schema = new Schema({
  firebaseId: { type: String, required: true, unique: true, index: true },
  email: { type: String, required: true, unique: true },
  name: { type: String, required: true },
  photoURL: { type: String },
  role: { type: String, enum: ['user', 'admin'], default: 'user' },
  preferences: {
    darkMode: { type: Boolean, default: false },
    dietary: { type: String, default: 'None' },
    interests: { type: [String], default: [] },
    defaultCurrency: { type: String, default: 'INR' }
  }
}, {
  timestamps: true
});

export default mongoose.model<IUser>('User', UserSchema);
