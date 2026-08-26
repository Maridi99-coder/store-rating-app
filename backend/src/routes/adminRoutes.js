import { Router } from 'express';
import {
  getDashboardStats,
  createUser,
  createStore,
  listUsers,
  getUserDetail,
  listStores
} from '../controllers/adminController.js';
import { validateAdminCreateUser, validateStoreCreate } from '../middleware/validateInput.js';
import { authenticateToken, authorizeRoles } from '../middleware/authMiddleware.js';

const router = Router();

router.use(authenticateToken, authorizeRoles('ADMIN'));

router.get('/dashboard-stats', getDashboardStats);
router.post('/users', validateAdminCreateUser, createUser);
router.post('/stores', validateStoreCreate, createStore);
router.get('/users', listUsers);
router.get('/users/:id', getUserDetail);
router.get('/stores', listStores);

export default router;
