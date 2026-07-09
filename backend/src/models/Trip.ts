import mongoose, { Schema, Document } from 'mongoose';

export interface IExpense {
  title: string;
  amount: number;
  category: 'Accommodation' | 'Food' | 'Transport' | 'Activities' | 'Shopping' | 'Other';
  date: Date;
}

export interface IJournalEntry {
  dayIndex: number;
  title: string;
  content: string;
  date: Date;
}

export interface ITrip extends Document {
  user: mongoose.Types.ObjectId;
  destination: string;
  startDate: Date;
  endDate: Date;
  duration: number;
  budgetLimit: number;
  travelers: string;
  transportation: string;
  dietaryPreference: string;
  hotelType: string;
  adventureLevel: string;
  interests: string[];
  specialRequirements?: string;
  
  // AI-Generated Data fields
  itinerary: Array<{
    day: number;
    theme: string;
    activities: Array<{
      time: string;
      activityName: string;
      description: string;
      cost: number;
      durationMinutes: number;
      googleMapsLink: string;
      location: string;
    }>;
  }>;
  
  hotels: Array<{
    name: string;
    description: string;
    estimatedCostPerNight: number;
    rating: number;
    address: string;
    googleMapsLink: string;
    image: string;
  }>;
  
  restaurants: Array<{
    name: string;
    description: string;
    cuisineType: string;
    priceRange: string;
    address: string;
    googleMapsLink: string;
  }>;
  
  packingList: string[];
  weatherInfo: {
    averageTemp: string;
    conditions: string;
    rainProbability: string;
    tips: string;
  };
  localTransport: {
    options: string[];
    tips: string;
    estimatedDailyCost: number;
  };
  emergencyContacts: {
    police: string;
    medical: string;
    notes: string;
  };
  budgetBreakdown: {
    accommodation: number;
    transport: number;
    food: number;
    activities: number;
    misc: number;
    estimatedTotal: number;
  };
  travelTips: string[];
  
  // Interactive user fields added post-generation
  expenses: IExpense[];
  journal: IJournalEntry[];
  photos: string[];
  
  createdAt: Date;
  updatedAt: Date;
}

const ExpenseSchema = new Schema({
  title: { type: String, required: true },
  amount: { type: Number, required: true },
  category: { 
    type: String, 
    enum: ['Accommodation', 'Food', 'Transport', 'Activities', 'Shopping', 'Other'],
    default: 'Other' 
  },
  date: { type: Date, default: Date.now }
});

const JournalEntrySchema = new Schema({
  dayIndex: { type: Number, required: true },
  title: { type: String, required: true },
  content: { type: String, required: true },
  date: { type: Date, default: Date.now }
});

const TripSchema: Schema = new Schema({
  user: { type: Schema.Types.ObjectId, ref: 'User', required: true },
  destination: { type: String, required: true },
  startDate: { type: Date, required: true },
  endDate: { type: Date, required: true },
  duration: { type: Number, required: true },
  budgetLimit: { type: Number, required: true },
  travelers: { type: String, required: true },
  transportation: { type: String, required: true },
  dietaryPreference: { type: String, required: true },
  hotelType: { type: String, required: true },
  adventureLevel: { type: String, required: true },
  interests: { type: [String], default: [] },
  specialRequirements: { type: String },
  
  // AI Results
  itinerary: { type: Schema.Types.Mixed, default: [] },
  hotels: { type: Schema.Types.Mixed, default: [] },
  restaurants: { type: Schema.Types.Mixed, default: [] },
  packingList: { type: [String], default: [] },
  weatherInfo: {
    averageTemp: { type: String },
    conditions: { type: String },
    rainProbability: { type: String },
    tips: { type: String }
  },
  localTransport: {
    options: { type: [String], default: [] },
    tips: { type: String },
    estimatedDailyCost: { type: Number, default: 0 }
  },
  emergencyContacts: {
    police: { type: String, default: '100' },
    medical: { type: String, default: '102' },
    notes: { type: String }
  },
  budgetBreakdown: {
    accommodation: { type: Number, default: 0 },
    transport: { type: Number, default: 0 },
    food: { type: Number, default: 0 },
    activities: { type: Number, default: 0 },
    misc: { type: Number, default: 0 },
    estimatedTotal: { type: Number, default: 0 }
  },
  travelTips: { type: [String], default: [] },
  
  // Custom tracking
  expenses: { type: [ExpenseSchema], default: [] },
  journal: { type: [JournalEntrySchema], default: [] },
  photos: { type: [String], default: [] }
}, {
  timestamps: true
});

export default mongoose.model<ITrip>('Trip', TripSchema);
