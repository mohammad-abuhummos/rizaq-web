import { useState, useEffect } from 'react';
import { getLatestGovernmentPricesWithChanges } from '~/lib/services/government-price';
import type { GovernmentPriceWithProduct } from '~/lib/types/government-price';
import { GovernmentPriceCard } from '~/components/market/GovernmentPriceCard';
import { Header } from '~/components/Header';

export default function MarketAnalysisIndex() {
  const [prices, setPrices] = useState<GovernmentPriceWithProduct[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const loadPrices = async () => {
      try {
        setLoading(true);
        setError(null);
        const data = await getLatestGovernmentPricesWithChanges();
        // Take top 10 items as requested
        setPrices(data.slice(0, 10));
      } catch (err: any) {
        console.error('Error loading market analysis:', err);
        setError('فشل تحميل تحليلات السوق');
        setPrices([]);
      } finally {
        setLoading(false);
      }
    };

    loadPrices();
  }, []);

  return (
    <div className="min-h-screen bg-gray-50 pb-20">
      <Header />
      
      <div className="container mx-auto px-4 py-6">
        <div className="flex items-center justify-between mb-6">
          <h1 className="text-2xl font-bold text-gray-900">تحليلات السوق</h1>
          <a
            href="/market-analysis/comprehensive"
            className="px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors font-medium"
          >
            التحليل الشامل
          </a>
        </div>

        {loading ? (
          <div className="flex justify-center py-12">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-green-600"></div>
          </div>
        ) : error ? (
          <div className="text-center py-12 text-red-500 font-medium">
            {error}
          </div>
        ) : prices.length === 0 ? (
          <div className="text-center py-12 text-gray-500">
            لا توجد بيانات متاحة حالياً
          </div>
        ) : (
          <div className="space-y-3">
            {prices.map((priceData) => (
              <GovernmentPriceCard 
                key={priceData.governmentPriceId} 
                priceData={priceData}
              />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

