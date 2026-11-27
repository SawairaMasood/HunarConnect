import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { Ban, Flag, Image as ImageIcon, MessageSquare, Send } from 'lucide-react';
import React, { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { SafeImage } from '../components/common/SafeImage';
import { useAuth } from '../contexts/AuthContext';
import { apiRequest, uploadFile } from '../services/apiClient';

export const MessagesPage: React.FC = () => {
  const { user } = useAuth();
  const [searchParams] = useSearchParams();
  const queryClient = useQueryClient();

  const [selectedId, setSelectedId] = useState<string | null>(searchParams.get('conversation'));
  const [body, setBody] = useState('');
  const [attachmentUrl, setAttachmentUrl] = useState<string | null>(null);

  const { data: convosData } = useQuery({
    queryKey: ['conversations', user?.id],
    queryFn: () => apiRequest<{ conversations: any[] }>('/api/messages/conversations'),
  });

  const conversations = convosData?.conversations || [];

  useEffect(() => {
    if (!selectedId && conversations.length > 0) {
      setSelectedId(conversations[0].id);
    }
  }, [conversations, selectedId]);

  const { data: activeConvoData } = useQuery({
    queryKey: ['conversation', selectedId],
    enabled: Boolean(selectedId),
    queryFn: () => apiRequest<{ conversation: any }>(`/api/messages/conversations/${selectedId}`),
  });

  const sendMutation = useMutation({
    mutationFn: () =>
      apiRequest('/api/messages/send', {
        method: 'POST',
        body: JSON.stringify({
          conversationId: selectedId,
          body,
          attachmentUrl,
        }),
      }),
    onSuccess: () => {
      setBody('');
      setAttachmentUrl(null);
      queryClient.invalidateQueries({ queryKey: ['conversation', selectedId] });
      queryClient.invalidateQueries({ queryKey: ['conversations'] });
    },
  });

  const toggleBlock = async () => {
    if (!selectedId) return;
    await apiRequest(`/api/messages/conversations/${selectedId}/block`, { method: 'POST' });
    queryClient.invalidateQueries({ queryKey: ['conversation', selectedId] });
    queryClient.invalidateQueries({ queryKey: ['conversations'] });
  };

  const reportConvo = async () => {
    if (!selectedId) return;
    await apiRequest('/api/reports', {
      method: 'POST',
      body: JSON.stringify({
        targetType: 'CONVERSATION',
        targetId: selectedId,
        reason: 'Inappropriate message',
        details: 'Reported directly from messaging view for safety moderation review.',
      }),
    });
  };

  const active = activeConvoData?.conversation;

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 py-10 space-y-5">
      <div>
        <span className="text-xs font-mono-num uppercase tracking-[0.2em] text-[#FF705E] font-semibold">
          DIRECT INBOX
        </span>
        <h1 className="font-display text-2xl sm:text-3xl font-extrabold text-[#24152F] flex items-center gap-2 mt-1">
          <MessageSquare className="w-6 h-6 text-[#FF705E]" />
          Messages
        </h1>
      </div>

      <div className="rounded-3xl border border-[#24152F]/12 bg-white grid grid-cols-1 md:grid-cols-12 min-h-[540px] overflow-hidden shadow-sm">
        {/* Conversation List */}
        <aside className="md:col-span-4 border-b md:border-b-0 md:border-r border-[#24152F]/10 divide-y divide-[#24152F]/8">
          {conversations.length === 0 ? (
            <div className="p-6 text-xs text-[#5A5363] leading-relaxed">
              No conversations yet. Visit a member profile or opportunity to start a direct message.
            </div>
          ) : (
            conversations.map((c) => (
              <button
                key={c.id}
                type="button"
                onClick={() => setSelectedId(c.id)}
                className={`w-full text-left p-4 hover:bg-[#FAF8F5] transition-colors ${
                  selectedId === c.id ? 'bg-[#DCD2F3]/35' : ''
                }`}
              >
                <div className="flex items-center justify-between text-xs">
                  <span className="font-bold text-[#24152F]">{c.otherUser?.fullName}</span>
                  {c.unreadCount > 0 && (
                    <span className="font-mono-num font-bold text-[#FF705E]">{c.unreadCount} new</span>
                  )}
                </div>
                <div className="text-[11px] text-[#5A5363] mt-0.5 truncate">
                  {c.lastMessage?.body || 'Conversation started'}
                </div>
              </button>
            ))
          )}
        </aside>

        {/* Active Thread */}
        <section className="md:col-span-8 flex flex-col justify-between">
          {active ? (
            <>
              <div className="px-5 py-3.5 border-b border-[#24152F]/10 flex items-center justify-between gap-2 bg-[#FAF8F5]">
                <div>
                  <div className="text-sm font-bold text-[#24152F]">{active.otherUser?.fullName}</div>
                  <div className="text-[11px] text-[#5A5363]">{active.otherUser?.role} · {active.otherUser?.district}</div>
                </div>
                <div className="flex items-center gap-2">
                  <button type="button" onClick={toggleBlock} className="inline-flex items-center gap-1 rounded-xl border border-[#24152F]/15 bg-white px-3 py-1.5 text-xs text-[#5A5363] hover:text-[#FF705E]">
                    <Ban className="w-3.5 h-3.5" />
                    {active.blockedById ? 'Unblock' : 'Block'}
                  </button>
                  <button type="button" onClick={reportConvo} className="inline-flex items-center gap-1 rounded-xl border border-[#24152F]/15 bg-white px-3 py-1.5 text-xs text-[#5A5363] hover:text-[#FF705E]">
                    <Flag className="w-3.5 h-3.5" />
                    Report
                  </button>
                </div>
              </div>

              <div className="flex-1 p-5 space-y-3 overflow-y-auto max-h-[390px]">
                {active.messages.map((m: any) => {
                  const mine = m.senderId === user?.id;
                  return (
                    <div key={m.id} className={`flex ${mine ? 'justify-end' : 'justify-start'}`}>
                      <div
                        className={`max-w-[78%] rounded-2xl px-4 py-2.5 text-sm space-y-1.5 ${
                          mine ? 'bg-[#24152F] text-white' : 'bg-[#FAF8F5] border border-[#24152F]/10 text-[#211D27]'
                        }`}
                      >
                        <p>{m.body}</p>
                        {m.attachmentUrl && (
                          <div className="h-32 w-48 rounded-xl overflow-hidden">
                            <SafeImage src={m.attachmentUrl} alt="Attachment" className="w-full h-full object-cover" />
                          </div>
                        )}
                        <div className={`text-[10px] font-mono-num ${mine ? 'text-[#DCD2F3]' : 'text-[#5A5363]'}`}>
                          {new Date(m.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                          {mine && (m.isRead ? ' · Read' : ' · Sent')}
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>

              {active.blockedById ? (
                <div className="p-4 border-t border-[#24152F]/10 bg-[#FAF8F5] text-center text-xs text-[#FF705E] font-semibold">
                  This conversation is blocked. Unblock to send messages.
                </div>
              ) : (
                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    if (!body.trim()) return;
                    sendMutation.mutate();
                  }}
                  className="p-3.5 border-t border-[#24152F]/10 flex items-center gap-2"
                >
                  <label className="p-2.5 rounded-xl border border-[#24152F]/15 text-[#5A5363] cursor-pointer hover:text-[#24152F]">
                    <ImageIcon className="w-4 h-4" />
                    <input
                      type="file"
                      accept=".jpg,.jpeg,.png,.webp"
                      onChange={async (e) => {
                        const f = e.target.files?.[0];
                        if (f) {
                          const r = await uploadFile(f);
                          setAttachmentUrl(r.url);
                        }
                      }}
                      className="hidden"
                    />
                  </label>
                  <input
                    value={body}
                    onChange={(e) => setBody(e.target.value)}
                    placeholder={attachmentUrl ? 'Image attached — add a message...' : 'Write a message...'}
                    className="flex-1 rounded-xl border border-[#24152F]/15 bg-[#FAF8F5] px-3.5 py-2.5 text-sm"
                  />
                  <button type="submit" disabled={sendMutation.isPending} className="inline-flex items-center gap-1.5 rounded-xl bg-[#FF705E] px-4 py-2.5 text-xs font-bold text-white hover:bg-[#ff5a45] min-h-[42px]">
                    <Send className="w-3.5 h-3.5" />
                    Send
                  </button>
                </form>
              )}
            </>
          ) : (
            <div className="flex-1 flex items-center justify-center p-8 text-sm text-[#5A5363]">
              Select a conversation to read or reply.
            </div>
          )}
        </section>
      </div>
    </div>
  );
};
