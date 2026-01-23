import { useState, useEffect } from 'react';
import { Link } from 'react-router';
import { getLatestGovernmentPricesWithChanges } from '~/lib/services/government-price';
import type { GovernmentPriceWithProduct } from '~/lib/types/government-price';
import { GovernmentPriceCard } from '../market/GovernmentPriceCard';

const CITIES = [
  'دمشق', 'حمص', 'اللاذقية', 'درعا', 'حلب', 
  'طرطوس', 'الرقة', 'حماة', 'إدلب', 'السويداء'
];

function CitySelector() {
  const [selectedCity, setSelectedCity] = useState('دمشق');

  return (
    <div className="flex items-center gap-6 overflow-x-auto scrollbar-hide py-4 px-2 mb-2" style={{ direction: 'rtl' }}>
      {CITIES.map((city) => (
        <button
          key={city}
          onClick={() => setSelectedCity(city)}
          className={`text-base font-bold whitespace-nowrap transition-colors ${
            selectedCity === city 
              ? 'text-green-700 scale-105' 
              : 'text-gray-400 hover:text-gray-600'
          }`}
        >
          {city}
        </button>
      ))}
    </div>
  );
}

// Main Government Pricing Section Component
export function GovernmentPricingSection() {
  const [prices, setPrices] = useState<GovernmentPriceWithProduct[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const loadPrices = async () => {
      try {
        setLoading(true);
        setError(null);
        const data = await getLatestGovernmentPricesWithChanges();
        setPrices(data);
      } catch (err: any) {
        console.error('Error loading government prices:', err);
        setError('فشل تحميل أسعار الحكومة');
        setPrices([]);
      } finally {
        setLoading(false);
      }
    };

    loadPrices();
  }, []);

  if (loading) {
    return (
      <div className="py-8 flex justify-center">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-green-600"></div>
      </div>
    );
  }

  if (error || prices.length === 0) {
    return null; // Don't show section if no data
  }

  return (
    <div className="py-2 bg-gray-50 rounded-xl p-4 mb-8 shadow-sm" style={{ direction: 'rtl', fontFamily: 'Cairo, sans-serif' }}>
      {/* City Selector Header */}
      <CitySelector />

      {/* Price Cards Container */}
      <div className="space-y-9 relative pb-12">
        {prices.map((priceData) => (
          <GovernmentPriceCard 
            key={priceData.governmentPriceId} 
            priceData={priceData}
          />
        ))}
        
        {/* Gradient Overlay for Fade Effect */}
        <div 
          className="absolute bottom-0 left-0 right-0 h-32 pointer-events-none"
          style={{
            background: 'linear-gradient(to top, rgba(249, 250, 251, 1) 0%, rgba(249, 250, 251, 0.8) 40%, rgba(249, 250, 251, 0) 100%)',
            zIndex: 10
          }}
        ></div>

        {/* Floating Navigation Button */}
        <div className="absolute bottom-0 left-0 right-0 flex justify-center z-20 pb-4">
          <Link
            to="/market-analysis"
            className="bg-green-700 hover:bg-green-800 text-white text-center font-bold py-3 px-8 rounded-lg transition-colors shadow-lg hover:shadow-xl flex items-center gap-2"
            style={{ fontFamily: 'Cairo, sans-serif' }}
          >
            شاهد تحليلات السوق
          </Link>
        </div>
      </div>
    </div>
  );
}

