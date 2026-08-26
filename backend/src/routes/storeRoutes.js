import { Router } from 'express';
import { getStoresForUser, rateStore } from '../controllers/storeController.js';
import { validateRating } from '../middleware/validateInput.js';
import { authenticateToken, authorizeRoles } from '../middleware/authMiddleware.js';

const router = Router();

router.get('/', authenticateToken, authorizeRoles('NORMAL_USER', 'ADMIN'), getStoresForUser);
router.post('/:storeId/rate', authenticateToken, authorizeRoles('NORMAL_USER'), validateRating, rateStore);

export default router;
