// import { Link } from 'react-router';
// import { EmptyPlaceholder } from '../home/EmptyPlaceholder';
// import type { GovernmentPriceWithProduct } from '~/lib/types/government-price';

// // Sparkline Chart Component
// export function SparklineChart({ 
//   data, 
//   isPositive,
//   width = 60,
//   height = 30
// }: { 
//   data: number[]; 
//   isPositive: boolean;
//   width?: number;
//   height?: number;
// }) {
//   if (!data || data.length === 0) {
//     return (
//       <div className={`flex items-center justify-center text-gray-400 text-xs`} style={{ width, height }}>
//         لا بيانات
//       </div>
//     );
//   }

//   // Normalize data for chart display
//   const min = Math.min(...data);
//   const max = Math.max(...data);
//   const range = max - min || 1; // Avoid division by zero
  
//   const padding = 2;
//   const chartWidth = width - padding * 2;
//   const chartHeight = height - padding * 2;

//   // Scale data points
//   const points = data.map((value, index) => {
//     const x = (index / (data.length - 1 || 1)) * chartWidth + padding;
//     const y = height - ((value - min) / range) * chartHeight - padding;
//     return { x, y };
//   });

//   // Create SVG path
//   const pathData = points
//     .map((point, index) => `${index === 0 ? 'M' : 'L'} ${point.x.toFixed(2)} ${point.y.toFixed(2)}`)
//     .join(' ');

//   const color = isPositive ? '#10b981' : '#ef4444'; // green-500 : red-500

//   return (
//     <svg width={width} height={height} className="overflow-visible">
//       <path
//         d={pathData}
//         fill="none"
//         stroke={color}
//         strokeWidth="2"
//         strokeLinecap="round"
//         strokeLinejoin="round"
//       />
//     </svg>
//   );
// }

// interface GovernmentPriceCardProps {
//   priceData: GovernmentPriceWithProduct;
//   onClick?: () => void;
// }

// export function GovernmentPriceCard({ priceData, onClick }: GovernmentPriceCardProps) {
//   const formattedPrice = priceData.currentPrice.toLocaleString('ar-SY', {
//     minimumFractionDigits: 2,
//     maximumFractionDigits: 2
//   });

//   const percentageChange = priceData.percentageChange;
//   const isPositive = percentageChange !== null && percentageChange >= 0;
//   const changeDisplay = percentageChange !== null 
//     ? `${isPositive ? '+' : ''}${percentageChange.toFixed(1)}%`
//     : '--';

//   const productName = priceData.productName || `منتج #${priceData.productId}`;
//   const productImage = priceData.productImage;

//   const CardContent = (
//     <div 
//       className="flex items-center justify-between p-3 rounded-lg transition-colors hover:bg-[#2a2a2a]"
//       style={{
//         backgroundColor: '#1e1e1e',
//         minHeight: '70px',
//         maxHeight: '85px',
//         borderRadius: '8px',
//         direction: 'rtl',
//         fontFamily: 'Cairo, sans-serif',
//         cursor: 'pointer'
//       }}
//     >
//       {/* RIGHT SIDE: Product Name, Subtitle, Image */}
//       <div className="flex items-center gap-3">
//         {/* Product Image with Right Margin */}
//         <div className="flex-shrink-0 w-12 h-12 rounded overflow-hidden bg-gray-700 flex items-center justify-center mr-2">
//           {productImage ? (
//             <img
//               src={productImage}
//               alt={productName}
//               className="w-full h-full object-cover"
//             />
//           ) : (
//             <EmptyPlaceholder type="listing" />
//           )}
//         </div>

//         {/* Product Info with Right Margin */}
//         <div className="flex flex-col items-start mr-2">
//           <div className="text-white font-bold text-sm leading-tight">
//             {productName}
//           </div>
//           <div className="text-gray-400 text-xs mt-1">
//             الشهر الحالي
//           </div>
//         </div>
//       </div>

//       {/* CENTER: Sparkline Chart */}
//       <div className="flex-1 flex justify-center">
//         <SparklineChart 
//           data={priceData.priceHistory || []} 
//           isPositive={isPositive}
//         />
//       </div>

//       {/* LEFT SIDE: Divider and Price */}
//       <div className="flex items-center">
//         {/* Vertical Divider */}
//         <div className="w-px h-10 bg-gray-600 mx-3"></div>

//         {/* Price and Percentage with Left Margin */}
//         <div className="flex flex-col items-end ml-2">
//           <div className="text-white text-lg font-bold leading-tight" style={{ direction: 'ltr' }}>
//             ل.س {formattedPrice}
//           </div>
//           <div 
//             className={`text-xs font-semibold mt-0.5 ${
//               percentageChange === null 
//                 ? 'text-gray-400' 
//                 : isPositive 
//                   ? 'text-green-500' 
//                   : 'text-red-500'
//             }`}
//             style={{ direction: 'ltr' }}
//           >
//             {changeDisplay}
//           </div>
//         </div>
//       </div>
//     </div>
//   );

//   if (onClick) {
//     return <div onClick={onClick}>{CardContent}</div>;
//   }

//   return (
//     <Link to={`/market-analysis/${priceData.productId}`}>
//       {CardContent}
//     </Link>
//   );
// }

import { Link } from 'react-router';
import { EmptyPlaceholder } from '../home/EmptyPlaceholder';
import type { GovernmentPriceWithProduct } from '~/lib/types/government-price';

// Sparkline
export function SparklineChart({ 
  data, 
  isPositive,
  width = 80,
  height = 35
}: { 
  data: number[]; 
  isPositive: boolean;
  width?: number;
  height?: number;
}) {
  if (!data || data.length === 0) {
    return (
      <div 
        className="flex items-center justify-center text-gray-400 text-xs"
        style={{ width, height }}
      >
        لا بيانات
      </div>
    );
  }

  const min = Math.min(...data);
  const max = Math.max(...data);
  const range = max - min || 1;

  const padding = 5;
  const chartWidth = width - padding * 2;
  const chartHeight = height - padding * 2;

  const points = data.map((value, index) => {
    const x = (index / (data.length - 1 || 1)) * chartWidth + padding;
    const y = height - ((value - min) / range) * chartHeight - padding;
    return { x, y };
  });

  const pathData = points
    .map((p, i) => `${i === 0 ? 'M' : 'L'} ${p.x.toFixed(2)} ${p.y.toFixed(2)}`)
    .join(' ');

  const color = isPositive ? '#10b981' : '#ef4444';

  return (
    <svg width={width} height={height} className="overflow-visible">
      <path
        d={pathData}
        fill="none"
        stroke={color}
        strokeWidth="2"
        strokeLinecap="round"
      />
    </svg>
  );
}

interface GovernmentPriceCardProps {
  priceData: GovernmentPriceWithProduct;
  onClick?: () => void;
}

export function GovernmentPriceCard({ priceData, onClick }: GovernmentPriceCardProps) {
  const formattedPrice = priceData.currentPrice.toLocaleString('en-SY', {
    minimumFractionDigits: 0,
    maximumFractionDigits: 0
  });

  const percentageChange = priceData.percentageChange;
  const isPositive = percentageChange !== null && percentageChange >= 0;

  const changeDisplay =
    percentageChange !== null
      ? `${isPositive ? '+' : ''}${percentageChange.toFixed(1)}%`
      : '--';

  const productName = priceData.productName || `منتج #${priceData.productId}`;

  const CardContent = (
    <div
      className="flex items-center justify-between p-3 rounded-lg "
      style={{
        backgroundColor: '#1e1e1e',
        minHeight: '95px',
        borderRadius: '10px',
        direction: 'rtl',
        fontFamily: 'Cairo, sans-serif',
        cursor: 'pointer'
      }}
    >
      {/* RIGHT SIDE */}
      <div className="flex items-center gap-3 flex-1">
        {/* Product Image */}
        <div className="w-12 h-12 rounded overflow-hidden bg-gray-700">
          {priceData.productImage ? (
            <img
              src={priceData.productImage}
              alt={productName}
              className="w-full h-full object-cover"
            />
          ) : (
            <EmptyPlaceholder type="listing" />
          )}
        </div>

        {/* Product Info */}
        <div className="flex flex-col items-start">
          <div className="text-white font-bold text-sm">
            {productName}
          </div>
          <div className="text-gray-400 text-xs">
            الشهر الحالي
          </div>
        </div>
      </div>
        <div className="justify-center">
        <SparklineChart 
          data={priceData.priceHistory || []}
          isPositive={isPositive}
          width={80}
          height={35}
        />
        </div>

      {/* LEFT SECTION */}

      <div className="flex items-center gap-3 flex-1 justify-end ml-8">
        {/* Sparkline */}
        

        {/* Divider */}
        <div className="w-px h-10 bg-white ml-10"></div>

        {/* Price + Percentage */}
        <div className="flex flex-col items-end">
          <div className="text-white font-bold  " style={{ direction: 'ltr', fontSize: '20px' }}>
            ل.س {formattedPrice}
          </div>

          <div
            className={`text-xs font-semibold ${
              percentageChange === null
                ? 'text-gray-400'
                : isPositive
                ? 'text-green-500'
                : 'text-red-500'
            }`}
            style={{ direction: 'ltr' }}
          >
            {changeDisplay}
          </div>
        </div>
      </div>
    </div>
  );

  if (onClick) {
    return <div onClick={onClick}>{CardContent}</div>;
  }

  return (
    <Link to={`/market-analysis/${priceData.productId}`}>
      {CardContent}
    </Link>
  );
}
