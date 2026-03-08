import { Campaign, SITE_CONFIGS } from '../types/campaign';

export async function requestNotificationPermission(): Promise<NotificationPermission> {
  if (!('Notification' in window)) {
    console.warn('This browser does not support notifications');
    return 'denied';
  }
  return Notification.requestPermission();
}

export function getNotificationPermission(): NotificationPermission {
  if (!('Notification' in window)) return 'denied';
  return Notification.permission;
}

export function sendCampaignNotification(campaign: Campaign) {
  if (Notification.permission !== 'granted') return;

  const siteConfig = SITE_CONFIGS[campaign.site];
  const title = `${siteConfig.icon} ${siteConfig.name}に新着案件！`;
  const body = `${campaign.title}\n${campaign.pointAmount}${campaign.originalAmount ? `（通常${campaign.originalAmount}）` : ''}`;

  const notification = new Notification(title, {
    body,
    icon: '/icon-192.png',
    badge: '/icon-192.png',
    tag: campaign.id,
    data: { url: campaign.url },
  });

  notification.onclick = () => {
    window.focus();
    notification.close();
  };
}

export async function registerServiceWorker() {
  if ('serviceWorker' in navigator) {
    try {
      const registration = await navigator.serviceWorker.register('/sw.js');
      console.log('Service Worker registered:', registration.scope);
      return registration;
    } catch (error) {
      console.error('Service Worker registration failed:', error);
    }
  }
}
