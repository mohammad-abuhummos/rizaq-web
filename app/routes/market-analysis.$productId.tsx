import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router';
import { getGovernmentPrices } from '~/lib/services/government-price';
import { listProducts } from '~/lib/services/product';
import type { GovernmentPrice } from '~/lib/types/government-price';
import type { Product } from '~/lib/services/product';
import { Header } from '~/components/Header';

// Detailed Chart Component
function DetailedChart({ data }: { data: GovernmentPrice[] }) {
  if (!data || data.length === 0) return null;

  // Sort by date ascending for the chart
  const sortedData = [...data].sort((a, b) => 
    new Date(a.effectiveFrom).getTime() - new Date(b.effectiveFrom).getTime()
  );

  const prices = sortedData.map(d => d.maxPricePerKg);
  const dates = sortedData.map(d => new Date(d.effectiveFrom));

  const minPrice = Math.min(...prices);
  const maxPrice = Math.max(...prices);
  const priceRange = maxPrice - minPrice || 1;
  
  // Chart dimensions
  const height = 300;
  const padding = 40;
  
  // Helper to scale values
  const getY = (price: number) => {
    return height - padding - ((price - minPrice) / priceRange) * (height - padding * 2);
  };

  return (
    <div className="w-full bg-[#1e1e1e] rounded-xl p-4 shadow-lg overflow-hidden">
      <div className="relative h-[300px] w-full">
        <svg width="100%" height="100%" className="overflow-visible">
          {/* Grid Lines */}
          {[0, 0.25, 0.5, 0.75, 1].map((ratio) => {
            const y = padding + (height - padding * 2) * ratio;
            const price = maxPrice - (priceRange * ratio);
            return (
              <g key={ratio}>
                <line 
                  x1="0" 
                  y1={y} 
                  x2="100%" 
                  y2={y} 
                  stroke="#333" 
                  strokeDasharray="4" 
                />
                <text 
                  x="0" 
                  y={y - 5} 
                  fill="#666" 
                  fontSize="10"
                  textAnchor="start"
                >
                  {price.toLocaleString()}
                </text>
              </g>
            );
          })}

          {/* Chart Line */}
          <path
            d={sortedData.map((d, i) => {
              const x = (i / (sortedData.length - 1)) * 100;
              const y = getY(d.maxPricePerKg);
              return `${i === 0 ? 'M' : 'L'} ${x}% ${y}`;
            }).join(' ')}
            fill="none"
            stroke="#10b981"
            strokeWidth="2"
            vectorEffect="non-scaling-stroke"
          />

          {/* Data Points */}
          {sortedData.map((d, i) => {
            const x = (i / (sortedData.length - 1)) * 100;
            const y = getY(d.maxPricePerKg);
            return (
              <circle
                key={i}
                cx={`${x}%`}
                cy={y}
                r="3"
                fill="#10b981"
                className="hover:r-5 transition-all cursor-pointer"
              >
                <title>
                  {new Date(d.effectiveFrom).toLocaleDateString('ar-SY')}
                  {'\n'}
                  {d.maxPricePerKg.toLocaleString()} ل.س
                </title>
              </circle>
            );
          })}
        </svg>
        
        {/* X-Axis Labels */}
        <div className="absolute bottom-0 left-0 right-0 flex justify-between text-xs text-gray-500 px-2">
          <span>{dates[0]?.toLocaleDateString('ar-SY')}</span>
          <span>{dates[dates.length - 1]?.toLocaleDateString('ar-SY')}</span>
        </div>
      </div>
    </div>
  );
}

export default function MarketAnalysisDetail() {
  const { productId } = useParams();
  const navigate = useNavigate();
  const [priceHistory, setPriceHistory] = useState<GovernmentPrice[]>([]);
  const [product, setProduct] = useState<Product | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const loadData = async () => {
      if (!productId) return;

      try {
        setLoading(true);
        setError(null);

        // Fetch all prices and filter by productId
        // In a real app, you'd have an endpoint for prices by product ID
        const [allPrices, productsRes] = await Promise.all([
          getGovernmentPrices(),
          listProducts()
        ]);

        const productPrices = allPrices.filter(p => String(p.productId) === productId);
        
        const products: Product[] = Array.isArray((productsRes as any)?.data) 
          ? (productsRes as any).data 
          : Array.isArray(productsRes) 
          ? productsRes 
          : [];
          
        const foundProduct = products.find(p => String(p.productId) === productId);

        if (productPrices.length === 0) {
          setError('لا توجد بيانات لهذا المنتج');
        }

        setPriceHistory(productPrices);
        setProduct(foundProduct || null);
      } catch (err: any) {
        console.error('Error loading details:', err);
        setError('فشل تحميل التفاصيل');
      } finally {
        setLoading(false);
      }
    };

    loadData();
  }, [productId]);

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-green-600"></div>
      </div>
    );
  }

  if (error || !product) {
    return (
      <div className="min-h-screen bg-gray-50 flex flex-col items-center justify-center p-4">
        <p className="text-red-500 mb-4">{error || 'المنتج غير موجود'}</p>
        <button 
          onClick={() => navigate('/market-analysis')}
          className="text-green-600 hover:underline"
        >
          العودة للقائمة
        </button>
      </div>
    );
  }

  const currentPrice = priceHistory[0]?.maxPricePerKg || 0;
  const lastPrice = priceHistory[1]?.maxPricePerKg || 0;
  const percentageChange = lastPrice > 0 
    ? ((currentPrice - lastPrice) / lastPrice) * 100 
    : 0;
  const isPositive = percentageChange >= 0;

  return (
    <div className="min-h-screen bg-gray-900 pb-20 text-white" dir="rtl">
      {/* Header */}
      <div className="bg-[#1e1e1e] px-4 py-4 shadow-md border-b border-gray-800 sticky top-0 z-10">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <button 
              onClick={() => navigate('/market-analysis')}
              className="w-8 h-8 flex items-center justify-center rounded-full bg-gray-800 hover:bg-gray-700 transition-colors"
            >
              <svg className="w-5 h-5 text-gray-300" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
              </svg>
            </button>
            <h1 className="text-lg font-bold">{product.nameAr}</h1>
          </div>
          <div className="w-10 h-10 rounded-full bg-gray-800 overflow-hidden">
            {product.imageUrl ? (
              <img src={product.imageUrl} alt={product.nameAr} className="w-full h-full object-cover" />
            ) : (
              <div className="w-full h-full bg-gray-700" />
            )}
          </div>
        </div>
      </div>

      <div className="p-4 space-y-6">
        {/* Price Info */}
        <div className="flex items-baseline gap-3">
          <span className="text-3xl font-bold text-white">
            {currentPrice.toLocaleString()} <span className="text-lg text-gray-400 font-normal">ل.س</span>
          </span>
          <span className={`text-sm font-medium px-2 py-1 rounded ${isPositive ? 'bg-green-900/30 text-green-400' : 'bg-red-900/30 text-red-400'}`}>
            {isPositive ? '+' : ''}{percentageChange.toFixed(2)}%
          </span>
        </div>

        {/* Chart */}
        <div>
          <h3 className="text-gray-400 mb-2 text-sm">تحليل السعر (سنة واحدة)</h3>
          <DetailedChart data={priceHistory} />
        </div>

        {/* Stats Grid */}
        <div className="grid grid-cols-2 gap-4">
          <div className="bg-[#1e1e1e] p-4 rounded-xl">
            <div className="text-gray-400 text-xs mb-1">أعلى سعر</div>
            <div className="text-xl font-bold">
              {Math.max(...priceHistory.map(p => p.maxPricePerKg)).toLocaleString()}
            </div>
          </div>
          <div className="bg-[#1e1e1e] p-4 rounded-xl">
            <div className="text-gray-400 text-xs mb-1">أدنى سعر</div>
            <div className="text-xl font-bold">
              {Math.min(...priceHistory.map(p => p.maxPricePerKg)).toLocaleString()}
            </div>
          </div>
          <div className="bg-[#1e1e1e] p-4 rounded-xl">
            <div className="text-gray-400 text-xs mb-1">عدد التحديثات</div>
            <div className="text-xl font-bold">{priceHistory.length}</div>
          </div>
          <div className="bg-[#1e1e1e] p-4 rounded-xl">
            <div className="text-gray-400 text-xs mb-1">آخر تحديث</div>
            <div className="text-sm font-bold">
              {new Date(priceHistory[0]?.effectiveFrom).toLocaleDateString('ar-SY')}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

