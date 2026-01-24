import { useState, useEffect, useCallback } from 'react';
import { createTicket } from '~/lib/services/ticketing';
import type { CreateTicketDto, TicketCategory, TicketPriority } from '~/lib/types/ticketing';
import { getAuthUser } from '~/lib/storage/auth-storage';

export interface CreateTicketContext {
  relatedConversationId?: number | null;
  relatedAuctionId?: number | null;
  relatedOrderId?: number | null;
  relatedTenderId?: number | null;
  defaultSubject?: string;
  defaultDescription?: string;
  sourceLabel?: string;
}

interface CreateTicketModalProps {
  open: boolean;
  onClose: () => void;
  onSuccess?: (ticketId: number) => void;
  context?: CreateTicketContext | null;
}

const CATEGORIES: { value: TicketCategory; label: string }[] = [
  { value: 'technical', label: 'تقني / خلل' },
  { value: 'billing', label: 'دفع / فواتير' },
  { value: 'account', label: 'حساب' },
  { value: 'general', label: 'استفسار عام' },
  { value: 'complaint', label: 'شكوى' },
];

const PRIORITIES: { value: TicketPriority; label: string }[] = [
  { value: 'low', label: 'منخفض' },
  { value: 'medium', label: 'متوسط' },
  { value: 'high', label: 'عالي' },
  { value: 'urgent', label: 'عاجل' },
];

export function CreateTicketModal({
  open,
  onClose,
  onSuccess,
  context,
}: CreateTicketModalProps) {
  const [userId, setUserId] = useState<number | null>(null);
  const [subject, setSubject] = useState('');
  const [description, setDescription] = useState('');
  const [category, setCategory] = useState<TicketCategory>('general');
  const [priority, setPriority] = useState<TicketPriority>('medium');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const applyContext = useCallback(() => {
    if (context?.defaultSubject) setSubject(context.defaultSubject);
    if (context?.defaultDescription) setDescription(context.defaultDescription);
  }, [context?.defaultSubject, context?.defaultDescription]);

  useEffect(() => {
    if (!open) return;
    setError(null);
    applyContext();
    getAuthUser<{ userId?: number; id?: number }>()
      .then((u) => {
        const id = u?.userId ?? u?.id ?? null;
        setUserId(id ? Number(id) : null);
      })
      .catch(() => setUserId(null));
  }, [open, applyContext]);

  const reset = useCallback(() => {
    setSubject('');
    setDescription('');
    setCategory('general');
    setPriority('medium');
    setError(null);
    setSubmitting(false);
  }, []);

  const handleClose = useCallback(() => {
    reset();
    onClose();
  }, [onClose, reset]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!userId) {
      setError('يرجى تسجيل الدخول لفتح تذكرة.');
      return;
    }
    const sub = subject.trim();
    const desc = description.trim();
    if (!sub || !desc) {
      setError('الموضوع والوصف مطلوبان.');
      return;
    }

    setSubmitting(true);
    setError(null);
    try {
      const dto: CreateTicketDto = {
        createdByUserId: userId,
        category,
        priority,
        subject: sub,
        description: desc,
        relatedConversationId: context?.relatedConversationId ?? undefined,
        relatedOrderId: context?.relatedOrderId ?? undefined,
        relatedAuctionId: context?.relatedAuctionId ?? undefined,
        relatedTenderId: context?.relatedTenderId ?? undefined,
      };
      const created = await createTicket(dto);
      const ticketId = (created as any)?.ticketId ?? (created as any)?.data?.ticketId;
      if (typeof ticketId === 'number') {
        handleClose();
        onSuccess?.(ticketId);
      } else {
        setError('تم إنشاء التذكرة لكن تعذر الحصول على رقمها.');
      }
    } catch (err: any) {
      setError(err?.message ?? 'فشل إنشاء التذكرة. حاول مرة أخرى.');
    } finally {
      setSubmitting(false);
    }
  };

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50"
      style={{ direction: 'rtl' }}
      role="dialog"
      aria-modal="true"
      aria-labelledby="create-ticket-title"
    >
      <div
        className="bg-white rounded-2xl shadow-xl max-w-lg w-full max-h-[90vh] overflow-y-auto"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="p-6 border-b border-gray-200 flex items-center justify-between">
          <h2 id="create-ticket-title" className="text-xl font-bold text-gray-900">
            فتح تذكرة دعم
          </h2>
          {context?.sourceLabel && (
            <span className="text-sm text-gray-500 px-3 py-1 bg-gray-100 rounded-lg">
              {context.sourceLabel}
            </span>
          )}
          <button
            type="button"
            onClick={handleClose}
            className="p-2 rounded-xl hover:bg-gray-100 text-gray-500 hover:text-gray-700 transition-colors"
            aria-label="إغلاق"
          >
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          {error && (
            <div className="p-4 rounded-xl bg-red-50 border border-red-200 flex items-center gap-3">
              <svg className="w-5 h-5 text-red-600 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
              <span className="text-sm text-red-700">{error}</span>
            </div>
          )}

          <div>
            <label htmlFor="ticket-subject" className="block text-sm font-semibold text-gray-700 mb-1">
              الموضوع *
            </label>
            <input
              id="ticket-subject"
              type="text"
              value={subject}
              onChange={(e) => setSubject(e.target.value)}
              placeholder="مثال: مشكلة في الدفع عند إتمام الطلب"
              className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl focus:border-blue-500 focus:outline-none"
              required
            />
          </div>

          <div>
            <label htmlFor="ticket-description" className="block text-sm font-semibold text-gray-700 mb-1">
              الوصف *
            </label>
            <textarea
              id="ticket-description"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="اشرح المشكلة أو الاستفسار بالتفصيل..."
              rows={4}
              className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl focus:border-blue-500 focus:outline-none resize-none"
              required
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label htmlFor="ticket-category" className="block text-sm font-semibold text-gray-700 mb-1">
                التصنيف
              </label>
              <select
                id="ticket-category"
                value={category}
                onChange={(e) => setCategory(e.target.value as TicketCategory)}
                className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl focus:border-blue-500 focus:outline-none"
              >
                {CATEGORIES.map((c) => (
                  <option key={c.value} value={c.value}>
                    {c.label}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label htmlFor="ticket-priority" className="block text-sm font-semibold text-gray-700 mb-1">
                الأولوية
              </label>
              <select
                id="ticket-priority"
                value={priority}
                onChange={(e) => setPriority(e.target.value as TicketPriority)}
                className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl focus:border-blue-500 focus:outline-none"
              >
                {PRIORITIES.map((p) => (
                  <option key={p.value} value={p.value}>
                    {p.label}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="flex gap-3 pt-4">
            <button
              type="button"
              onClick={handleClose}
              className="flex-1 py-3 rounded-xl font-bold text-gray-700 bg-gray-100 hover:bg-gray-200 transition-colors"
            >
              إلغاء
            </button>
            <button
              type="submit"
              disabled={submitting}
              className="flex-1 py-3 rounded-xl font-bold text-white bg-blue-600 hover:bg-blue-700 disabled:opacity-60 disabled:cursor-not-allowed transition-colors flex items-center justify-center gap-2"
            >
              {submitting ? (
                <>
                  <div className="animate-spin rounded-full h-5 w-5 border-2 border-white border-t-transparent" />
                  جاري الإرسال...
                </>
              ) : (
                'فتح التذكرة'
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
