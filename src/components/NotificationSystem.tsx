import React, { useState, useEffect } from 'react';
import { X, TrendingUp, AlertTriangle, CheckCircle, Bell } from 'lucide-react';

interface Notification {
  id: string;
  type: 'opportunity' | 'trade' | 'warning' | 'success';
  title: string;
  message: string;
  coin?: string;
  aiScore?: number;
  timestamp: Date;
}

interface NotificationSystemProps {
  notifications: Notification[];
  onDismiss: (id: string) => void;
}

export const NotificationSystem: React.FC<NotificationSystemProps> = ({
  notifications,
  onDismiss
}) => {
  const getIcon = (type: string) => {
    switch (type) {
      case 'opportunity': return <TrendingUp className="w-5 h-5" />;
      case 'trade': return <CheckCircle className="w-5 h-5" />;
      case 'warning': return <AlertTriangle className="w-5 h-5" />;
      case 'success': return <CheckCircle className="w-5 h-5" />;
      default: return <Bell className="w-5 h-5" />;
    }
  };

  const getColors = (type: string) => {
    switch (type) {
      case 'opportunity': return 'from-green-500/20 to-green-600/20 border-green-500/30 text-green-400';
      case 'trade': return 'from-blue-500/20 to-blue-600/20 border-blue-500/30 text-blue-400';
      case 'warning': return 'from-yellow-500/20 to-yellow-600/20 border-yellow-500/30 text-yellow-400';
      case 'success': return 'from-purple-500/20 to-purple-600/20 border-purple-500/30 text-purple-400';
      default: return 'from-gray-500/20 to-gray-600/20 border-gray-500/30 text-gray-400';
    }
  };

  return (
    <div className="fixed top-20 right-6 z-50 space-y-3 max-w-sm">
      {notifications.slice(0, 5).map((notification) => (
        <div
          key={notification.id}
          className={`bg-gradient-to-r ${getColors(notification.type)} backdrop-blur-lg border rounded-lg p-4 shadow-lg animate-slide-in-right`}
        >
          <div className="flex items-start justify-between">
            <div className="flex items-start space-x-3">
              <div className="flex-shrink-0 mt-0.5">
                {getIcon(notification.type)}
              </div>
              <div className="flex-1 min-w-0">
                <div className="flex items-center space-x-2">
                  <h4 className="text-sm font-semibold">{notification.title}</h4>
                  {notification.coin && (
                    <span className="text-xs px-2 py-1 bg-gray-700/50 rounded">
                      {notification.coin}
                    </span>
                  )}
                  {notification.aiScore && (
                    <span className="text-xs px-2 py-1 bg-purple-500/30 rounded">
                      AI: {notification.aiScore}
                    </span>
                  )}
                </div>
                <p className="text-xs text-gray-300 mt-1">{notification.message}</p>
                <p className="text-xs text-gray-400 mt-1">
                  {notification.timestamp.toLocaleTimeString()}
                </p>
              </div>
            </div>
            <button
              onClick={() => onDismiss(notification.id)}
              className="flex-shrink-0 ml-2 text-gray-400 hover:text-white transition-colors"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>
      ))}
    </div>
  );
};