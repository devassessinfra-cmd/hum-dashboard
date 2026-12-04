import { Response, NextFunction } from 'express';
import { Role } from '@prisma/client';
import { AuthenticatedRequest } from '../../middleware/auth.middleware.js';
import { NotificationService } from './notification.service.js';
import { sendSuccess } from '../../utils/response.js';

export class NotificationController {
  static async list(req: AuthenticatedRequest, res: Response, next: NextFunction) {
    try {
      const userId = req.user!.userId;
      const { category, unreadOnly, limit } = req.query as any;
      const result = await NotificationService.listForUser(userId, {
        category,
        unreadOnly: unreadOnly === true || unreadOnly === 'true',
        limit: limit ? Number(limit) : 50,
      });
      sendSuccess(res, result);
    } catch (err) {
      next(err);
    }
  }

  static async markAsRead(req: AuthenticatedRequest, res: Response, next: NextFunction) {
    try {
      const userId = req.user!.userId;
      const id = String(req.params.id);
      const result = await NotificationService.markAsRead(userId, id);
      sendSuccess(res, result);
    } catch (err) {
      next(err);
    }
  }

  static async markAllAsRead(req: AuthenticatedRequest, res: Response, next: NextFunction) {
    try {
      const userId = req.user!.userId;
      const category = req.body?.category as string | undefined;
      const result = await NotificationService.markAllAsRead(userId, category);
      sendSuccess(res, result);
    } catch (err) {
      next(err);
    }
  }

  static async deleteOne(req: AuthenticatedRequest, res: Response, next: NextFunction) {
    try {
      const userId = req.user!.userId;
      const id = String(req.params.id);
      const result = await NotificationService.deleteNotification(userId, id);
      sendSuccess(res, result);
    } catch (err) {
      next(err);
    }
  }

  static async dispatchEvent(req: AuthenticatedRequest, res: Response, next: NextFunction) {
    try {
      const { category, title, message, actionUrl, entityId, targetRoles, targetUserIds, centreId } =
        req.body;

      const isCentreCaller = req.user!.role === Role.CENTRE;

      if (!isCentreCaller && Array.isArray(targetUserIds) && targetUserIds.length > 0) {
        await NotificationService.notifyUsers(targetUserIds, {
          category,
          title,
          message,
          actionUrl,
          entityId,
        });
      }
      if (!isCentreCaller && centreId) {
        await NotificationService.notifyCentreUsers({
          centreId,
          category,
          title,
          message,
          actionUrl,
          entityId,
        });
      }
      if (Array.isArray(targetRoles) && targetRoles.length > 0) {
        const safeRoles = isCentreCaller
          ? (targetRoles as Role[]).filter((r) => r !== Role.CENTRE)
          : (targetRoles as Role[]);
        if (safeRoles.length > 0) {
          await NotificationService.notifyRole({
            roles: safeRoles,
            category,
            title,
            message,
            actionUrl,
            entityId,
            excludeUserIds: [req.user!.userId],
          });
        }
      }

      sendSuccess(res, { dispatched: true }, 201);
    } catch (err) {
      next(err);
    }
  }
}
