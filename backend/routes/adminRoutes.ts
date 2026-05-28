import { Router } from 'express';
import * as adminController from '../controllers/admin/adminController';

const router = Router();

router.post('/data/createPlan', adminController.createPlan);
router.get('/data/getUsers', adminController.getUsers);

export default router;
