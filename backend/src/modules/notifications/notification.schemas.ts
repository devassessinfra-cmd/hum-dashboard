import { z } from 'zod';

export const NOTIFICATION_CATEGORIES = [
  'ONBOARDING',
  'BOOKING',
  'ALLOCATION',
  'READINESS',
  'EXAM_DAY',
  'INVOICE',
  'SUPPORT',
  'POLICY',
] as const;

export const notificationQuerySchema = z.object({
  category: z.string().trim().optional(),
  unreadOnly: z
    .enum(['true', 'false'])
    .optional()
    .transform((v) => v === 'true'),
  limit: z
    .string()
    .optional()
    .transform((v) => {
      const n = Number(v);
      return Number.isFinite(n) && n > 0 ? Math.min(n, 200) : 50;
    }),
});

export const notificationIdParamSchema = z.object({
  id: z.string().min(1, 'Notification ID is required'),
});

export const markAllReadBodySchema = z
  .object({
    category: z.string().trim().optional(),
  })
  .optional();

export const dispatchEventNotificationSchema = z.object({
  category: z.enum(NOTIFICATION_CATEGORIES),
  title: z.string().trim().min(1).max(200),
  message: z.string().trim().min(1).max(2000),
  actionUrl: z.string().trim().max(500).optional().nullable(),
  entityId: z.string().trim().max(120).optional().nullable(),
  targetRoles: z
    .array(z.enum(['ADMIN', 'PM', 'AUDITOR', 'OPERATIONS', 'CENTRE']))
    .optional(),
  targetUserIds: z.array(z.string().min(1)).optional(),
  centreId: z.string().min(1).optional(),
});
