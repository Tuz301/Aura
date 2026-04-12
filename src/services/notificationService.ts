import { logger } from './logger';

class NotificationService {
  private hasPermission = typeof window !== 'undefined' && 'Notification' in window && (Notification as any).permission === 'granted';

  public async requestPermission(): Promise<boolean> {
    if (!('Notification' in window)) {
      logger.warn('This browser does not support push notifications');
      return false;
    }

    logger.info('Requesting push notification permission...');
    const permission = await Notification.requestPermission();
    this.hasPermission = permission === 'granted';
    logger.info(`Push notification permission: ${permission}`);
    return this.hasPermission;
  }

  public async sendNotification(title: string, body: string, data?: any) {
    if (!this.hasPermission) {
      logger.warn('Attempted to send notification without permission');
      return;
    }

    logger.info(`Sending Push Notification: ${title} - ${body}`, data);
    
    // In a real app, this would use FCM (Firebase Cloud Messaging)
    // or the native Notification API if the app is open
    if ('Notification' in window && (Notification as any).permission === 'granted') {
      new Notification(title, { body, icon: '/logo192.png' });
    }
  }

  public async scheduleStressAlert() {
    // Simulate a background check that triggers an alert
    setTimeout(() => {
      this.sendNotification(
        'High Stress Detected!',
        'Your HRV is dropping. Spending gates are now active to protect your savings.',
        { type: 'stress_alert', hrv: 45 }
      );
    }, 10000);
  }
}

export const notificationService = new NotificationService();
