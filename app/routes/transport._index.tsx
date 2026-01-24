import { useState, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router';
import { Header } from '~/components/Header';
import { CreateTicketModal } from '~/components/ticketing/CreateTicketModal';
import { getTransportRequests } from '~/lib/services/transport';
import type { TransportRequest } from '~/lib/types/transport';

export default function TransportIndexPage() {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [requests, setRequests] = useState<TransportRequest[]>([]);
  const [ticketModalOpen, setTicketModalOpen] = useState(false);

  const fetchRequests = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await getTransportRequests();
      const raw = (res as any)?.data ?? res;
      const arr = Array.isArray(raw) ? raw : raw?.items ?? [];
      setRequests(arr);
    } catch (e: any) {
      console.warn('Transport requests fetch failed', e);
      setRequests([]);
      setError(e?.message ?? null);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchRequests();
  }, [fetchRequests]);

  return (
    <div className="min-h-screen bg-gray-50 pb-20" style={{ direction: 'rtl' }}>
      <Header />

      <div className="w-full px-4 py-8 max-w-4xl mx-auto">
        <div className="mb-8 flex flex-wrap items-center justify-between gap-4">
          <div>
            <h1 className="text-3xl font-bold text-gray-900 mb-2">خدمات النقل</h1>
            <p className="text-gray-600">طلبات النقل وعروض الناقلين</p>
          </div>
          <button
            type="button"
            onClick={() => setTicketModalOpen(true)}
            className="flex items-center gap-2 px-5 py-3 rounded-xl bg-amber-500 text-white font-bold hover:bg-amber-600 transition-colors"
          >
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M18.364 5.636l-3.536 3.536m0 5.656l3.536 3.536M9.172 9.172L5.636 5.636m3.536 9.192l-3.536 3.536M21 12a9 9 0 11-18 0 9 9 0 0118 0zm-5 0a4 4 0 11-8 0 4 4 0 018 0z" />
            </svg>
            تذكرة دعم
          </button>
        </div>

        {loading && (
          <div className="flex flex-col items-center justify-center py-20">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-indigo-600 mb-4" />
            <p className="text-gray-500">جاري التحميل...</p>
          </div>
        )}

        {!loading && error && (
          <div className="bg-amber-50 border border-amber-200 rounded-2xl p-6 mb-6">
            <p className="text-amber-800 text-sm">{error}</p>
            <button
              onClick={fetchRequests}
              className="mt-3 px-4 py-2 rounded-lg bg-amber-100 text-amber-800 font-semibold hover:bg-amber-200"
            >
              إعادة المحاولة
            </button>
          </div>
        )}

        {!loading && (
          <div className="space-y-6">
            <div className="bg-white rounded-2xl border border-gray-200 p-6">
              <h2 className="text-xl font-bold text-gray-900 mb-4">طلبات النقل</h2>
              {requests.length === 0 ? (
                <div className="text-center py-12 text-gray-500">
                  لا توجد طلبات نقل حالياً. يمكنك فتح تذكرة دعم لأي استفسار عن خدمات النقل.
                </div>
              ) : (
                <ul className="space-y-4">
                  {requests.map((r) => (
                    <li
                      key={r.transportRequestId}
                      className="p-4 rounded-xl border border-gray-100 hover:border-indigo-200 transition-colors"
                    >
                      <div className="flex justify-between items-start">
                        <div>
                          <p className="font-bold text-gray-900">طلب #{r.transportRequestId}</p>
                          <p className="text-sm text-gray-500 mt-1">
                            {(r as any).origin ?? '—'} → {(r as any).destination ?? '—'}
                          </p>
                        </div>
                      </div>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </div>
        )}
      </div>

      <CreateTicketModal
        open={ticketModalOpen}
        onClose={() => setTicketModalOpen(false)}
        onSuccess={(ticketId) => {
          setTicketModalOpen(false);
          navigate(`/tickets/${ticketId}`);
        }}
        context={{
          defaultSubject: 'استفسار عن خدمات النقل',
          sourceLabel: 'نقل',
        }}
      />
    </div>
  );
}
