import { useState, useEffect, useCallback } from 'react';
import { useNavigate, useParams } from 'react-router';
import { Header } from '~/components/Header';
import { getAuctionById, updateAuction, listAuctionsCreatedByUser } from '~/lib/services/auction';
import { getAuthUser } from '~/lib/storage/auth-storage';
import type { AuctionDetail, UpdateAuctionDto } from '~/lib/types/auction';

export default function EditAuction() {
    const { auctionId } = useParams<{ auctionId: string }>();
    const navigate = useNavigate();
    
    const [auction, setAuction] = useState<AuctionDetail | null>(null);
    const [mounted, setMounted] = useState(false);
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const [canEdit, setCanEdit] = useState(false);

    // Form fields - only fields that API supports for update
    const [auctionTitle, setAuctionTitle] = useState('');
    const [auctionDescription, setAuctionDescription] = useState('');
    const [startingPrice, setStartingPrice] = useState('');
    const [minIncrement, setMinIncrement] = useState('');
    const [startTime, setStartTime] = useState('');
    const [endTime, setEndTime] = useState('');
    const [maxPrice, setMaxPrice] = useState('');

    useEffect(() => {
        setMounted(true);
    }, []);

    const load = useCallback(async () => {
        if (!auctionId) {
            setError('رقم المزاد غير صالح');
            setLoading(false);
            return;
        }
        setLoading(true);
        setError(null);
        try {
            // Auth check
            const auth = getAuthUser<{ userId?: number; id?: number }>();
            const userId = auth?.userId || auth?.id;
            if (!userId) {
                alert("غير مصرح");
                navigate('/login');
                return;
            }

            const details = await getAuctionById(Number(auctionId));
            const a = (details as any)?.data ?? details;

            // Verify ownership (best-effort) - exactly like mobile
            try {
                const mine = await listAuctionsCreatedByUser(Number(userId));
                const mines = ((mine as any)?.data ?? mine) as any[];
                setCanEdit(mines.some((x: any) => Number(x?.auctionId) === Number(auctionId)));
            } catch {
                setCanEdit(true); // fallback to allow edit if unreachable
            }

            setAuction(a as AuctionDetail);
            // Set form fields from auction data
            setAuctionTitle((a as any)?.auctionTitle || '');
            setAuctionDescription((a as any)?.auctionDescription || '');
            setStartingPrice(String((a as any)?.startingPrice ?? ''));
            setMinIncrement(String((a as any)?.minIncrement ?? ''));
            setStartTime((a as any)?.startTime || '');
            setEndTime((a as any)?.endTime || '');
            setMaxPrice(String((a as any)?.maxPrice ?? ''));
        } catch (e: any) {
            setError(e?.message || 'فشل تحميل بيانات المزاد');
        } finally {
            setLoading(false);
        }
    }, [auctionId, navigate]);

    useEffect(() => {
        if (mounted) {
            load();
        }
    }, [mounted, load]);

    const onSave = useCallback(async () => {
        if (!auctionId || !canEdit) return;
        if (saving) return;
        setSaving(true);
        try {
            // Build payload with all editable fields
            const payload: any = {
                auctionId: Number(auctionId),
                auctionTitle: auctionTitle || undefined,
                auctionDescription: auctionDescription || undefined,
                startingPrice: startingPrice ? Number(startingPrice) : undefined,
                minIncrement: minIncrement ? Number(minIncrement) : undefined,
                startTime: startTime || undefined,
                endTime: endTime || undefined,
                maxPrice: maxPrice ? Number(maxPrice) : undefined,
            };
            
            console.log('📤 Updating auction with payload:', JSON.stringify(payload, null, 2));
            await updateAuction(Number(auctionId), payload);
            alert('تم الحفظ - تم تحديث المزاد بنجاح');
            navigate(`/auctions/${auctionId}`);
        } catch (e: any) {
            console.error('❌ Update auction error:', e);
            console.error('❌ Error response:', e?.response);
            console.error('❌ Error status:', e?.status);
            console.error('❌ Error detail:', e?.detail);
            const errorMsg = e?.response?.error?.message || e?.response?.message || e?.message || 'فشل حفظ التعديلات';
            alert('خطأ: ' + errorMsg);
        } finally {
            setSaving(false);
        }
    }, [auctionId, canEdit, auctionTitle, auctionDescription, endTime, minIncrement, maxPrice, saving, startTime, startingPrice, navigate]);

    // Show loading during SSR and initial client mount
    if (!mounted || loading) {
        return (
            <div className="min-h-screen bg-gray-50">
                <Header />
                <div className="flex items-center justify-center p-10">
                    <div className="text-center">
                        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-green-600 mx-auto mb-4"></div>
                        <span className="text-gray-600">جاري التحميل...</span>
                    </div>
                </div>
            </div>
        );
    }

    if (error || !auction) {
        return (
            <div className="min-h-screen bg-gray-50">
                <Header />
                <div className="p-10 text-center">
                    <div className="text-red-600 text-lg mb-4">{error || 'حدث خطأ'}</div>
                    <button 
                        onClick={() => navigate(-1)} 
                        className="px-4 py-2 bg-gray-200 rounded-lg hover:bg-gray-300 transition-colors"
                    >
                        العودة
                    </button>
                </div>
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-gray-50 pb-20">
            <Header />
            <div className="max-w-3xl mx-auto px-4 py-8">
                <div className="flex justify-between items-center mb-8">
                    <h1 className="text-3xl font-bold text-gray-900">تعديل المزاد</h1>
                    <button onClick={() => navigate(-1)} className="text-gray-500 hover:text-gray-700">إلغاء</button>
                </div>

                {!canEdit && (
                    <div className="bg-amber-50 border border-amber-200 p-4 rounded-xl mb-6">
                        <p className="text-amber-800">لا تملك الصلاحية لتعديل هذا المزاد.</p>
                    </div>
                )}

                <div className="bg-white rounded-2xl shadow-sm p-8 space-y-6">
                    {/* Auction Name & Description */}
                    <div className="space-y-4">
                        <div>
                            <label className="block text-sm font-bold text-gray-700 mb-2">اسم المزاد</label>
                            <input 
                                type="text"
                                value={auctionTitle}
                                onChange={(e) => setAuctionTitle(e.target.value)}
                                placeholder="أدخل اسم المزاد"
                                className="w-full p-3 rounded-xl border border-gray-300 focus:border-green-500 focus:ring-2 focus:ring-green-200 text-right"
                                dir="rtl"
                            />
                        </div>
                        <div>
                            <label className="block text-sm font-bold text-gray-700 mb-2">وصف المزاد</label>
                            <textarea 
                                value={auctionDescription}
                                onChange={(e) => setAuctionDescription(e.target.value)}
                                placeholder="أدخل وصف المزاد"
                                rows={3}
                                className="w-full p-3 rounded-xl border border-gray-300 focus:border-green-500 focus:ring-2 focus:ring-green-200 text-right resize-none"
                                dir="rtl"
                            />
                        </div>
                    </div>

                    {/* Price fields */}
                    <div className="grid md:grid-cols-3 gap-6">
                        <div>
                            <label className="block text-sm font-bold text-gray-700 mb-2">السعر الابتدائي</label>
                            <input 
                                type="text"
                                inputMode="numeric"
                                value={startingPrice}
                                onChange={(e) => setStartingPrice(e.target.value)}
                                placeholder="0"
                                className="w-full p-3 rounded-xl border border-gray-300 focus:border-green-500 focus:ring-2 focus:ring-green-200 text-right"
                            />
                        </div>
                        <div>
                            <label className="block text-sm font-bold text-gray-700 mb-2">الحد الأدنى للزيادة</label>
                            <input 
                                type="text"
                                inputMode="numeric"
                                value={minIncrement}
                                onChange={(e) => setMinIncrement(e.target.value)}
                                placeholder="0"
                                className="w-full p-3 rounded-xl border border-gray-300 focus:border-green-500 focus:ring-2 focus:ring-green-200 text-right"
                            />
                        </div>
                        <div>
                            <label className="block text-sm font-bold text-gray-700 mb-2">الحد الأقصى للسعر</label>
                            <input 
                                type="text"
                                inputMode="numeric"
                                value={maxPrice}
                                onChange={(e) => setMaxPrice(e.target.value)}
                                placeholder="0"
                                className="w-full p-3 rounded-xl border border-gray-300 focus:border-green-500 focus:ring-2 focus:ring-green-200 text-right"
                            />
                        </div>
                    </div>

                    {/* Date fields - TEXT inputs to preserve exact ISO format like mobile app */}
                    <div className="grid md:grid-cols-2 gap-6">
                        <div>
                            <label className="block text-sm font-bold text-gray-700 mb-2">تاريخ البداية (ISO)</label>
                            <input 
                                type="text"
                                value={startTime}
                                onChange={(e) => setStartTime(e.target.value)}
                                placeholder="2025-11-03T22:26:11.828"
                                className="w-full p-3 rounded-xl border border-gray-300 focus:border-green-500 focus:ring-2 focus:ring-green-200 text-left font-mono text-sm"
                                dir="ltr"
                            />
                        </div>
                        <div>
                            <label className="block text-sm font-bold text-gray-700 mb-2">تاريخ الإغلاق (ISO)</label>
                            <input 
                                type="text"
                                value={endTime}
                                onChange={(e) => setEndTime(e.target.value)}
                                placeholder="2027-11-03T22:26:11.828"
                                className="w-full p-3 rounded-xl border border-gray-300 focus:border-green-500 focus:ring-2 focus:ring-green-200 text-left font-mono text-sm"
                                dir="ltr"
                            />
                        </div>
                    </div>

                    {/* Save button */}
                    <div className="pt-6">
                        <button 
                            type="button"
                            onClick={onSave}
                            disabled={!canEdit || saving}
                            className={`w-full py-4 rounded-xl text-white font-bold text-lg shadow-lg transition-all ${
                                !canEdit || saving 
                                    ? "bg-gray-400 cursor-not-allowed" 
                                    : "bg-green-600 hover:bg-green-700 transform hover:scale-[1.01]"
                            }`}
                        >
                            {saving ? "جاري الحفظ..." : "حفظ التغييرات"}
                        </button>
                    </div>
                </div>
            </div>
        </div>
    );
}
