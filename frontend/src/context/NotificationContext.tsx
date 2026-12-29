/**
 * Notification Context
 *
 * Global notification/toast system for displaying success, error,
 * warning, and info messages throughout the application.
 *
 * @author Frontend Team
 * @version 1.0.0
 */

import React, { createContext, useContext, useState, useCallback } from 'react';

/**
 * Notification types supported
 */
export type NotificationType = 'success' | 'error' | 'warning' | 'info';

/**
 * Notification object structure
 */
export interface Notification {
  /** Unique identifier for the notification */
  id: string;
  /** Message to display */
  message: string;
  /** Type of notification */
  type: NotificationType;
  /** Duration in milliseconds (0 for persistent) */
  duration: number;
}

/**
 * Context value type
 */
interface NotificationContextValue {
  /** Array of active notifications */
  notifications: Notification[];
  /** Add a new notification */
  notify: (message: string, type: NotificationType, duration?: number) => void;
  /** Remove a notification by ID */
  removeNotification: (id: string) => void;
  /** Success shorthand */
  success: (message: string, duration?: number) => void;
  /** Error shorthand */
  error: (message: string, duration?: number) => void;
  /** Warning shorthand */
  warning: (message: string, duration?: number) => void;
  /** Info shorthand */
  info: (message: string, duration?: number) => void;
}

const NotificationContext = createContext<NotificationContextValue | undefined>(undefined);

/**
 * Generate unique notification ID
 */
let idCounter = 0;
const generateId = (): string => {
  idCounter += 1;
  return `notification-${idCounter}-${Date.now()}`;
};

/**
 * Provider component for notification system
 */
export const NotificationProvider: React.FC<{ children: React.ReactNode }> = ({
  children,
}) => {
  const [notifications, setNotifications] = useState<Notification[]>([]);

  /**
   * Remove notification by ID
   */
  const removeNotification = useCallback((id: string) => {
    setNotifications((prev) => prev.filter((n) => n.id !== id));
  }, []);

  /**
   * Add new notification
   */
  const notify = useCallback(
    (message: string, type: NotificationType, duration: number = 5000) => {
      const id = generateId();
      const notification: Notification = {
        id,
        message,
        type,
        duration,
      };
      setNotifications((prev) => [...prev, notification]);

      // Auto-remove if duration > 0
      if (duration > 0) {
        setTimeout(() => {
          removeNotification(id);
        }, duration);
      }

      return id;
    },
    [removeNotification]
  );

  /**
   * Success notification shorthand
   */
  const success = useCallback(
    (message: string, duration?: number) => {
      return notify(message, 'success', duration);
    },
    [notify]
  );

  /**
   * Error notification shorthand
   */
  const error = useCallback(
    (message: string, duration?: number) => {
      return notify(message, 'error', duration);
    },
    [notify]
  );

  /**
   * Warning notification shorthand
   */
  const warning = useCallback(
    (message: string, duration?: number) => {
      return notify(message, 'warning', duration);
    },
    [notify]
  );

  /**
   * Info notification shorthand
   */
  const info = useCallback(
    (message: string, duration?: number) => {
      return notify(message, 'info', duration);
    },
    [notify]
  );

  const value: NotificationContextValue = {
    notifications,
    notify,
    removeNotification,
    success,
    error,
    warning,
    info,
  };

  return (
    <NotificationContext.Provider value={value}>
      {children}
      <div className="notification-container" aria-live="polite">
        {notifications.map((notification) => (
          <div
            key={notification.id}
            className={`notification notification--${notification.type}`}
            role="alert"
          >
            <span className="notification__message">{notification.message}</span>
            <button
              className="notification__close"
              onClick={() => removeNotification(notification.id)}
              aria-label="Close notification"
            >
              ×
            </button>
          </div>
        ))}
      </div>
    </NotificationContext.Provider>
  );
};

/**
 * Hook to access notification system
 */
export const useNotification = (): NotificationContextValue => {
  const context = useContext(NotificationContext);
  if (context === undefined) {
    throw new Error('useNotification must be used within a NotificationProvider');
  }
  return context;
};

export default NotificationContext;
