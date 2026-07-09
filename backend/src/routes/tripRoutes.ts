import { Router } from 'express';
import { requireAuth } from '../middleware/authMiddleware';
import {
  createTrip,
  getTrips,
  getTripById,
  deleteTrip,
  toggleFavorite,
  getFavoriteTrips,
  addExpense,
  deleteExpense,
  addJournalEntry,
  deleteJournalEntry,
  addPhoto
} from '../controllers/tripController';

const router = Router();

// Apply auth middleware to all trip endpoints
router.use(requireAuth);

router.post('/', createTrip);
router.get('/', getTrips);
router.get('/favorites', getFavoriteTrips);
router.get('/:id', getTripById);
router.delete('/:id', deleteTrip);
router.post('/:id/favorite', toggleFavorite);

// Expense tracker endpoints
router.post('/:id/expenses', addExpense);
router.delete('/:id/expenses/:expenseId', deleteExpense);

// Journal diary endpoints
router.post('/:id/journal', addJournalEntry);
router.delete('/:id/journal/:journalId', deleteJournalEntry);

// Photo gallery endpoints
router.post('/:id/photos', addPhoto);

export default router;
