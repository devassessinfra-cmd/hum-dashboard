import { Router } from 'express';
import { authMiddleware } from '../../middleware/auth.middleware.js';
import { validateRequest } from '../../middleware/validate.middleware.js';
import { NotificationController } from './notification.controller.js';
import {
  notificationQuerySchema,
  notificationIdParamSchema,
  markAllReadBodySchema,
  dispatchEventNotificationSchema,
} from './notification.schemas.js';

const router = Router();

router.use(authMiddleware);

router.get('/', validateRequest({ query: notificationQuerySchema }), NotificationController.list);
router.patch(
  '/read-all',
  validateRequest({ body: markAllReadBodySchema }),
  NotificationController.markAllAsRead
);
router.patch(
  '/:id/read',
  validateRequest({ params: notificationIdParamSchema }),
  NotificationController.markAsRead
);
router.delete(
  '/:id',
  validateRequest({ params: notificationIdParamSchema }),
  NotificationController.deleteOne
);
router.post(
  '/events',
  validateRequest({ body: dispatchEventNotificationSchema }),
  NotificationController.dispatchEvent
);

export default router;
