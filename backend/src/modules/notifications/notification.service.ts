import { Role, UserStatus } from '@prisma/client';
import { prisma } from '../../config/database.js';

export type NotificationCategory =
  | 'ONBOARDING'
  | 'BOOKING'
  | 'ALLOCATION'
  | 'READINESS'
  | 'EXAM_DAY'
  | 'INVOICE'
  | 'SUPPORT'
  | 'POLICY';

export interface NotifyUserInput {
  userId: string;
  category: NotificationCategory;
  title: string;
  message: string;
  actionUrl?: string | null;
  entityId?: string | null;
}

export interface NotifyRoleInput {
  roles: Role[];
  category: NotificationCategory;
  title: string;
  message: string;
  actionUrl?: string | null;
  entityId?: string | null;
  excludeUserIds?: string[];
}

export interface NotifyCentreInput {
  centreId: string;
  category: NotificationCategory;
  title: string;
  message: string;
  actionUrl?: string | null;
  entityId?: string | null;
}

export class NotificationService {
  /**
   * Safely creates a notification for a single user.
   * Never throws to callers so primary business transactions are never disrupted.
   */
  static async notifyUser(input: NotifyUserInput): Promise<void> {
    if (!input.userId) return;
    try {
      await prisma.notification.create({
        data: {
          userId: input.userId,
          category: input.category,
          title: input.title,
          message: input.message,
          actionUrl: input.actionUrl ?? null,
          entityId: input.entityId ?? null,
          isRead: false,
        },
      });
    } catch (err) {
      console.error('[NotificationService.notifyUser] Failed to create notification:', err);
    }
  }

  /**
   * Safely creates notifications for multiple distinct user IDs.
   */
  static async notifyUsers(
    userIds: string[],
    payload: Omit<NotifyUserInput, 'userId'>
  ): Promise<void> {
    const uniqueIds = Array.from(new Set(userIds.filter(Boolean)));
    if (uniqueIds.length === 0) return;
    try {
      await prisma.notification.createMany({
        data: uniqueIds.map((userId) => ({
          userId,
          category: payload.category,
          title: payload.title,
          message: payload.message,
          actionUrl: payload.actionUrl ?? null,
          entityId: payload.entityId ?? null,
          isRead: false,
        })),
      });
    } catch (err) {
      console.error('[NotificationService.notifyUsers] Failed to create notifications:', err);
    }
  }

  /**
   * Safely notifies all active users matching the specified roles.
   */
  static async notifyRole(input: NotifyRoleInput): Promise<void> {
    if (!input.roles || input.roles.length === 0) return;
    try {
      const users = await prisma.user.findMany({
        where: {
          role: { in: input.roles },
          status: UserStatus.Active,
          ...(input.excludeUserIds && input.excludeUserIds.length > 0
            ? { id: { notIn: input.excludeUserIds } }
            : {}),
        },
        select: { id: true },
      });

      if (users.length === 0) return;

      await prisma.notification.createMany({
        data: users.map((u) => ({
          userId: u.id,
          category: input.category,
          title: input.title,
          message: input.message,
          actionUrl: input.actionUrl ?? null,
          entityId: input.entityId ?? null,
          isRead: false,
        })),
      });
    } catch (err) {
      console.error('[NotificationService.notifyRole] Failed to notify roles:', err);
    }
  }

  /**
   * Safely notifies all active CENTRE users linked to a given centreId.
   */
  static async notifyCentreUsers(input: NotifyCentreInput): Promise<void> {
    if (!input.centreId) return;
    try {
      const [linkedUsers, centre] = await Promise.all([
        prisma.user.findMany({
          where: {
            centreId: input.centreId,
            status: UserStatus.Active,
          },
          select: { id: true },
        }),
        prisma.centre.findUnique({
          where: { id: input.centreId },
          select: { userId: true, officialEmail: true },
        }),
      ]);

      const userIds = new Set(linkedUsers.map((u) => u.id));
      if (centre?.userId) {
        userIds.add(centre.userId);
      }

      if (userIds.size === 0 && centre?.officialEmail) {
        const byEmail = await prisma.user.findFirst({
          where: { email: centre.officialEmail, status: UserStatus.Active },
          select: { id: true },
        });
        if (byEmail) userIds.add(byEmail.id);
      }

      if (userIds.size === 0) return;

      await NotificationService.notifyUsers(Array.from(userIds), {
        category: input.category,
        title: input.title,
        message: input.message,
        actionUrl: input.actionUrl ?? null,
        entityId: input.entityId ?? input.centreId,
      });
    } catch (err) {
      console.error('[NotificationService.notifyCentreUsers] Failed:', err);
    }
  }

  /**
   * Lists notifications for the authenticated user with optional category and unreadOnly filters.
   */
  static async listForUser(
    userId: string,
    filters: { category?: string; unreadOnly?: boolean; limit?: number }
  ) {
    const where: any = { userId };
    if (filters.category && filters.category.toUpperCase() !== 'ALL') {
      if (filters.category.toUpperCase() === 'READINESS_EXAM_DAY') {
        where.category = { in: ['READINESS', 'EXAM_DAY'] };
      } else {
        where.category = filters.category.toUpperCase();
      }
    }
    if (filters.unreadOnly) {
      where.isRead = false;
    }

    const [items, unreadCount] = await Promise.all([
      prisma.notification.findMany({
        where,
        orderBy: { createdAt: 'desc' },
        take: filters.limit || 50,
      }),
      prisma.notification.count({
        where: { userId, isRead: false },
      }),
    ]);

    return { items, unreadCount };
  }

  /**
   * Marks a single notification owned by userId as read.
   */
  static async markAsRead(userId: string, notificationId: string) {
    const existing = await prisma.notification.findFirst({
      where: { id: notificationId, userId },
      select: { id: true, isRead: true },
    });
    if (!existing) {
      const err: any = new Error('Notification not found');
      err.statusCode = 404;
      throw err;
    }

    const updated = existing.isRead
      ? await prisma.notification.findUnique({ where: { id: notificationId } })
      : await prisma.notification.update({
          where: { id: notificationId },
          data: { isRead: true },
        });

    const unreadCount = await prisma.notification.count({
      where: { userId, isRead: false },
    });

    return { notification: updated, unreadCount };
  }

  /**
   * Marks all notifications owned by userId as read (optionally scoped to category).
   */
  static async markAllAsRead(userId: string, category?: string) {
    const where: any = { userId, isRead: false };
    if (category && category.toUpperCase() !== 'ALL') {
      if (category.toUpperCase() === 'READINESS_EXAM_DAY') {
        where.category = { in: ['READINESS', 'EXAM_DAY'] };
      } else {
        where.category = category.toUpperCase();
      }
    }

    const result = await prisma.notification.updateMany({
      where,
      data: { isRead: true },
    });

    const unreadCount = await prisma.notification.count({
      where: { userId, isRead: false },
    });

    return { updatedCount: result.count, unreadCount };
  }

  /**
   * Deletes a single notification owned by userId.
   */
  static async deleteNotification(userId: string, notificationId: string) {
    const existing = await prisma.notification.findFirst({
      where: { id: notificationId, userId },
      select: { id: true },
    });
    if (!existing) {
      const err: any = new Error('Notification not found');
      err.statusCode = 404;
      throw err;
    }

    await prisma.notification.delete({
      where: { id: notificationId },
    });

    const unreadCount = await prisma.notification.count({
      where: { userId, isRead: false },
    });

    return { unreadCount };
  }
}
