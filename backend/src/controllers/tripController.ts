import { Response } from 'express';
import { AuthenticatedRequest } from '../middleware/authMiddleware';
import Trip, { IExpense, IJournalEntry } from '../models/Trip';
import Favorite from '../models/Favorite';
import { generateTripItinerary } from '../services/geminiService';
import { fetchDestinationPhotos } from '../services/unsplashService';
import { fetchWeatherForecast } from '../services/weatherService';

// Create a new AI-generated trip
export const createTrip = async (req: AuthenticatedRequest, res: Response): Promise<void> => {
  try {
    const {
      destination,
      startDate,
      endDate,
      budgetLimit,
      travelers,
      transportation,
      dietaryPreference,
      hotelType,
      adventureLevel,
      interests,
      specialRequirements
    } = req.body;

    if (!destination || !startDate || !endDate || !budgetLimit || !travelers) {
      res.status(400).json({ success: false, message: 'Missing required trip parameters' });
      return;
    }

    const start = new Date(startDate);
    const end = new Date(endDate);
    const duration = Math.max(1, Math.ceil((end.getTime() - start.getTime()) / (1000 * 3600 * 24)) + 1);

    console.log(`[TripController] Planning a ${duration}-day trip to ${destination} for user: ${req.user?._id}`);

    // 1. Generate full Day-by-Day itinerary using Gemini Service
    const aiData = await generateTripItinerary({
      destination,
      startDate: start,
      endDate: end,
      duration,
      budgetLimit: Number(budgetLimit),
      travelers,
      transportation,
      dietaryPreference: dietaryPreference || 'None',
      hotelType: hotelType || 'Mid-Range',
      adventureLevel: adventureLevel || 'Medium',
      interests: interests || [],
      specialRequirements
    });

    // 2. Fetch rich images for destination from Unsplash (async, non-blocking fallback)
    let photos: string[] = [];
    try {
      photos = await fetchDestinationPhotos(destination);
    } catch (err) {
      console.error('[Unsplash Fetch Fail]:', err);
    }

    // 3. Fetch real/mock weather info
    let weatherInfo = aiData.weatherInfo;
    try {
      const realWeather = await fetchWeatherForecast(destination, Math.min(duration, 5));
      weatherInfo = {
        averageTemp: realWeather.averageTemp,
        conditions: realWeather.conditions,
        rainProbability: realWeather.rainProbability,
        tips: realWeather.tips || aiData.weatherInfo.tips
      };
    } catch (err) {
      console.error('[Weather Fetch Fail]:', err);
    }

    // 4. Save to Database
    const newTrip = new Trip({
      user: req.user?._id,
      destination,
      startDate: start,
      endDate: end,
      duration,
      budgetLimit: Number(budgetLimit),
      travelers,
      transportation,
      dietaryPreference: dietaryPreference || 'None',
      hotelType: hotelType || 'Mid-Range',
      adventureLevel: adventureLevel || 'Medium',
      interests: interests || [],
      specialRequirements,
      itinerary: aiData.itinerary || [],
      hotels: aiData.hotels || [],
      restaurants: aiData.restaurants || [],
      packingList: aiData.packingList || [],
      weatherInfo,
      localTransport: aiData.localTransport || {},
      emergencyContacts: aiData.emergencyContacts || {},
      budgetBreakdown: aiData.budgetBreakdown || {},
      travelTips: aiData.travelTips || [],
      photos: photos.length > 0 ? photos : aiData.photos || [],
      expenses: [],
      journal: []
    });

    const savedTrip = await newTrip.save();

    res.status(201).json({
      success: true,
      message: 'Trip itinerary generated successfully',
      data: savedTrip
    });
  } catch (error) {
    console.error('[CreateTrip Controller Error]:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to generate and save trip itinerary',
      error: (error as Error).message
    });
  }
};

// Get all trips created by user
export const getTrips = async (req: AuthenticatedRequest, res: Response): Promise<void> => {
  try {
    const trips = await Trip.find({ user: req.user?._id }).sort({ createdAt: -1 });
    res.status(200).json({ success: true, data: trips });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Failed to retrieve trips', error: (error as Error).message });
  }
};

// Get details of a single trip
export const getTripById = async (req: AuthenticatedRequest, res: Response): Promise<void> => {
  try {
    const trip = await Trip.findOne({ _id: req.params.id, user: req.user?._id });
    if (!trip) {
      res.status(404).json({ success: false, message: 'Trip not found' });
      return;
    }
    
    // Check if favorited
    const favorite = await Favorite.findOne({ user: req.user?._id, trip: trip._id });

    res.status(200).json({
      success: true,
      data: {
        ...trip.toObject(),
        isFavorite: !!favorite
      }
    });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Failed to retrieve trip details', error: (error as Error).message });
  }
};

// Delete a trip
export const deleteTrip = async (req: AuthenticatedRequest, res: Response): Promise<void> => {
  try {
    const trip = await Trip.findOneAndDelete({ _id: req.params.id, user: req.user?._id });
    if (!trip) {
      res.status(404).json({ success: false, message: 'Trip not found' });
      return;
    }

    // Clean up favorites
    await Favorite.deleteMany({ trip: req.params.id });

    res.status(200).json({ success: true, message: 'Trip deleted successfully' });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Failed to delete trip', error: (error as Error).message });
  }
};

// Toggle Trip favorite bookmark
export const toggleFavorite = async (req: AuthenticatedRequest, res: Response): Promise<void> => {
  try {
    const tripId = req.params.id;
    const userId = req.user?._id;

    const trip = await Trip.findOne({ _id: tripId, user: userId });
    if (!trip) {
      res.status(404).json({ success: false, message: 'Trip not found' });
      return;
    }

    const existingFav = await Favorite.findOne({ user: userId, trip: tripId });
    if (existingFav) {
      await Favorite.deleteOne({ _id: existingFav._id });
      res.status(200).json({ success: true, isFavorite: false, message: 'Trip removed from bookmarks' });
    } else {
      const newFav = new Favorite({ user: userId, trip: tripId });
      await newFav.save();
      res.status(200).json({ success: true, isFavorite: true, message: 'Trip bookmarked successfully' });
    }
  } catch (error) {
    res.status(500).json({ success: false, message: 'Bookmark operation failed', error: (error as Error).message });
  }
};

// Get all bookmarked trips
export const getFavoriteTrips = async (req: AuthenticatedRequest, res: Response): Promise<void> => {
  try {
    const favorites = await Favorite.find({ user: req.user?._id }).populate('trip');
    const bookmarkedTrips = favorites.map(fav => fav.trip).filter(trip => trip !== null);
    res.status(200).json({ success: true, data: bookmarkedTrips });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Failed to fetch bookmarks', error: (error as Error).message });
  }
};

// Manage Expense: Add actual expense
export const addExpense = async (req: AuthenticatedRequest, res: Response): Promise<void> => {
  try {
    const { title, amount, category, date } = req.body;
    if (!title || !amount || !category) {
      res.status(400).json({ success: false, message: 'Missing expense information' });
      return;
    }

    const trip = await Trip.findOne({ _id: req.params.id, user: req.user?._id });
    if (!trip) {
      res.status(404).json({ success: false, message: 'Trip not found' });
      return;
    }

    const newExpense: IExpense = {
      title,
      amount: Number(amount),
      category,
      date: date ? new Date(date) : new Date()
    };

    trip.expenses.push(newExpense);
    await trip.save();

    res.status(200).json({ success: true, message: 'Expense logged successfully', data: trip.expenses });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Failed to add expense', error: (error as Error).message });
  }
};

// Delete actual expense
export const deleteExpense = async (req: AuthenticatedRequest, res: Response): Promise<void> => {
  try {
    const { id, expenseId } = req.params;
    const trip = await Trip.findOne({ _id: id, user: req.user?._id });
    if (!trip) {
      res.status(404).json({ success: false, message: 'Trip not found' });
      return;
    }

    trip.expenses = trip.expenses.filter(exp => (exp as any)._id.toString() !== expenseId);
    await trip.save();

    res.status(200).json({ success: true, message: 'Expense deleted successfully', data: trip.expenses });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Failed to delete expense', error: (error as Error).message });
  }
};

// Manage Journal: Add journal note
export const addJournalEntry = async (req: AuthenticatedRequest, res: Response): Promise<void> => {
  try {
    const { dayIndex, title, content, date } = req.body;
    if (dayIndex === undefined || !title || !content) {
      res.status(400).json({ success: false, message: 'Missing journal information' });
      return;
    }

    const trip = await Trip.findOne({ _id: req.params.id, user: req.user?._id });
    if (!trip) {
      res.status(404).json({ success: false, message: 'Trip not found' });
      return;
    }

    const newEntry: IJournalEntry = {
      dayIndex: Number(dayIndex),
      title,
      content,
      date: date ? new Date(date) : new Date()
    };

    trip.journal.push(newEntry);
    await trip.save();

    res.status(200).json({ success: true, message: 'Journal entry saved', data: trip.journal });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Failed to add journal entry', error: (error as Error).message });
  }
};

// Delete journal note
export const deleteJournalEntry = async (req: AuthenticatedRequest, res: Response): Promise<void> => {
  try {
    const { id, journalId } = req.params;
    const trip = await Trip.findOne({ _id: id, user: req.user?._id });
    if (!trip) {
      res.status(404).json({ success: false, message: 'Trip not found' });
      return;
    }

    trip.journal = trip.journal.filter(j => (j as any)._id.toString() !== journalId);
    await trip.save();

    res.status(200).json({ success: true, message: 'Journal entry removed', data: trip.journal });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Failed to delete journal entry', error: (error as Error).message });
  }
};

// Photo Gallery: Add photos URLs
export const addPhoto = async (req: AuthenticatedRequest, res: Response): Promise<void> => {
  try {
    const { photoUrl } = req.body;
    if (!photoUrl) {
      res.status(400).json({ success: false, message: 'Photo URL is required' });
      return;
    }

    const trip = await Trip.findOne({ _id: req.params.id, user: req.user?._id });
    if (!trip) {
      res.status(404).json({ success: false, message: 'Trip not found' });
      return;
    }

    trip.photos.push(photoUrl);
    await trip.save();

    res.status(200).json({ success: true, message: 'Photo added successfully', data: trip.photos });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Failed to add photo', error: (error as Error).message });
  }
};
