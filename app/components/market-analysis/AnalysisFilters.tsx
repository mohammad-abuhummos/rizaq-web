import { useState, useEffect, useCallback, useRef } from 'react';
import {
  getAvailableFilters,
  getProductsWithData,
  getCategories,
  getGovernoratesWithData,
} from '~/lib/services/market-analysis';
import type { AvailableFiltersResponse } from '~/lib/types/market-analysis';

interface AnalysisFiltersProps {
  onFiltersChange: (filters: {
    productId: number | null;
    governorate: number | null;
    category: string | null;
    startDate: string;
    endDate: string;
  }) => void;
}

export function AnalysisFilters({ onFiltersChange }: AnalysisFiltersProps) {
  const [filters, setFilters] = useState<AvailableFiltersResponse | null>(null);
  const [products, setProducts] = useState<{ productId: number; nameAr: string; nameEn: string; category: string }[]>([]);
  const [categories, setCategories] = useState<string[]>([]);
  const [governorates, setGovernorates] = useState<(number | null)[]>([]);
  const [loading, setLoading] = useState(true);

  const [selectedProductId, setSelectedProductId] = useState<number | null>(null);
  const [selectedGovernorate, setSelectedGovernorate] = useState<number | null>(null);
  const [selectedCategory, setSelectedCategory] = useState<string | null>(null);
  const [dateRange, setDateRange] = useState<{ start: string; end: string }>({
    start: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
    end: new Date().toISOString().split('T')[0],
  });

  useEffect(() => {
    loadFilters();
  }, []);

  useEffect(() => {
    if (selectedCategory) {
      loadProducts(selectedCategory);
    } else {
      loadProducts();
    }
  }, [selectedCategory]);

  // Debounce filter changes to prevent excessive API calls
  const debounceTimeoutRef = useRef<NodeJS.Timeout | null>(null);
  const prevFiltersRef = useRef<string>('');

  useEffect(() => {
    // Clear previous timeout
    if (debounceTimeoutRef.current) {
      clearTimeout(debounceTimeoutRef.current);
    }

    // Create filter key to check if filters actually changed
    const filterKey = `${selectedProductId}-${selectedGovernorate}-${selectedCategory}-${dateRange.start}-${dateRange.end}`;
    
    // Only trigger if filters actually changed
    if (filterKey === prevFiltersRef.current) {
      return;
    }

    prevFiltersRef.current = filterKey;

    // Debounce the filter change callback
    debounceTimeoutRef.current = setTimeout(() => {
      onFiltersChange({
        productId: selectedProductId,
        governorate: selectedGovernorate,
        category: selectedCategory,
        startDate: dateRange.start,
        endDate: dateRange.end,
      });
    }, 300); // 300ms debounce

    return () => {
      if (debounceTimeoutRef.current) {
        clearTimeout(debounceTimeoutRef.current);
      }
    };
  }, [selectedProductId, selectedGovernorate, selectedCategory, dateRange.start, dateRange.end, onFiltersChange]);

  const loadFilters = async () => {
    try {
      setLoading(true);
      const [filtersData, categoriesData, governoratesData] = await Promise.all([
        getAvailableFilters().catch(() => null),
        getCategories().catch(() => []),
        getGovernoratesWithData().catch(() => []),
      ]);

      setFilters(filtersData);
      setCategories(categoriesData);
      setGovernorates(governoratesData);
      if (filtersData) {
        setProducts(filtersData.products);
      }
    } catch (err) {
      console.error('Error loading filters:', err);
    } finally {
      setLoading(false);
    }
  };

  const loadProducts = async (category?: string | null) => {
    try {
      const productsData = await getProductsWithData({
        category: category || undefined,
      });
      setProducts(productsData);
    } catch (err) {
      console.error('Error loading products:', err);
    }
  };

  if (loading) {
    return (
      <div className="bg-white rounded-lg p-4 shadow-sm mb-6">
        <div className="animate-pulse space-y-4">
          <div className="h-4 bg-gray-200 rounded w-1/4"></div>
          <div className="h-10 bg-gray-200 rounded"></div>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-white rounded-lg p-4 shadow-sm mb-6">
      <h3 className="text-lg font-semibold mb-4 text-gray-800">الفلاتر</h3>
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Category Filter */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">الفئة</label>
          <select
            value={selectedCategory || ''}
            onChange={(e) => {
              setSelectedCategory(e.target.value || null);
              setSelectedProductId(null); // Reset product when category changes
            }}
            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent"
          >
            <option value="">جميع الفئات</option>
            {categories.map((cat) => (
              <option key={cat} value={cat}>
                {cat}
              </option>
            ))}
          </select>
        </div>

        {/* Product Filter */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">المنتج</label>
          <select
            value={selectedProductId || ''}
            onChange={(e) => setSelectedProductId(e.target.value ? parseInt(e.target.value) : null)}
            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent"
            disabled={!selectedCategory && categories.length > 0}
          >
            <option value="">جميع المنتجات</option>
            {products.map((product) => (
              <option key={product.productId} value={product.productId}>
                {product.nameAr}
              </option>
            ))}
          </select>
        </div>

        {/* Governorate Filter */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">المحافظة</label>
          <select
            value={selectedGovernorate || ''}
            onChange={(e) => setSelectedGovernorate(e.target.value ? parseInt(e.target.value) : null)}
            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent"
          >
            <option value="">جميع المحافظات</option>
            {governorates.map((gov) => (
              <option key={gov} value={gov || ''}>
                محافظة {gov}
              </option>
            ))}
          </select>
        </div>

        {/* Date Range */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">الفترة</label>
          <div className="flex gap-2">
            <input
              type="date"
              value={dateRange.start}
              onChange={(e) => setDateRange({ ...dateRange, start: e.target.value })}
              className="flex-1 px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent text-sm"
            />
            <input
              type="date"
              value={dateRange.end}
              onChange={(e) => setDateRange({ ...dateRange, end: e.target.value })}
              className="flex-1 px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent text-sm"
            />
          </div>
        </div>
      </div>

      {/* Quick Date Presets */}
      <div className="mt-4 flex gap-2 flex-wrap">
        <button
          onClick={() => {
            const end = new Date();
            const start = new Date();
            start.setDate(start.getDate() - 7);
            setDateRange({
              start: start.toISOString().split('T')[0],
              end: end.toISOString().split('T')[0],
            });
          }}
          className="px-3 py-1 text-sm bg-gray-100 hover:bg-gray-200 rounded-lg transition-colors"
        >
          آخر 7 أيام
        </button>
        <button
          onClick={() => {
            const end = new Date();
            const start = new Date();
            start.setDate(start.getDate() - 30);
            setDateRange({
              start: start.toISOString().split('T')[0],
              end: end.toISOString().split('T')[0],
            });
          }}
          className="px-3 py-1 text-sm bg-gray-100 hover:bg-gray-200 rounded-lg transition-colors"
        >
          آخر 30 يوم
        </button>
        <button
          onClick={() => {
            const end = new Date();
            const start = new Date();
            start.setMonth(start.getMonth() - 3);
            setDateRange({
              start: start.toISOString().split('T')[0],
              end: end.toISOString().split('T')[0],
            });
          }}
          className="px-3 py-1 text-sm bg-gray-100 hover:bg-gray-200 rounded-lg transition-colors"
        >
          آخر 3 أشهر
        </button>
        <button
          onClick={() => {
            const end = new Date();
            const start = new Date();
            start.setFullYear(start.getFullYear() - 1);
            setDateRange({
              start: start.toISOString().split('T')[0],
              end: end.toISOString().split('T')[0],
            });
          }}
          className="px-3 py-1 text-sm bg-gray-100 hover:bg-gray-200 rounded-lg transition-colors"
        >
          آخر سنة
        </button>
      </div>
    </div>
  );
}
