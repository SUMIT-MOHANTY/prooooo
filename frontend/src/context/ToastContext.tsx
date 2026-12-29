/**
 * Toast Context
 * 
 * Global notification system providing showSuccess, showError, showWarning, showInfo methods.
 * Supports auto-dismiss after 5 seconds with proper stacking.
 * 
 * @author Frontend Team
 * @version 1.0.0
 */

import React, { createContext, useContext, useState, useCallback } from 'react';

/**
 * Toast notification types
 */
export type ToastType = 'success' | 'error' | 'warning' | 'info';

/**
 * Toast notification interface
 */
export interface ToastNotification {
  /** Unique identifier */
  id: string;
  /** Notification type */
  type: ToastType;
  /** Message text */
  message: string;
  /** Creation timestamp */
  createdAt: number;
}

/**
 * Toast context interface
 */
interface ToastContextValue {
  /** Active notifications */
  toasts: ToastNotification[];
  /** Show a success notification */
  showSuccess: (message: string) => void;
  /** Show an error notification */
  showError: (message: string) => void;
  /** Show a warning notification */
  showWarning: (message: string) => void;
  /** Show an info notification */
  showInfo: (message: string) => void;
  /** Remove a notification by ID */
  removeToast: (id: string) => void;
}

const ToastContext = createContext<ToastContextValue | null>(null);

/**
 * Generate unique ID for toast
 */
const generateId = (): string => {
  return `${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
};

/**
 * Auto-dismiss delay in milliseconds (5 seconds)
 */
const AUTO_DISMISS_DELAY = 5000;

/**
 * Toast Provider Component
 * 
 * Wraps the application to provide global toast notifications.
 */
export const ToastProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [toasts, setToasts] = useState<ToastNotification[]>([]);

  const addToast = useCallback((message: string, type: ToastType) => {
    const id = generateId();
    const newToast: ToastNotification = {
      id,
      type,
      message,
      createdAt: Date.now(),
    };

    setToasts(prev => [...prev, newToast]);

    // Auto-dismiss after 5 seconds
    setTimeout(() => {
      setToasts(prev => prev.filter(t => t.id !== id));
    }, AUTO_DISMISS_DELAY);
  }, []);

  const showSuccess = useCallback((message: string) => {
    addToast(message, 'success');
  }, [addToast]);

  const showError = useCallback((message: string) => {
    addToast(message, 'error');
  }, [addToast]);

  const showWarning = useCallback((message: string) => {
    addToast(message, 'warning');
  }, [addToast]);

  const showInfo = useCallback((message: string) => {
    addToast(message, 'info');
  }, [addToast]);

  const removeToast = useCallback((id: string) => {
    setToasts(prev => prev.filter(t => t.id !== id));
  }, []);

  const value: ToastContextValue = {
    toasts,
    showSuccess,
    showError,
    showWarning,
    showInfo,
    removeToast,
  };

  return (
    <ToastContext.Provider value={value}>
      {children}
    </ToastContext.Provider>
  );
};

/**
 * Hook to access the toast context
 * @throws Error if used outside ToastProvider
 */
export const useToast = (): ToastContextValue => {
  const context = useContext(ToastContext);
  if (!context) {
    throw new Error('useToast must be used within a ToastProvider');
  }
  return context;
};

export default ToastContext;
