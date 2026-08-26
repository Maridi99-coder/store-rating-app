import { Router } from 'express';
import { getOwnerDashboard } from '../controllers/ownerController.js';
import { authenticateToken, authorizeRoles } from '../middleware/authMiddleware.js';

const router = Router();

router.get('/dashboard', authenticateToken, authorizeRoles('STORE_OWNER'), getOwnerDashboard);

export default router;
