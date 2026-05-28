import { Router } from 'express';
import * as  userController  from '../controllers/user/userController';

const router = Router();

router.post('/data/createUser', userController.createUser);

router.post('/data/subscribeUser', userController.subscribeUser);

router.post('/data/recordUsage', userController.recordUsage);
router.get('/data/currentUsage/:id', userController.getCurrentUsage);
router.get('/data/billingSummary/:id',userController.getBillingSummary);

export default router;
