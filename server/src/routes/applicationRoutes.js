import { Router } from 'express';
import {
  getApplications,
  getApplicationStats,
  getApplicationById,
  createApplication,
  updateApplication,
  deleteApplication,
} from '../controllers/applicationController.js';
import { validate } from '../middleware/validate.js';
import {
  createApplicationSchema,
  updateApplicationSchema,
  listQuerySchema,
} from '../validators/applicationValidator.js';

const router = Router();

// Register static routes before dynamic /:id routes
router.get('/stats', getApplicationStats);

router
  .route('/')
  .get(validate(listQuerySchema, 'query'), getApplications)
  .post(validate(createApplicationSchema, 'body'), createApplication);

router
  .route('/:id')
  .get(getApplicationById)
  .patch(validate(updateApplicationSchema, 'body'), updateApplication)
  .delete(deleteApplication);

export default router;
