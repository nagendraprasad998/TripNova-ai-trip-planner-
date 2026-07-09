import { Response } from 'express';
import { AuthenticatedRequest } from '../middleware/authMiddleware';
import User from '../models/User';
import Trip from '../models/Trip';

export const getAdminStats = async (req: AuthenticatedRequest, res: Response): Promise<void> => {
  try {
    const totalUsers = await User.countDocuments();
    const totalTrips = await Trip.countDocuments();
    
    // Count users with >= 1 trip
    const activeUsersAgg = await Trip.aggregate([
      { $group: { _id: '$user', tripCount: { $sum: 1 } } }
    ]);
    const activeUsersCount = activeUsersAgg.length;

    // CPU and Memory analytics
    const memUsage = process.memoryUsage();
    const serverDiagnostics = {
      uptimeSeconds: process.uptime(),
      memoryHeapUsedMB: Math.round(memUsage.heapUsed / 1024 / 1024),
      memoryHeapTotalMB: Math.round(memUsage.heapTotal / 1024 / 1024),
      nodeVersion: process.version
    };

    res.status(200).json({
      success: true,
      data: {
        totalUsers,
        totalTrips,
        activeUsersCount,
        serverDiagnostics
      }
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Failed to fetch admin statistics',
      error: (error as Error).message
    });
  }
};

export const getUsersList = async (req: AuthenticatedRequest, res: Response): Promise<void> => {
  try {
    const users = await User.find({}).sort({ createdAt: -1 });
    
    // Calculate total trips per user using aggregation
    const tripCounts = await Trip.aggregate([
      { $group: { _id: '$user', count: { $sum: 1 } } }
    ]);

    const tripCountMap = new Map(tripCounts.map(item => [item._id.toString(), item.count]));

    const usersWithStats = users.map(user => ({
      ...user.toObject(),
      totalTripsPlanned: tripCountMap.get(user._id.toString()) || 0
    }));

    res.status(200).json({ success: true, data: usersWithStats });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Failed to fetch users list', error: (error as Error).message });
  }
};

export const getTripsList = async (req: AuthenticatedRequest, res: Response): Promise<void> => {
  try {
    const trips = await Trip.find({})
      .populate('user', 'name email')
      .sort({ createdAt: -1 });

    res.status(200).json({ success: true, data: trips });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Failed to fetch trips list', error: (error as Error).message });
  }
};
