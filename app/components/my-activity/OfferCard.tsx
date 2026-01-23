import { Link } from 'react-router';
import type { OfferWithTenderDetailsDto } from '~/lib/types/tender';
import { formatCurrency } from '~/lib/utils/format';

interface OfferCardProps {
  offer: OfferWithTenderDetailsDto;
}

export function OfferCard({ offer }: OfferCardProps) {
  const imageUrl = offer.productImageUrl || offer.tenderImages?.[0] || '/placeholder.png';
  const cardColor = '#f59e0b'; // Default amber color
  
  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return new Intl.DateTimeFormat('ar-SA', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    }).format(date);
  };

  const getStatusBadge = (status: string) => {
    const statusMap: Record<string, { text: string; bg: string; textColor: string }> = {
      active: { text: 'نشط', bg: 'bg-green-100', textColor: 'text-green-800' },
      accepted: { text: 'مقبول', bg: 'bg-blue-100', textColor: 'text-blue-800' },
      rejected: { text: 'مرفوض', bg: 'bg-red-100', textColor: 'text-red-800' },
      awarded: { text: 'ممنوح', bg: 'bg-yellow-100', textColor: 'text-yellow-800' },
    };
    const statusInfo = statusMap[status.toLowerCase()] || statusMap.active;
    return (
      <span className={`px-3 py-1 rounded-full text-xs font-bold ${statusInfo.bg} ${statusInfo.textColor}`}>
        {statusInfo.text}
      </span>
    );
  };

  const getTenderStatusBadge = (status: string) => {
    const statusMap: Record<string, { text: string; bg: string; textColor: string }> = {
      open: { text: 'مفتوح', bg: 'bg-purple-100', textColor: 'text-purple-800' },
      closed: { text: 'مغلق', bg: 'bg-gray-100', textColor: 'text-gray-800' },
      cancelled: { text: 'ملغي', bg: 'bg-red-100', textColor: 'text-red-800' },
    };
    const statusInfo = statusMap[status.toLowerCase()] || statusMap.open;
    return (
      <span className={`px-3 py-1 rounded-full text-xs font-bold ${statusInfo.bg} ${statusInfo.textColor}`}>
        {statusInfo.text}
      </span>
    );
  };

  return (
    <Link
      to={`/tenders/${offer.tenderId}`}
      className="block bg-white rounded-2xl shadow-sm hover:shadow-md transition-all duration-300 overflow-hidden border border-gray-100"
    >
      <div className="relative">
        {/* Image */}
        <div
          className="w-full h-48 bg-cover bg-center relative"
          style={{
            backgroundImage: `url(${imageUrl})`,
            backgroundColor: cardColor,
          }}
        >
          <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent" />
          
          {/* Status Badges */}
          <div className="absolute top-3 left-3 flex flex-col gap-2">
            {getTenderStatusBadge(offer.tenderStatus)}
            {getStatusBadge(offer.status)}
          </div>

          {/* Awarded Badge */}
          {offer.isAwarded && (
            <div className="absolute top-3 right-3">
              <span className="px-3 py-1 rounded-full text-xs font-bold bg-yellow-400 text-yellow-900">
                🏆 تم قبول عرضك
              </span>
            </div>
          )}
        </div>

        {/* Content */}
        <div className="p-4 space-y-3">
          {/* Title */}
          <h3 className="text-lg font-bold text-gray-900 line-clamp-2" dir="rtl">
            {offer.tenderTitle}
          </h3>

          {/* Product Info */}
          <div className="flex items-center gap-2 text-sm text-gray-600" dir="rtl">
            <span className="font-medium">{offer.productNameAr}</span>
            <span>•</span>
            <span>{offer.tenderQuantity} {offer.tenderUnit}</span>
          </div>

          {/* Offer Details */}
          <div className="bg-gray-50 rounded-xl p-3 space-y-2" dir="rtl">
            <div className="flex items-center justify-between">
              <span className="text-xs text-gray-500">عرضك</span>
              <span className="text-base font-bold text-gray-900">
                {formatCurrency(offer.offeredPrice)}
              </span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-xs text-gray-500">الكمية المعروضة</span>
              <span className="text-sm font-medium text-gray-700">
                {offer.quantityOffered} {offer.tenderUnit}
              </span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-xs text-gray-500">الميزانية القصوى</span>
              <span className="text-sm font-medium text-gray-700">
                {formatCurrency(offer.tenderMaxBudget)}
              </span>
            </div>
            {offer.createdByName && (
              <div className="flex items-center justify-between pt-2 border-t border-gray-200">
                <span className="text-xs text-gray-500">المشتري</span>
                <span className="text-sm font-medium text-gray-700">{offer.createdByName}</span>
              </div>
            )}
          </div>

          {/* Delivery Location */}
          {offer.tenderDeliveryLocation && (
            <div className="flex items-center gap-2 text-xs text-gray-500" dir="rtl">
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
              </svg>
              <span>موقع التوصيل: {offer.tenderDeliveryLocation}</span>
            </div>
          )}

          {/* Notes */}
          {offer.notes && (
            <div className="bg-blue-50 rounded-lg p-2 text-xs text-gray-700" dir="rtl">
              <span className="font-medium">ملاحظات: </span>
              <span>{offer.notes}</span>
            </div>
          )}

          {/* Date */}
          <div className="flex items-center gap-2 text-xs text-gray-500" dir="rtl">
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
            </svg>
            <span>تاريخ العرض: {formatDate(offer.createdAt)}</span>
          </div>

          {/* Tender End Time */}
          <div className="flex items-center gap-2 text-xs text-gray-500" dir="rtl">
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
            <span>ينتهي في: {formatDate(offer.tenderEndTime)}</span>
          </div>
        </div>
      </div>
    </Link>
  );
}
