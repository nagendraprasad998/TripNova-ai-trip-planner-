import { Response } from 'express';
import { AuthenticatedRequest } from '../middleware/authMiddleware';
import Trip from '../models/Trip';
import Favorite from '../models/Favorite';

export const getDashboardStats = async (req: AuthenticatedRequest, res: Response): Promise<void> => {
  try {
    const userId = req.user?._id;

    // Get all user trips
    const trips = await Trip.find({ user: userId });
    const totalTrips = trips.length;

    // Get total bookmarks
    const totalBookmarks = await Favorite.countDocuments({ user: userId });

    const now = new Date();
    let upcomingTrips = 0;
    let completedTrips = 0;
    let totalBudgetLimit = 0;
    let totalSpent = 0;

    const categoryBreakdown: Record<string, number> = {
      Accommodation: 0,
      Food: 0,
      Transport: 0,
      Activities: 0,
      Shopping: 0,
      Other: 0
    };

    const tripComparisonData: Array<{ destination: string; budgetLimit: number; actualSpent: number }> = [];

    trips.forEach((trip) => {
      totalBudgetLimit += trip.budgetLimit;

      // Status checks
      if (new Date(trip.startDate) > now) {
        upcomingTrips += 1;
      } else if (new Date(trip.endDate) < now) {
        completedTrips += 1;
      }

      // Calculate logged expenses
      let tripSpent = 0;
      trip.expenses.forEach((exp) => {
        tripSpent += exp.amount;
        categoryBreakdown[exp.category] = (categoryBreakdown[exp.category] || 0) + exp.amount;
      });

      totalSpent += tripSpent;

      tripComparisonData.push({
        destination: trip.destination,
        budgetLimit: trip.budgetLimit,
        actualSpent: tripSpent
      });
    });

    res.status(200).json({
      success: true,
      data: {
        statistics: {
          totalTrips,
          upcomingTrips,
          completedTrips,
          totalBookmarks,
          totalBudgetLimit,
          totalSpent,
          budgetSaved: Math.max(0, totalBudgetLimit - totalSpent)
        },
        categoryBreakdown,
        tripComparison: tripComparisonData.slice(0, 5) // Limit to top 5 for neatness
      }
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Failed to aggregate dashboard analytics',
      error: (error as Error).message
    });
  }
};

export const getRecentTrips = async (req: AuthenticatedRequest, res: Response): Promise<void> => {
  try {
    // Return last 3 trips
    const trips = await Trip.find({ user: req.user?._id })
      .sort({ createdAt: -1 })
      .limit(3);

    res.status(200).json({ success: true, data: trips });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Failed to retrieve recent trips', error: (error as Error).message });
  }
};
