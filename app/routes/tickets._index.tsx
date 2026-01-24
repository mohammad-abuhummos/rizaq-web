import { useState, useEffect, useCallback } from 'react';
import { Link, useNavigate } from 'react-router';
import { Header } from '~/components/Header';
import { CreateTicketModal } from '~/components/ticketing/CreateTicketModal';
import { getUserTickets } from '~/lib/services/ticketing';
import type { TicketSummary } from '~/lib/types/ticketing';
import { getAuthUser } from '~/lib/storage/auth-storage';

const STATUS_STYLES: Record<string, { label: string; color: string; background: string }> = {
  open: { label: 'مفتوحة', color: '#16A34A', background: '#DCFCE7' },
  in_progress: { label: 'قيد المعالجة', color: '#2563EB', background: '#DBEAFE' },
  waiting_customer: { label: 'بانتظارك', color: '#F59E0B', background: '#FEF3C7' },
  resolved: { label: 'تم الحل', color: '#10B981', background: '#D1FAE5' },
  closed: { label: 'مغلقة', color: '#6B7280', background: '#E5E7EB' },
};

const CATEGORY_LABELS: Record<string, string> = {
  technical: 'تقني',
  billing: 'دفع',
  account: 'حساب',
  general: 'عام',
  complaint: 'شكوى',
};

const resolveStatus = (status?: string) => {
  if (!status) return { label: '—', color: '#6B7280', background: '#E5E7EB' };
  const key = status.toLowerCase();
  return STATUS_STYLES[key] ?? { label: status, color: '#2563EB', background: '#DBEAFE' };
};

const formatRelativeTime = (iso?: string) => {
  if (!iso) return '—';
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return '—';
  const diff = Date.now() - date.getTime();
  const minute = 60 * 1000;
  const hour = 60 * minute;
  const day = 24 * hour;
  const week = 7 * day;
  if (diff < minute) return 'الآن';
  if (diff < hour) {
    const m = Math.floor(diff / minute);
    return m <= 1 ? 'قبل دقيقة' : `قبل ${m} دقائق`;
  }
  if (diff < day) {
    const h = Math.floor(diff / hour);
    return h <= 1 ? 'قبل ساعة' : `قبل ${h} ساعات`;
  }
  if (diff < week) {
    const d = Math.floor(diff / day);
    return d <= 1 ? 'أمس' : `قبل ${d} أيام`;
  }
  return date.toLocaleDateString('ar-EG', { day: 'numeric', month: 'short', year: 'numeric' });
};

export default function TicketsIndexPage() {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [tickets, setTickets] = useState<TicketSummary[]>([]);
  const [createModalOpen, setCreateModalOpen] = useState(false);

  const fetchTickets = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const auth = await getAuthUser<{ userId?: number; id?: number }>();
      const userId = auth?.userId ?? auth?.id;
      if (!userId) {
        throw new Error('يرجى تسجيل الدخول لعرض تذاكرك.');
      }
      const list = await getUserTickets(Number(userId));
      setTickets(list);
    } catch (e: any) {
      console.error('Failed to load tickets', e);
      setTickets([]);
      setError(e?.message ?? 'حدث خطأ أثناء تحميل التذاكر.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchTickets();
  }, [fetchTickets]);

  const sorted = [...tickets].sort(
    (a, b) => new Date(b.updatedAt ?? b.createdAt).getTime() - new Date(a.updatedAt ?? a.createdAt).getTime()
  );

  return (
    <div className="min-h-screen bg-gray-50 pb-20" style={{ direction: 'rtl' }}>
      <Header />

      <div className="w-full px-4 py-8 max-w-4xl mx-auto">
        <div className="mb-8 flex flex-wrap items-center justify-between gap-4">
          <div>
            <h1 className="text-3xl font-bold text-gray-900 mb-2">تذاكر الدعم</h1>
            <p className="text-gray-600">عرض تذاكرك والرد على الدعم</p>
          </div>
          <button
            type="button"
            onClick={() => setCreateModalOpen(true)}
            className="flex items-center gap-2 px-5 py-3 rounded-xl bg-blue-600 text-white font-bold hover:bg-blue-700 transition-colors"
          >
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
            </svg>
            فتح تذكرة جديدة
          </button>
        </div>

        {loading && (
          <div className="flex flex-col items-center justify-center py-20">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mb-4" />
            <p className="text-gray-500">جاري التحميل...</p>
          </div>
        )}

        {!loading && error && (
          <div className="flex flex-col items-center justify-center py-16">
            <div className="w-20 h-20 rounded-full bg-red-50 flex items-center justify-center mb-4">
              <svg className="w-10 h-10 text-red-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
            </div>
            <p className="text-lg text-red-600 text-center mb-6">{error}</p>
            <button
              onClick={fetchTickets}
              className="px-6 py-3 bg-blue-600 text-white rounded-xl font-semibold hover:bg-blue-700 transition-colors"
            >
              إعادة المحاولة
            </button>
          </div>
        )}

        {!loading && !error && sorted.length > 0 && (
          <div className="space-y-4">
            {sorted.map((t) => {
              const status = resolveStatus(t.status);
              const cat = CATEGORY_LABELS[t.category] ?? t.category;
              return (
                <Link
                  key={t.ticketId}
                  to={`/tickets/${t.ticketId}`}
                  className="block p-5 rounded-2xl border border-gray-200 bg-white hover:shadow-lg hover:border-blue-200 transition-all"
                >
                  <div className="flex items-start justify-between gap-4">
                    <div className="min-w-0 flex-1">
                      <h3 className="text-lg font-bold text-gray-900 truncate">{t.subject}</h3>
                      <p className="text-sm text-gray-500 mt-1">
                        #{t.ticketId} · {cat} · {formatRelativeTime(t.updatedAt ?? t.createdAt)}
                      </p>
                      <div className="flex items-center gap-2 mt-3">
                        <span
                          className="px-3 py-1 rounded-full text-xs font-semibold"
                          style={{ backgroundColor: status.background, color: status.color }}
                        >
                          {status.label}
                        </span>
                        {(t.unreadMessageCount ?? 0) > 0 && (
                          <span className="px-2 py-0.5 rounded-full bg-red-500 text-white text-xs font-bold">
                            {t.unreadMessageCount}
                          </span>
                        )}
                      </div>
                    </div>
                    <svg className="w-5 h-5 text-gray-400 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                    </svg>
                  </div>
                </Link>
              );
            })}
          </div>
        )}

        {!loading && !error && sorted.length === 0 && (
          <div className="flex flex-col items-center justify-center py-20">
            <div className="w-28 h-28 rounded-full bg-gray-100 flex items-center justify-center mb-6">
              <svg className="w-14 h-14 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M18.364 5.636l-3.536 3.536m0 5.656l3.536 3.536M9.172 9.172L5.636 5.636m3.536 9.192l-3.536 3.536M21 12a9 9 0 11-18 0 9 9 0 0118 0zm-5 0a4 4 0 11-8 0 4 4 0 018 0z" />
              </svg>
            </div>
            <h3 className="text-xl font-bold text-gray-900 mb-2">لا توجد تذاكر</h3>
            <p className="text-gray-500 text-center max-w-md mb-6">
              لم تفتح أي تذكرة دعم بعد. يمكنك فتح تذكرة من المحادثات أو المزادات أو النقل.
            </p>
            <button
              onClick={() => setCreateModalOpen(true)}
              className="px-6 py-3 bg-blue-600 text-white rounded-xl font-bold hover:bg-blue-700 transition-colors"
            >
              فتح تذكرة جديدة
            </button>
          </div>
        )}
      </div>

      <CreateTicketModal
        open={createModalOpen}
        onClose={() => setCreateModalOpen(false)}
        onSuccess={(ticketId) => {
          setCreateModalOpen(false);
          fetchTickets();
          navigate(`/tickets/${ticketId}`);
        }}
      />
    </div>
  );
}
