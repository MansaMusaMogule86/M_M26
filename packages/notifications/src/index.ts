export type NotificationChannel = 'in_app' | 'email' | 'sms' | 'whatsapp' | 'webhook';
export type NotificationRequest = {
  organizationId: string;
  recipientId: string;
  channel: NotificationChannel;
  templateKey: string;
  variables: Record<string, unknown>;
  requiresApproval: boolean;
  deduplicationKey: string;
};
export function notificationRisk(channel: NotificationChannel): 'low' | 'medium' | 'high' {
  if (channel === 'in_app') return 'low';
  if (channel === 'webhook') return 'medium';
  return 'high';
}
