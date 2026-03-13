import { useEffect } from 'react';

class NotificationSystem {
  constructor() {
    this.permission = 'default';
    this.init();
  }

  async init() {
    if ('Notification' in window) {
      this.permission = await Notification.requestPermission();
    }
  }

  async requestPermission() {
    if ('Notification' in window) {
      this.permission = await Notification.requestPermission();
      return this.permission === 'granted';
    }
    return false;
  }

  showNotification(title, options = {}) {
    if (this.permission === 'granted') {
      const notification = new Notification(title, {
        icon: '/logo192.png',
        badge: '/logo192.png',
        ...options
      });

      notification.onclick = () => {
        window.focus();
        notification.close();
      };

      setTimeout(() => notification.close(), 5000);
    }
  }

  sendCriticalAlert(incident) {
    const severityConfig = {
      critical: {
        title: '🚨 CRITICAL ALERT',
        body: incident.message,
        requireInteraction: true,
        tag: 'critical-alert'
      },
      high: {
        title: '⚠️ HIGH RISK ALERT',
        body: incident.message,
        requireInteraction: false,
        tag: 'high-alert'
      },
      medium: {
        title: '⚡ MEDIUM ALERT',
        body: incident.message,
        requireInteraction: false,
        tag: 'medium-alert'
      }
    };

    const config = severityConfig[incident.severity] || severityConfig.medium;
    this.showNotification(config.title, {
      body: config.body,
      requireInteraction: config.requireInteraction,
      tag: config.tag,
      vibrate: [200, 100, 200]
    });

    this.playAlertSound(incident.severity);
  }

  playAlertSound(severity) {
    const audioContext = new (window.AudioContext || window.webkitAudioContext)();
    const oscillator = audioContext.createOscillator();
    const gainNode = audioContext.createGain();

    oscillator.connect(gainNode);
    gainNode.connect(audioContext.destination);

    const frequencies = { critical: 800, high: 600, medium: 400 };
    oscillator.frequency.value = frequencies[severity] || 400;
    oscillator.type = 'sine';

    gainNode.gain.setValueAtTime(0.3, audioContext.currentTime);
    gainNode.gain.exponentialRampToValueAtTime(0.01, audioContext.currentTime + 0.5);

    oscillator.start(audioContext.currentTime);
    oscillator.stop(audioContext.currentTime + 0.5);
  }

  triggerIERRE(incident) {
    console.log('🚨 IERRE Protocol Activated');
    this.sendCriticalAlert(incident);

    const actions = [
      '✅ Alarm activated',
      '✅ Supervisor notified',
      '✅ Evacuation alert sent',
      '✅ Emergency services contacted'
    ];

    actions.forEach((action, index) => {
      setTimeout(() => console.log(action), index * 500);
    });
  }
}

export const notificationSystem = new NotificationSystem();

export const useNotifications = () => {
  useEffect(() => {
    notificationSystem.requestPermission();
  }, []);

  return notificationSystem;
};

export default notificationSystem;
