import mongoose, { Schema, Document } from 'mongoose';

export interface IFavorite extends Document {
  user: mongoose.Types.ObjectId;
  trip: mongoose.Types.ObjectId;
  createdAt: Date;
}

const FavoriteSchema: Schema = new Schema({
  user: { type: Schema.Types.ObjectId, ref: 'User', required: true },
  trip: { type: Schema.Types.ObjectId, ref: 'Trip', required: true }
}, {
  timestamps: { createdAt: true, updatedAt: false }
});

// Ensure a user can only favorite a trip once
FavoriteSchema.index({ user: 1, trip: 1 }, { unique: true });

export default mongoose.model<IFavorite>('Favorite', FavoriteSchema);
