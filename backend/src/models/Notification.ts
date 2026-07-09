import mongoose, { Schema, Document } from 'mongoose';

export interface INotification extends Document {
  user: mongoose.Types.ObjectId;
  title: string;
  message: string;
  read: boolean;
  type: 'reminder' | 'system' | 'trip';
  createdAt: Date;
}

const NotificationSchema: Schema = new Schema({
  user: { type: Schema.Types.ObjectId, ref: 'User', required: true, index: true },
  title: { type: String, required: true },
  message: { type: String, required: true },
  read: { type: Boolean, default: false },
  type: { type: String, enum: ['reminder', 'system', 'trip'], default: 'trip' }
}, {
  timestamps: { createdAt: true, updatedAt: false }
});

export default mongoose.model<INotification>('Notification', NotificationSchema);
