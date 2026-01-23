import { useState, useEffect, useRef, useMemo } from 'react';
import { Link } from 'react-router';
import { getOpenAuctions } from '~/lib/services/auction';
import { listOpenTenders } from '~/lib/services/tender';
import { listDirectListings } from '~/lib/services/direct';
import type { OpenAuction } from '~/lib/types/auction';
import type { Tender } from '~/lib/types/tender';
import type { DirectListing } from '~/lib/types/direct';
import { EmptyPlaceholder } from './EmptyPlaceholder';
import { AuctionCard } from './AuctionCard';
import { TenderCard } from './TenderCard';
import { DirectListingCard } from './DirectListingCard';
import { GovernmentPricingSection } from './GovernmentPricingSection';

interface CategoryFilterState {
  categoryId: number | null;
  keywords: string[];
  isActive: boolean;
  label?: string;
}

interface HomeTabsProps {
  refreshKey: number;
  categoryFilter: CategoryFilterState;
  searchQuery: string;
}

// Helper function to normalize text for filtering (matching mobile app)
const normalizeText = (value?: string | null) =>
  typeof value === "string" ? value.trim().toLowerCase() : "";

export function HomeTabs({ refreshKey, categoryFilter, searchQuery }: HomeTabsProps) {
  const [allAuctions, setAllAuctions] = useState<OpenAuction[]>([]);
  const [allTenders, setAllTenders] = useState<Tender[]>([]);
  const [allListings, setAllListings] = useState<DirectListing[]>([]);
  const [loading, setLoading] = useState(true);
  const isLoadingRef = useRef(false);
  const isMountedRef = useRef(true);
  // Auction carousel refs and state
  const carouselRef = useRef<HTMLDivElement>(null);
  const [currentPage, setCurrentPage] = useState(0);
  const [canScrollLeft, setCanScrollLeft] = useState(false);
  const [canScrollRight, setCanScrollRight] = useState(true);
  
  // Tender carousel refs and state
  const tenderCarouselRef = useRef<HTMLDivElement>(null);
  const [tenderCurrentPage, setTenderCurrentPage] = useState(0);
  const [tenderCanScrollLeft, setTenderCanScrollLeft] = useState(false);
  const [tenderCanScrollRight, setTenderCanScrollRight] = useState(true);
  
  // Direct listing carousel refs and state
  const listingCarouselRef = useRef<HTMLDivElement>(null);
  const [listingCurrentPage, setListingCurrentPage] = useState(0);
  const [listingCanScrollLeft, setListingCanScrollLeft] = useState(false);
  const [listingCanScrollRight, setListingCanScrollRight] = useState(true);
  
  // Cards visible per page based on screen size
  const cardsPerPage = 4; // 4 cards per page on desktop

  useEffect(() => {
    isMountedRef.current = true;
    return () => {
      isMountedRef.current = false;
    };
  }, []);

  useEffect(() => {
    // Prevent multiple simultaneous API calls
    if (isLoadingRef.current) {
      return;
    }

    const loadData = async () => {
      isLoadingRef.current = true;
      if (isMountedRef.current) {
        setLoading(true);
      }

      try {
        const [auctionsRes, tendersRes, listingsRes] = await Promise.all([
          getOpenAuctions().catch(() => ({ data: { items: [] } })),
          listOpenTenders().catch(() => ({ data: [] })),
          listDirectListings().catch(() => ({ data: { items: [] } })),
        ]);

        // Only update state if component is still mounted
        if (isMountedRef.current) {
          // Handle new API response structure: { success: true, data: { items: [...] } }
          // Based on console: data: {items: Array(20), totalCount: 34, ...}
          // The HTTP client returns: { success: true, data: { items: [...], totalCount: 34, ... } }
          // So auctionsRes.data is { items: [...], totalCount: 34, ... }
          let auctionsData: any[] = [];
          
          // Try multiple possible response structures
          const resData = (auctionsRes as any)?.data;
          
          // Check for new structure first: data.items
          if (resData?.items && Array.isArray(resData.items)) {
            auctionsData = resData.items;
          } 
          // Check for old structure: data is array
          else if (Array.isArray(resData)) {
            auctionsData = resData;
          } 
          // Check if response itself is array (unlikely but handle it)
          else if (Array.isArray(auctionsRes)) {
            auctionsData = auctionsRes;
          }
          
          console.log('🔍 Auctions Extraction:', {
            'auctionsRes': auctionsRes,
            'resData (auctionsRes.data)': resData,
            'resData.items exists?': !!resData?.items,
            'resData.items is array?': Array.isArray(resData?.items),
            'resData.items.length': resData?.items?.length,
            'extracted auctionsData.length': auctionsData.length,
            'first auctionId': auctionsData[0]?.auctionId
          });
          
          if (auctionsData.length === 0 && resData?.items) {
            console.error('❌ ERROR: resData.items exists but auctionsData is empty!', {
              resData,
              items: resData.items
            });
          }
          
          setAllAuctions(auctionsData);
          
          // Tenders might still use old structure
          const tendersDataRaw = (tendersRes.data as any);
          let tendersData: any[] = [];
          if (tendersDataRaw?.items && Array.isArray(tendersDataRaw.items)) {
            tendersData = tendersDataRaw.items;
          } else if (Array.isArray(tendersDataRaw)) {
            tendersData = tendersDataRaw;
          }
          setAllTenders(tendersData);
          
          // Listings use new structure
          const listingsDataRaw = (listingsRes.data as any);
          let listingsData: any[] = [];
          if (listingsDataRaw?.items && Array.isArray(listingsDataRaw.items)) {
            listingsData = listingsDataRaw.items;
          } else if (Array.isArray(listingsDataRaw)) {
            listingsData = listingsDataRaw;
          }
          setAllListings(listingsData);
          setLoading(false);
        }
      } catch (error) {
        console.error('Error loading data:', error);
        if (isMountedRef.current) {
          setLoading(false);
        }
      } finally {
        isLoadingRef.current = false;
      }
    };

    loadData();
  }, [refreshKey]);

  // Filtering logic (matching mobile app)
  const normalizedKeywords = useMemo(() => {
    if (!categoryFilter?.isActive) return [];
    const seeds =
      categoryFilter.keywords.length || !categoryFilter.label
        ? categoryFilter.keywords
        : [categoryFilter.label];
    const unique = new Set<string>();
    seeds.forEach((keyword) => {
      const normalized = normalizeText(keyword);
      if (normalized) unique.add(normalized);
    });
    return Array.from(unique);
  }, [categoryFilter]);

  const shouldCategoryFilter =
    categoryFilter?.isActive && normalizedKeywords.length > 0;
  const normalizedSearchTerm = normalizeText(searchQuery);
  const hasSearch = normalizedSearchTerm.length > 0;

  // Filter auctions
  const visibleAuctions = useMemo(() => {
    if (!shouldCategoryFilter && !hasSearch) {
      console.log('🔍 visibleAuctions (no filter):', {
        'allAuctions.length': allAuctions.length,
        'returning all auctions': true
      });
      return allAuctions;
    }
    console.log('🔍 visibleAuctions (with filter):', {
      'allAuctions.length': allAuctions.length,
      'shouldCategoryFilter': shouldCategoryFilter,
      'hasSearch': hasSearch
    });
    return allAuctions
    .filter((auction) => {
      const fields = [
        auction.auctionTitle,
        auction.auctionDescription,
        (auction as any).cropName,
      ];
      const haystacks = fields
        .map((value) => normalizeText(value))
        .filter((value) => value.length > 0);
      if (!haystacks.length) return false;
      const matchesCategory =
        !shouldCategoryFilter ||
        normalizedKeywords.some((keyword) =>
          haystacks.some((text) => text.includes(keyword))
        );
      const matchesSearch =
        !hasSearch ||
        haystacks.some((text) => text.includes(normalizedSearchTerm));
      return matchesCategory && matchesSearch;
    });
  }, [
    allAuctions,
    normalizedKeywords,
    shouldCategoryFilter,
    hasSearch,
    normalizedSearchTerm,
  ]);

  const finalAuctions = useMemo(() => {
    const result = !shouldCategoryFilter && !hasSearch
      ? visibleAuctions.slice(0, 5)
      : visibleAuctions;
    console.log('🔍 finalAuctions (for rendering):', {
      'visibleAuctions.length': visibleAuctions.length,
      'finalAuctions.length': result.length,
      'will render': result.length + ' cards',
      'shouldCategoryFilter': shouldCategoryFilter,
      'hasSearch': hasSearch,
      'first 3 auctionIds': result.slice(0, 3).map(a => a.auctionId)
    });
    return result;
  }, [visibleAuctions, shouldCategoryFilter, hasSearch]);

  // Filter tenders
  const filteredTenders = useMemo(() => {
    if (!shouldCategoryFilter && !hasSearch) return allTenders;
    return allTenders.filter((tender) => {
      const fields = [
        tender.title,
        tender.description,
        tender.cropName,
        tender.deliveryLocation,
        tender.status,
      ];
      const haystacks = fields
        .map((value) => normalizeText(value))
        .filter((value) => value.length > 0);
      if (!haystacks.length) return false;
      const matchesCategory =
        !shouldCategoryFilter ||
        normalizedKeywords.some((keyword) =>
          haystacks.some((text) => text.includes(keyword))
        );
      const matchesSearch =
        !hasSearch ||
        haystacks.some((text) => text.includes(normalizedSearchTerm));
      return matchesCategory && matchesSearch;
    });
  }, [
    allTenders,
    normalizedKeywords,
    shouldCategoryFilter,
    hasSearch,
    normalizedSearchTerm,
  ]);

  const visibleTenders = useMemo(() => {
    if (!shouldCategoryFilter && !hasSearch) {
      return filteredTenders.slice(0, 5);
    }
    return filteredTenders;
  }, [filteredTenders, shouldCategoryFilter, hasSearch]);

  // Filter listings
  const filteredListings = useMemo(() => {
    if (!shouldCategoryFilter && !hasSearch) return allListings;
    return allListings.filter((listing) => {
      const fields = [listing.title, listing.cropName, listing.status];
      const haystacks = fields
        .map((value) => normalizeText(value))
        .filter((value) => value.length > 0);
      if (!haystacks.length) return false;
      const matchesCategory =
        !shouldCategoryFilter ||
        normalizedKeywords.some((keyword) =>
          haystacks.some((text) => text.includes(keyword))
        );
      const matchesSearch =
        !hasSearch ||
        haystacks.some((text) => text.includes(normalizedSearchTerm));
      return matchesCategory && matchesSearch;
    });
  }, [
    allListings,
    normalizedKeywords,
    shouldCategoryFilter,
    hasSearch,
    normalizedSearchTerm,
  ]);

  const visibleListings = useMemo(() => {
    if (!shouldCategoryFilter && !hasSearch) {
      return filteredListings.slice(0, 5);
    }
    return filteredListings;
  }, [filteredListings, shouldCategoryFilter, hasSearch]);

  // Calculate pagination
  const totalPages = Math.ceil(finalAuctions.length / cardsPerPage);

  // Check scroll position
  const checkScrollPosition = () => {
    if (!carouselRef.current) return;
    
    const container = carouselRef.current;
    const scrollLeft = container.scrollLeft;
    const scrollWidth = container.scrollWidth;
    const clientWidth = container.clientWidth;
    const maxScroll = Math.max(0, scrollWidth - clientWidth);
    const absScroll = Math.abs(scrollLeft);
    
    // Check if we need scrolling at all
    const needsScrolling = scrollWidth > clientWidth;
    
    if (!needsScrolling) {
      // All cards fit in one page, disable both arrows
      setCanScrollLeft(false);
      setCanScrollRight(false);
      setCurrentPage(0);
      return;
    }
    
    // Update arrow states
    setCanScrollLeft(absScroll > 1); // Can scroll left if not at start
    setCanScrollRight(absScroll < maxScroll - 1); // Can scroll right if not at end
    
    // Calculate current page
    const cardWidth = 280 + 24;
    const scrollAmount = cardsPerPage * cardWidth;
    const currentPageIndex = Math.round(absScroll / scrollAmount);
    setCurrentPage(Math.min(Math.max(currentPageIndex, 0), Math.max(0, totalPages - 1)));
  };

  // Initialize scroll position check
  useEffect(() => {
    const container = carouselRef.current;
    if (!container) return;

    // Initial check after render and layout calculation
    const initCheck = () => {
      // Reset scroll to start
      container.scrollLeft = 0;
      // Check position after a delay to ensure layout is calculated
      setTimeout(checkScrollPosition, 200);
    };
    
    // Wait for next frame to ensure layout is calculated
    requestAnimationFrame(() => {
      initCheck();
    });
    
    // Listen for scroll events
    container.addEventListener('scroll', checkScrollPosition, { passive: true });
    window.addEventListener('resize', checkScrollPosition);

    return () => {
      container.removeEventListener('scroll', checkScrollPosition);
      window.removeEventListener('resize', checkScrollPosition);
    };
  }, [finalAuctions.length, totalPages]);

  // Scroll handlers - Fixed to work correctly
  const scrollCarousel = (direction: 'left' | 'right') => {
    if (!carouselRef.current) return;
    
    const container = carouselRef.current;
    const cardWidth = 280 + 24; // card width + gap
    const scrollAmount = cardsPerPage * cardWidth;
    const currentScroll = container.scrollLeft;
    
    // Calculate new scroll position
    let newScroll: number;
    if (direction === 'right') {
      // Scroll right (next page) - move forward
      newScroll = currentScroll + scrollAmount;
    } else {
      // Scroll left (previous page) - move backward
      newScroll = Math.max(0, currentScroll - scrollAmount);
    }
    
    // Scroll to new position
    container.scrollTo({ left: newScroll, behavior: 'smooth' });
    
    // Update state after scroll animation
    setTimeout(() => {
      checkScrollPosition();
    }, 300);
  };

  const goToPage = (pageIndex: number) => {
    if (!carouselRef.current) return;
    
    const container = carouselRef.current;
    const cardWidth = 280 + 24;
    const scrollAmount = pageIndex * cardsPerPage * cardWidth;
    
    container.scrollTo({ left: scrollAmount, behavior: 'smooth' });
    setTimeout(checkScrollPosition, 100);
  };

  // Tender carousel functions
  const checkTenderScrollPosition = () => {
    if (!tenderCarouselRef.current) return;
    
    const container = tenderCarouselRef.current;
    const scrollLeft = container.scrollLeft;
    const scrollWidth = container.scrollWidth;
    const clientWidth = container.clientWidth;
    const maxScroll = Math.max(0, scrollWidth - clientWidth);
    const absScroll = Math.abs(scrollLeft);
    
    const needsScrolling = scrollWidth > clientWidth;
    
    if (!needsScrolling) {
      setTenderCanScrollLeft(false);
      setTenderCanScrollRight(false);
      setTenderCurrentPage(0);
      return;
    }
    
    setTenderCanScrollLeft(absScroll > 1);
    setTenderCanScrollRight(absScroll < maxScroll - 1);
    
    const cardWidth = 280 + 24;
    const scrollAmount = cardsPerPage * cardWidth;
    const currentPageIndex = Math.round(absScroll / scrollAmount);
    const totalPages = Math.ceil(visibleTenders.length / cardsPerPage);
    setTenderCurrentPage(Math.min(Math.max(currentPageIndex, 0), Math.max(0, totalPages - 1)));
  };

  const scrollTenderCarousel = (direction: 'left' | 'right') => {
    if (!tenderCarouselRef.current) return;
    
    const container = tenderCarouselRef.current;
    const cardWidth = 280 + 24;
    const scrollAmount = cardsPerPage * cardWidth;
    const currentScroll = container.scrollLeft;
    
    let newScroll: number;
    if (direction === 'right') {
      newScroll = currentScroll + scrollAmount;
    } else {
      newScroll = Math.max(0, currentScroll - scrollAmount);
    }
    
    container.scrollTo({ left: newScroll, behavior: 'smooth' });
    setTimeout(() => {
      checkTenderScrollPosition();
    }, 300);
  };

  const goToTenderPage = (pageIndex: number) => {
    if (!tenderCarouselRef.current) return;
    
    const container = tenderCarouselRef.current;
    const cardWidth = 280 + 24;
    const scrollAmount = pageIndex * cardsPerPage * cardWidth;
    
    container.scrollTo({ left: scrollAmount, behavior: 'smooth' });
    setTimeout(checkTenderScrollPosition, 100);
  };

  // Direct listing carousel functions
  const checkListingScrollPosition = () => {
    if (!listingCarouselRef.current) return;
    
    const container = listingCarouselRef.current;
    const scrollLeft = container.scrollLeft;
    const scrollWidth = container.scrollWidth;
    const clientWidth = container.clientWidth;
    const maxScroll = Math.max(0, scrollWidth - clientWidth);
    const absScroll = Math.abs(scrollLeft);
    
    const needsScrolling = scrollWidth > clientWidth;
    
    if (!needsScrolling) {
      setListingCanScrollLeft(false);
      setListingCanScrollRight(false);
      setListingCurrentPage(0);
      return;
    }
    
    setListingCanScrollLeft(absScroll > 1);
    setListingCanScrollRight(absScroll < maxScroll - 1);
    
    const cardWidth = 280 + 24;
    const scrollAmount = cardsPerPage * cardWidth;
    const currentPageIndex = Math.round(absScroll / scrollAmount);
    const totalPages = Math.ceil(visibleListings.length / cardsPerPage);
    setListingCurrentPage(Math.min(Math.max(currentPageIndex, 0), Math.max(0, totalPages - 1)));
  };

  const scrollListingCarousel = (direction: 'left' | 'right') => {
    if (!listingCarouselRef.current) return;
    
    const container = listingCarouselRef.current;
    const cardWidth = 280 + 24;
    const scrollAmount = cardsPerPage * cardWidth;
    const currentScroll = container.scrollLeft;
    
    let newScroll: number;
    if (direction === 'right') {
      newScroll = currentScroll + scrollAmount;
    } else {
      newScroll = Math.max(0, currentScroll - scrollAmount);
    }
    
    container.scrollTo({ left: newScroll, behavior: 'smooth' });
    setTimeout(() => {
      checkListingScrollPosition();
    }, 300);
  };

  const goToListingPage = (pageIndex: number) => {
    if (!listingCarouselRef.current) return;
    
    const container = listingCarouselRef.current;
    const cardWidth = 280 + 24;
    const scrollAmount = pageIndex * cardsPerPage * cardWidth;
    
    container.scrollTo({ left: scrollAmount, behavior: 'smooth' });
    setTimeout(checkListingScrollPosition, 100);
  };

  // Initialize tender carousel
  useEffect(() => {
    const container = tenderCarouselRef.current;
    if (!container) return;

    const initCheck = () => {
      container.scrollLeft = 0;
      setTimeout(checkTenderScrollPosition, 200);
    };
    
    requestAnimationFrame(() => {
      initCheck();
    });
    
    container.addEventListener('scroll', checkTenderScrollPosition, { passive: true });
    window.addEventListener('resize', checkTenderScrollPosition);

    return () => {
      container.removeEventListener('scroll', checkTenderScrollPosition);
      window.removeEventListener('resize', checkTenderScrollPosition);
    };
  }, [visibleTenders.length]);

  // Initialize listing carousel
  useEffect(() => {
    const container = listingCarouselRef.current;
    if (!container) return;

    const initCheck = () => {
      container.scrollLeft = 0;
      setTimeout(checkListingScrollPosition, 200);
    };
    
    requestAnimationFrame(() => {
      initCheck();
    });
    
    container.addEventListener('scroll', checkListingScrollPosition, { passive: true });
    window.addEventListener('resize', checkListingScrollPosition);

    return () => {
      container.removeEventListener('scroll', checkListingScrollPosition);
      window.removeEventListener('resize', checkListingScrollPosition);
    };
  }, [visibleListings.length]);

  if (loading) {
    return (
      <div className="px-4 py-8 flex justify-center">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-green-600"></div>
      </div>
    );
  }

  return (
    <div className="py-2 space-y-8">
      {/* Government Pricing Section */}
      <GovernmentPricingSection />

      {/* Auctions Tab */}
      <div>
        <div className="flex items-center justify-between mb-6">
          <h3 className="text-2xl font-bold text-gray-900">المزادات</h3>
          <Link to="/auctions" className="text-sm font-bold text-green-600 hover:text-green-700 transition-colors flex items-center gap-1">
            عرض الكل
            {/* <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
            </svg> */}
          </Link>
        </div>
        {finalAuctions.length > 0 || ((shouldCategoryFilter || hasSearch) && visibleAuctions.length === 0) ? (
          <>
            {(shouldCategoryFilter || hasSearch) && visibleAuctions.length === 0 ? (
              <div className="text-center py-12">
                <p className="text-gray-500 font-medium">
                  {hasSearch
                    ? `لا توجد مزادات مطابقة لعبارة "${searchQuery.trim()}"`
                    : categoryFilter.label
                    ? `لا توجد مزادات مطابقة لقسم ${categoryFilter.label}`
                    : "لا توجد مزادات مطابقة للفلتر الحالي"}
                </p>
              </div>
            ) : (
          <div className="relative">
            {/* Right Arrow (Scroll Right - Next Cards) */}
            <button
              onClick={() => scrollCarousel('right')}
              disabled={!canScrollRight}
              className={`absolute right-0 top-1/2 z-10 w-10 h-10 rounded-full flex items-center justify-center shadow-lg transition-all ${
                canScrollRight 
                  ? 'bg-white text-[#00741b] hover:bg-gray-50 cursor-pointer' 
                  : 'bg-white text-[#cfcdd3] cursor-not-allowed opacity-50'
              }`}
              style={{ transform: 'translateY(-50%)' }}
            >
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M15 19l-7-7 7-7" />
              </svg>
            </button>

            {/* Left Arrow (Scroll Left - Previous Cards) */}
            <button
              onClick={() => scrollCarousel('left')}
              disabled={!canScrollLeft}
              className={`absolute left-0 top-1/2 z-10 w-10 h-10 rounded-full flex items-center justify-center shadow-lg transition-all ${
                canScrollLeft 
                  ? 'bg-white text-[#00741b] hover:bg-gray-50 cursor-pointer' 
                  : 'bg-white text-[#cfcdd3] cursor-not-allowed opacity-50'
              }`}
              style={{ transform: 'translateY(-50%)' }}
            >
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M9 5l7 7-7 7" />
              </svg>
            </button>

            {/* Carousel Container - Only scrollable via arrows */}
            <div 
              ref={carouselRef}
              className="overflow-x-auto overflow-y-hidden scrollbar-hide carousel-scroll pb-4 -mx-4 px-4"
                      style={{
                direction: 'ltr',
                scrollBehavior: 'smooth',
                touchAction: 'none',
                overscrollBehavior: 'none'
              }}
              onWheel={(e) => {
                e.preventDefault();
                e.stopPropagation();
              }}
              onTouchStart={(e) => {
                e.preventDefault();
                e.stopPropagation();
                return false;
              }}
              onTouchMove={(e) => {
                e.preventDefault();
                e.stopPropagation();
                return false;
              }}
              onTouchEnd={(e) => {
                e.preventDefault();
                e.stopPropagation();
                return false;
              }}
            >
              <div className="flex gap-6" style={{ direction: 'rtl', willChange: 'transform' }}>
                {finalAuctions.map((auction, index) => (
                  <div key={auction.auctionId} className="flex-shrink-0 w-[280px]">
                    <AuctionCard auction={auction} index={index} />
                  </div>
                ))}
                {!shouldCategoryFilter && !hasSearch && visibleAuctions.length > 5 && (
                  <div className="flex-shrink-0 w-[280px] flex items-center justify-center">
                    <Link
                      to="/auctions"
                      className="w-full h-full min-h-[400px] bg-emerald-50/50 rounded-2xl border-2 border-dashed border-emerald-200 flex flex-col items-center justify-center p-6 hover:bg-emerald-100/50 transition-colors"
                    >
                      <div className="w-14 h-14 bg-emerald-100 rounded-full flex items-center justify-center mb-3 shadow-sm">
                        <svg className="w-6 h-6 text-emerald-700" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2H6a2 2 0 01-2-2V6zM14 6a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2V6zM4 16a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2H6a2 2 0 01-2-2v-2zM14 16a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2v-2z" />
                        </svg>
                      </div>
                      <p className="text-emerald-800 font-bold text-lg mb-1">عرض الكل</p>
                      <p className="text-emerald-600/80 text-xs text-center">
                        شاهد {visibleAuctions.length - 5} مزادات إضافية
                      </p>
                    </Link>
                  </div>
                )}
              </div>
                        </div>

            {/* Pagination Dots */}
            {totalPages > 1 && (
              <div className="flex justify-center items-center mt-6 gap-2">
                {Array.from({ length: totalPages }).map((_, index) => (
                    <button
                    key={index}
                    onClick={() => goToPage(index)}
                    className={`w-2.5 h-2.5 rounded-full transition-all ${
                      currentPage === index 
                        ? 'bg-[#00741b] w-8' 
                        : 'bg-[#cfcdd3] hover:bg-gray-400'
                    }`}
                    aria-label={`Go to page ${index + 1}`}
                  />
                ))}
                  </div>
            )}
          </div>
            )}
          </>
        ) : (
          <div className="text-center py-12">
            <div className="inline-flex items-center justify-center w-20 h-20 rounded-full bg-gradient-to-br from-green-100 to-emerald-100 mb-4">
              <svg className="w-10 h-10 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
              </svg>
            </div>
            <p className="text-gray-500 font-medium">لا توجد مزادات متاحة</p>
          </div>
        )}
      </div>

      {/* Tenders Tab */}
      <div>
        <div className="flex items-center justify-between mb-6">
          <h3 className="text-2xl font-bold text-gray-900">المناقصات</h3>
          <Link to="/tenders" className="text-sm font-bold text-green-600 hover:text-green-700 transition-colors flex items-center gap-1">
            عرض الكل
            {/* <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
            </svg> */}
          </Link>
        </div>
        {visibleTenders.length > 0 || ((shouldCategoryFilter || hasSearch) && filteredTenders.length === 0) ? (
          <>
            {(shouldCategoryFilter || hasSearch) && filteredTenders.length === 0 ? (
              <div className="text-center py-12">
                <p className="text-gray-500 font-medium">
                  {hasSearch
                    ? `لا توجد مناقصات مطابقة لعبارة "${searchQuery.trim()}"`
                    : categoryFilter.label
                    ? `لا توجد مناقصات مطابقة لقسم ${categoryFilter.label}`
                    : "لا توجد مناقصات مطابقة للفلتر الحالي"}
                </p>
              </div>
            ) : (
          <div className="relative">
            {/* Right Arrow */}
            <button
              onClick={() => scrollTenderCarousel('right')}
              disabled={!tenderCanScrollRight}
              className={`absolute right-0 top-1/2 z-10 w-10 h-10 rounded-full flex items-center justify-center shadow-lg transition-all ${
                tenderCanScrollRight 
                  ? 'bg-white text-[#00741b] hover:bg-gray-50 cursor-pointer' 
                  : 'bg-white text-[#cfcdd3] cursor-not-allowed opacity-50'
              }`}
              style={{ transform: 'translateY(-50%)' }}
            >
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M15 19l-7-7 7-7" />
              </svg>
            </button>

            {/* Left Arrow */}
            <button
              onClick={() => scrollTenderCarousel('left')}
              disabled={!tenderCanScrollLeft}
              className={`absolute left-0 top-1/2 z-10 w-10 h-10 rounded-full flex items-center justify-center shadow-lg transition-all ${
                tenderCanScrollLeft 
                  ? 'bg-white text-[#00741b] hover:bg-gray-50 cursor-pointer' 
                  : 'bg-white text-[#cfcdd3] cursor-not-allowed opacity-50'
              }`}
              style={{ transform: 'translateY(-50%)' }}
            >
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M9 5l7 7-7 7" />
              </svg>
            </button>

            {/* Carousel Container */}
            <div 
              ref={tenderCarouselRef}
              className="overflow-x-auto overflow-y-hidden scrollbar-hide carousel-scroll pb-4 -mx-4 px-4"
              style={{ 
                direction: 'ltr',
                scrollBehavior: 'smooth',
                touchAction: 'none',
                overscrollBehavior: 'none'
              }}
              onWheel={(e) => {
                e.preventDefault();
                e.stopPropagation();
              }}
              onTouchStart={(e) => {
                e.preventDefault();
                e.stopPropagation();
                return false;
              }}
              onTouchMove={(e) => {
                e.preventDefault();
                e.stopPropagation();
                return false;
              }}
              onTouchEnd={(e) => {
                e.preventDefault();
                e.stopPropagation();
                return false;
              }}
            >
              <div className="flex gap-6" style={{ direction: 'rtl', willChange: 'transform' }}>
                {visibleTenders.map((tender, index) => (
                  <div key={tender.tenderId} className="flex-shrink-0 w-[280px]">
                    <TenderCard tender={tender} index={index} />
                  </div>
                ))}
                {!shouldCategoryFilter && !hasSearch && filteredTenders.length > 5 && (
                  <div className="flex-shrink-0 w-[280px] flex items-center justify-center">
                    <Link
                      to="/tenders"
                      className="w-full h-full min-h-[400px] bg-amber-50/50 rounded-2xl border-2 border-dashed border-amber-200 flex flex-col items-center justify-center p-6 hover:bg-amber-100/50 transition-colors"
                    >
                      <div className="w-14 h-14 bg-amber-100 rounded-full flex items-center justify-center mb-3 shadow-sm">
                        <svg className="w-6 h-6 text-amber-700" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2H6a2 2 0 01-2-2V6zM14 6a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2V6zM4 16a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2H6a2 2 0 01-2-2v-2zM14 16a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2v-2z" />
                        </svg>
                      </div>
                      <p className="text-amber-800 font-bold text-lg mb-1">عرض الكل</p>
                      <p className="text-amber-600/80 text-xs text-center">
                        شاهد {filteredTenders.length - 5} مناقصات إضافية
                      </p>
                    </Link>
                  </div>
                )}
              </div>
            </div>

            {/* Pagination Dots */}
            {Math.ceil(visibleTenders.length / cardsPerPage) > 1 && (
              <div className="flex justify-center items-center mt-6 gap-2">
                {Array.from({ length: Math.ceil(visibleTenders.length / cardsPerPage) }).map((_, index) => (
                  <button
                    key={index}
                    onClick={() => goToTenderPage(index)}
                    className={`w-2.5 h-2.5 rounded-full transition-all ${
                      tenderCurrentPage === index 
                        ? 'bg-[#00741b] w-8' 
                        : 'bg-[#cfcdd3] hover:bg-gray-400'
                    }`}
                    aria-label={`Go to page ${index + 1}`}
                  />
                ))}
              </div>
            )}
          </div>
            )}
          </>
        ) : (
          <div className="text-center py-12">
            <div className="inline-flex items-center justify-center w-20 h-20 rounded-full bg-gradient-to-br from-purple-100 to-purple-200 mb-4">
              <svg className="w-10 h-10 text-purple-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
              </svg>
            </div>
            <p className="text-gray-500 font-medium">لا توجد مناقصات متاحة</p>
          </div>
        )}
      </div>

      {/* Live Sell Tab */}
      <div>
        <div className="flex items-center justify-between mb-6">
          <h3 className="text-2xl font-bold text-gray-900">البيع المباشر</h3>
          <Link to="/direct-selling" className="text-sm font-bold text-green-600 hover:text-green-700 transition-colors flex items-center gap-1">
            عرض الكل
            {/* <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
            </svg> */}
          </Link>
        </div>
        {visibleListings.length > 0 || ((shouldCategoryFilter || hasSearch) && filteredListings.length === 0) ? (
          <>
            {(shouldCategoryFilter || hasSearch) && filteredListings.length === 0 ? (
              <div className="text-center py-12">
                <p className="text-gray-500 font-medium">
                  {hasSearch
                    ? `لا توجد عروض بيع مباشر مطابقة لعبارة "${searchQuery.trim()}"`
                    : categoryFilter.label
                    ? `لا توجد عروض بيع مباشر مطابقة لقسم ${categoryFilter.label}`
                    : "لا توجد عروض بيع مباشر مطابقة للفلتر الحالي"}
                </p>
              </div>
            ) : (
          <div className="relative">
            {/* Right Arrow */}
            <button
              onClick={() => scrollListingCarousel('right')}
              disabled={!listingCanScrollRight}
              className={`absolute right-0 top-1/2 z-10 w-10 h-10 rounded-full flex items-center justify-center shadow-lg transition-all ${
                listingCanScrollRight 
                  ? 'bg-white text-[#00741b] hover:bg-gray-50 cursor-pointer' 
                  : 'bg-white text-[#cfcdd3] cursor-not-allowed opacity-50'
              }`}
              style={{ transform: 'translateY(-50%)' }}
            >
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M15 19l-7-7 7-7" />
              </svg>
            </button>

            {/* Left Arrow */}
            <button
              onClick={() => scrollListingCarousel('left')}
              disabled={!listingCanScrollLeft}
              className={`absolute left-0 top-1/2 z-10 w-10 h-10 rounded-full flex items-center justify-center shadow-lg transition-all ${
                listingCanScrollLeft 
                  ? 'bg-white text-[#00741b] hover:bg-gray-50 cursor-pointer' 
                  : 'bg-white text-[#cfcdd3] cursor-not-allowed opacity-50'
              }`}
              style={{ transform: 'translateY(-50%)' }}
            >
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M9 5l7 7-7 7" />
              </svg>
            </button>

            {/* Carousel Container */}
            <div 
              ref={listingCarouselRef}
              className="overflow-x-auto overflow-y-hidden scrollbar-hide carousel-scroll pb-4 -mx-4 px-4"
              style={{ 
                direction: 'ltr',
                scrollBehavior: 'smooth',
                touchAction: 'none',
                overscrollBehavior: 'none'
              }}
              onWheel={(e) => {
                e.preventDefault();
                e.stopPropagation();
              }}
              onTouchStart={(e) => {
                e.preventDefault();
                e.stopPropagation();
                return false;
              }}
              onTouchMove={(e) => {
                e.preventDefault();
                e.stopPropagation();
                return false;
              }}
              onTouchEnd={(e) => {
                e.preventDefault();
                e.stopPropagation();
                return false;
              }}
            >
              <div className="flex gap-6" style={{ direction: 'rtl', willChange: 'transform' }}>
                {visibleListings.map((listing, index) => (
                  <div key={listing.listingId} className="flex-shrink-0 w-[280px]">
                    <DirectListingCard listing={listing} index={index} />
                  </div>
                ))}
                {!shouldCategoryFilter && !hasSearch && filteredListings.length > 5 && (
                  <div className="flex-shrink-0 w-[280px] flex items-center justify-center">
                    <Link
                      to="/direct-selling"
                      className="w-full h-full min-h-[400px] bg-emerald-50/50 rounded-2xl border-2 border-dashed border-emerald-200 flex flex-col items-center justify-center p-6 hover:bg-emerald-100/50 transition-colors"
                    >
                      <div className="w-14 h-14 bg-emerald-100 rounded-full flex items-center justify-center mb-3 shadow-sm">
                        <svg className="w-6 h-6 text-emerald-700" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2H6a2 2 0 01-2-2V6zM14 6a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2V6zM4 16a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2H6a2 2 0 01-2-2v-2zM14 16a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2v-2z" />
                        </svg>
                      </div>
                      <p className="text-emerald-800 font-bold text-lg mb-1">عرض الكل</p>
                      <p className="text-emerald-600/80 text-xs text-center">
                        شاهد {filteredListings.length - 5} عروض إضافية
                      </p>
                    </Link>
                  </div>
                )}
              </div>
            </div>

            {/* Pagination Dots */}
            {Math.ceil(visibleListings.length / cardsPerPage) > 1 && (
              <div className="flex justify-center items-center mt-6 gap-2">
                {Array.from({ length: Math.ceil(visibleListings.length / cardsPerPage) }).map((_, index) => (
                  <button
                    key={index}
                    onClick={() => goToListingPage(index)}
                    className={`w-2.5 h-2.5 rounded-full transition-all ${
                      listingCurrentPage === index 
                        ? 'bg-[#00741b] w-8' 
                        : 'bg-[#cfcdd3] hover:bg-gray-400'
                    }`}
                    aria-label={`Go to page ${index + 1}`}
                  />
                ))}
              </div>
            )}
          </div>
            )}
          </>
        ) : (
          <div className="text-center py-12">
            <div className="inline-flex items-center justify-center w-20 h-20 rounded-full bg-gradient-to-br from-blue-100 to-blue-200 mb-4">
              <svg className="w-10 h-10 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M16 11V7a4 4 0 00-8 0v4M5 9h14l1 12H4L5 9z" />
              </svg>
            </div>
            <p className="text-gray-500 font-medium">لا توجد عروض بيع مباشر متاحة</p>
          </div>
        )}
      </div>
    </div>
  );
}

