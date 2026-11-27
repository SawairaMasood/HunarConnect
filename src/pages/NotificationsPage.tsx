import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { Bell, Check } from 'lucide-react';
import React from 'react';
import { Link } from 'react-router-dom';
import { useLanguage } from '../contexts/LanguageContext';
import { apiRequest } from '../services/apiClient';

export const NotificationsPage: React.FC = () => {
  const queryClient = useQueryClient();
  const { t } = useLanguage();

  const { data, isLoading } = useQuery({
    queryKey: ['notifications'],
    queryFn: () => apiRequest<{ notifications: any[]; unreadCount: number }>('/api/messages/notifications'),
  });

  const markOne = useMutation({
    mutationFn: (id: string) => apiRequest(`/api/messages/notifications/${id}/read`, { method: 'PATCH' }),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['notifications'] }),
  });

  const markAll = useMutation({
    mutationFn: () => apiRequest('/api/messages/notifications/read-all', { method: 'PATCH' }),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['notifications'] }),
  });

  const notifications = data?.notifications || [];

  return (
    <div className="max-w-3xl mx-auto px-4 sm:px-6 py-10 space-y-6">
      <div className="flex items-center justify-between border-b border-[#24152F]/10 pb-4">
        <div>
          <span className="text-xs font-mono-num uppercase tracking-[0.2em] text-[#FF705E] font-semibold">
            ACTIVITY FEED
          </span>
          <h1 className="font-display text-2xl sm:text-3xl font-extrabold text-[#24152F] flex items-center gap-2 mt-1">
            <Bell className="w-6 h-6 text-[#FF705E]" />
            Notifications
          </h1>
        </div>
        {notifications.some((n) => !n.isRead) && (
          <button
            type="button"
            onClick={() => markAll.mutate()}
            className="text-xs font-bold text-[#352044] hover:text-[#FF705E]"
          >
            Mark all as read
          </button>
        )}
      </div>

      {isLoading ? (
        <div className="h-40 rounded-3xl bg-white border border-[#24152F]/10 animate-pulse" />
      ) : notifications.length === 0 ? (
        <div className="rounded-3xl border border-[#24152F]/10 bg-white p-10 text-center text-sm text-[#5A5363]">
          {t.emptyStates.dashboardBody}
        </div>
      ) : (
        <div className="rounded-3xl border border-[#24152F]/10 bg-white divide-y divide-[#24152F]/8 overflow-hidden shadow-sm">
          {notifications.map((n) => (
            <div key={n.id} className={`p-5 flex items-start justify-between gap-4 ${!n.isRead ? 'bg-[#DCD2F3]/20' : ''}`}>
              <div className="space-y-1">
                <div className="text-xs font-mono-num text-[#5A5363]">
                  {n.type} · {new Date(n.createdAt).toLocaleString()}
                </div>
                <div className="font-display text-sm font-bold text-[#24152F]">{n.title}</div>
                <p className="text-xs text-[#5A5363]">{n.message}</p>
                {n.link && (
                  <Link to={n.link} className="inline-block text-xs font-bold text-[#FF705E] hover:underline pt-1">
                    Open →
                  </Link>
                )}
              </div>
              {!n.isRead && (
                <button
                  type="button"
                  onClick={() => markOne.mutate(n.id)}
                  className="p-2 rounded-xl border border-[#24152F]/15 text-[#24152F] shrink-0 hover:bg-[#FAF8F5]"
                  aria-label="Mark notification as read"
                >
                  <Check className="w-3.5 h-3.5" />
                </button>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
};
