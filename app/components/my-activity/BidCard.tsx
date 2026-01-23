import { Link } from 'react-router';
import type { BidWithAuctionDetailsDto } from '~/lib/types/auction';
import { formatCurrency } from '~/lib/utils/format';

interface BidCardProps {
  bid: BidWithAuctionDetailsDto;
}

export function BidCard({ bid }: BidCardProps) {
  const imageUrl = bid.productImageUrl || bid.auctionImages?.[0] || '/placeholder.png';
  const cardColor = '#10b981'; // Default green color
  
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
      open: { text: 'مفتوح', bg: 'bg-green-100', textColor: 'text-green-800' },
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

  const isWinning = bid.auctionWinnerUserId === bid.bidderUserId;
  const isOutbid = bid.auctionCurrentPrice > bid.bidAmount;

  return (
    <Link
      to={`/auctions/${bid.auctionId}`}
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
          
          {/* Status Badge */}
          <div className="absolute top-3 left-3">
            {getStatusBadge(bid.auctionStatus)}
          </div>

          {/* Bid Status Indicator */}
          <div className="absolute top-3 right-3">
            {isWinning ? (
              <span className="px-3 py-1 rounded-full text-xs font-bold bg-yellow-400 text-yellow-900">
                🏆 فائز
              </span>
            ) : isOutbid ? (
              <span className="px-3 py-1 rounded-full text-xs font-bold bg-red-100 text-red-800">
                تم تجاوزك
              </span>
            ) : (
              <span className="px-3 py-1 rounded-full text-xs font-bold bg-green-100 text-green-800">
                أعلى مزايدة
              </span>
            )}
          </div>
        </div>

        {/* Content */}
        <div className="p-4 space-y-3">
          {/* Title */}
          <h3 className="text-lg font-bold text-gray-900 line-clamp-2" dir="rtl">
            {bid.auctionTitle}
          </h3>

          {/* Product Info */}
          <div className="flex items-center gap-2 text-sm text-gray-600" dir="rtl">
            <span className="font-medium">{bid.productNameAr}</span>
            <span>•</span>
            <span>{bid.cropQuantity} {bid.cropUnit}</span>
          </div>

          {/* Bid Details */}
          <div className="bg-gray-50 rounded-xl p-3 space-y-2" dir="rtl">
            <div className="flex items-center justify-between">
              <span className="text-xs text-gray-500">مزايدتك</span>
              <span className="text-base font-bold text-gray-900">
                {formatCurrency(bid.bidAmount)}
              </span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-xs text-gray-500">السعر الحالي</span>
              <span className="text-base font-bold text-green-600">
                {formatCurrency(bid.auctionCurrentPrice)}
              </span>
            </div>
            {bid.sellerName && (
              <div className="flex items-center justify-between pt-2 border-t border-gray-200">
                <span className="text-xs text-gray-500">البائع</span>
                <span className="text-sm font-medium text-gray-700">{bid.sellerName}</span>
              </div>
            )}
          </div>

          {/* Date */}
          <div className="flex items-center gap-2 text-xs text-gray-500" dir="rtl">
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
            </svg>
            <span>تاريخ المزايدة: {formatDate(bid.createdAt)}</span>
          </div>

          {/* Auction End Time */}
          <div className="flex items-center gap-2 text-xs text-gray-500" dir="rtl">
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
            <span>ينتهي في: {formatDate(bid.auctionEndTime)}</span>
          </div>
        </div>
      </div>
    </Link>
  );
}
