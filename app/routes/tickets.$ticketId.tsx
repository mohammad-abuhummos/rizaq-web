import { useState, useEffect, useCallback, useRef } from 'react';
import { useParams, useNavigate } from 'react-router';
import { Header } from '~/components/Header';
import {
  getTicket,
  getTicketMessages,
  addTicketMessage,
  markTicketMessagesRead,
} from '~/lib/services/ticketing';
import type { Ticket, TicketMessage } from '~/lib/types/ticketing';
import { getAuthUser } from '~/lib/storage/auth-storage';

const STATUS_LABELS: Record<string, string> = {
  open: 'مفتوحة',
  in_progress: 'قيد المعالجة',
  waiting_customer: 'بانتظارك',
  resolved: 'تم الحل',
  closed: 'مغلقة',
};

const CATEGORY_LABELS: Record<string, string> = {
  technical: 'تقني',
  billing: 'دفع',
  account: 'حساب',
  general: 'عام',
  complaint: 'شكوى',
};

const formatTime = (iso?: string) => {
  if (!iso) return '—';
  const d = new Date(iso);
  return Number.isNaN(d.getTime()) ? '—' : d.toLocaleString('ar-EG', { dateStyle: 'short', timeStyle: 'short' });
};

export default function TicketDetailPage() {
  const { ticketId } = useParams<{ ticketId: string }>();
  const navigate = useNavigate();
  const id = ticketId ? Number(ticketId) : NaN;
  const valid = Number.isFinite(id) && id > 0;

  const [ticket, setTicket] = useState<Ticket | null>(null);
  const [messages, setMessages] = useState<TicketMessage[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [reply, setReply] = useState('');
  const [sending, setSending] = useState(false);
  const [userId, setUserId] = useState<number | null>(null);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const load = useCallback(async () => {
    if (!valid) return;
    setLoading(true);
    setError(null);
    try {
      const [t, msgs] = await Promise.all([getTicket(id), getTicketMessages(id)]);
      setTicket(t as Ticket);
      setMessages(Array.isArray(msgs) ? msgs : []);
      const u = await getAuthUser<{ userId?: number; id?: number }>();
      const uid = u?.userId ?? u?.id;
      if (uid) {
        setUserId(Number(uid));
        await markTicketMessagesRead(id, Number(uid));
      }
    } catch (e: any) {
      setError(e?.message ?? 'فشل تحميل التذكرة.');
      setTicket(null);
      setMessages([]);
    } finally {
      setLoading(false);
    }
  }, [valid, id]);

  useEffect(() => {
    load();
  }, [load]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const handleSendReply = async (e: React.FormEvent) => {
    e.preventDefault();
    const body = reply.trim();
    if (!valid || !body || !userId) return;
    setSending(true);
    try {
      await addTicketMessage({
        ticketId: id,
        senderUserId: userId,
        body,
        isInternal: false,
      });
      setReply('');
      await load();
    } catch (err: any) {
      console.error('Send reply failed', err);
    } finally {
      setSending(false);
    }
  };

  if (!valid) {
    return (
      <div className="min-h-screen bg-gray-50">
        <Header />
        <div className="flex flex-col items-center justify-center py-20 px-8">
          <p className="text-gray-600 mb-4">معرف تذكرة غير صالح</p>
          <button
            onClick={() => navigate('/tickets')}
            className="px-6 py-3 bg-blue-600 text-white rounded-xl font-bold hover:bg-blue-700"
          >
            العودة للتذاكر
          </button>
        </div>
      </div>
    );
  }

  if (loading && !ticket) {
    return (
      <div className="min-h-screen bg-gray-50">
        <Header />
        <div className="flex flex-col items-center justify-center py-20">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mb-4" />
          <p className="text-gray-500">جاري التحميل...</p>
        </div>
      </div>
    );
  }

  if (error || !ticket) {
    return (
      <div className="min-h-screen bg-gray-50">
        <Header />
        <div className="flex flex-col items-center justify-center py-20 px-8">
          <p className="text-red-600 mb-4">{error ?? 'التذكرة غير موجودة'}</p>
          <button
            onClick={() => navigate('/tickets')}
            className="px-6 py-3 bg-blue-600 text-white rounded-xl font-bold hover:bg-blue-700"
          >
            العودة للتذاكر
          </button>
        </div>
      </div>
    );
  }

  const canReply = !['resolved', 'closed'].includes(ticket.status) && userId;

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col" style={{ direction: 'rtl' }}>
      <Header />

      <div className="bg-white border-b border-gray-200 py-4 px-6">
        <div className="max-w-3xl mx-auto flex items-center justify-between">
          <button
            onClick={() => navigate('/tickets')}
            className="flex items-center gap-2 text-gray-600 hover:text-gray-900"
          >
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
            </svg>
            التذاكر
          </button>
          <span className="text-sm text-gray-500">#{ticket.ticketId}</span>
        </div>
      </div>

      <div className="flex-1 max-w-3xl w-full mx-auto px-4 py-6">
        <div className="bg-white rounded-2xl border border-gray-200 p-6 mb-6">
          <h1 className="text-xl font-bold text-gray-900 mb-2">{ticket.subject}</h1>
          <p className="text-gray-600 whitespace-pre-wrap mb-4">{ticket.description}</p>
          <div className="flex flex-wrap gap-2">
            <span className="px-3 py-1 rounded-lg bg-gray-100 text-gray-700 text-sm font-semibold">
              {STATUS_LABELS[ticket.status] ?? ticket.status}
            </span>
            <span className="px-3 py-1 rounded-lg bg-blue-50 text-blue-700 text-sm">
              {CATEGORY_LABELS[ticket.category] ?? ticket.category}
            </span>
            <span className="text-sm text-gray-500">{formatTime(ticket.createdAt)}</span>
          </div>
        </div>

        <div className="space-y-4 mb-6">
          {messages
            .filter((m) => !m.isInternal)
            .map((m) => {
              const isMine = userId != null && m.senderUserId === userId;
              return (
                <div
                  key={m.ticketMessageId}
                  className={`flex ${isMine ? 'justify-end' : 'justify-start'}`}
                >
                  <div
                    className={`max-w-[85%] px-4 py-3 rounded-2xl ${
                      isMine ? 'bg-blue-600 text-white rounded-br-sm' : 'bg-gray-100 text-gray-900 rounded-bl-sm'
                    }`}
                  >
                    <p className="text-sm whitespace-pre-wrap">{m.body}</p>
                    <p className={`text-xs mt-1 ${isMine ? 'text-blue-100' : 'text-gray-500'}`}>
                      {m.senderName ?? `#${m.senderUserId}`} · {formatTime(m.sentAt)}
                    </p>
                  </div>
                </div>
              );
            })}
          <div ref={messagesEndRef} />
        </div>

        {canReply && (
          <form onSubmit={handleSendReply} className="flex gap-3">
            <textarea
              value={reply}
              onChange={(e) => setReply(e.target.value)}
              placeholder="اكتب ردك..."
              rows={2}
              className="flex-1 px-4 py-3 border-2 border-gray-200 rounded-xl focus:border-blue-500 focus:outline-none resize-none"
            />
            <button
              type="submit"
              disabled={sending || !reply.trim()}
              className="px-5 py-3 rounded-xl bg-blue-600 text-white font-bold hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {sending ? '...' : 'إرسال'}
            </button>
          </form>
        )}

        {!canReply && userId && ['resolved', 'closed'].includes(ticket.status) && (
          <p className="text-center text-gray-500 text-sm">هذه التذكرة {ticket.status === 'closed' ? 'مغلقة' : 'تم حلها'} ولا تقبل ردوداً جديدة.</p>
        )}
      </div>
    </div>
  );
}
