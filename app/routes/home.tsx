import type { Route } from "./+types/home";
import { useState, useCallback } from "react";
import { PageLayout } from "../components/PageLayout";
import { BannerCarousel, type Banner } from "../components/home/BannerCarousel";
import { SearchBar } from "../components/home/SearchBar";
import { CategoryButtons } from "../components/home/CategoryButtons";
import { HomeTabs } from "../components/home/HomeTabs";
import { ServicesCardContainer } from "../components/home/ServicesCardContainer";
import { PromoCard } from "../components/home/PromoCard";
import { NotificationPermissionPrompt } from "../components/NotificationPermissionPrompt";
import { useAutoRegisterDevice } from "../hooks/useAutoRegisterDevice";

export function meta({ }: Route.MetaArgs) {
  return [
    { title: "Rizaq - Agricultural Marketplace" },
    {
      name: "description",
      content: "Connect farmers, traders, and transporters in one platform",
    },
  ];
}

const dummyBanners: Banner[] = [
  {
    id: "1",
    image:
      "https://images.pexels.com/photos/1300972/pexels-photo-1300972.jpeg?auto=compress&cs=tinysrgb&w=800",
    title: "أسعار خيال",
    subtitle: "اشتري او بيع الآن",
    buttonLabel: "سجل الآن",
  },
  {
    id: "2",
    image:
      "https://images.pexels.com/photos/1487511/pexels-photo-1487511.jpeg?auto=compress&cs=tinysrgb&w=800",
    title: "مزادات يومية",
    subtitle: "اشتري او بيع الآن",
    buttonLabel: "شارك الآن",
  },
  {
    id: "3",
    image:
      "https://images.pexels.com/photos/2733918/pexels-photo-2733918.jpeg?auto=compress&cs=tinysrgb&w=800",
    title: "منتجات طازجة",
    subtitle: "اشتري او بيع الآن",
    buttonLabel: "اطلب الآن",
  },
];

export default function Home() {
  const [refreshKey, setRefreshKey] = useState(0);
  const [searchQuery, setSearchQuery] = useState("");
  const [categoryFilter, setCategoryFilter] = useState<{
    categoryId: number | null;
    keywords: string[];
    isActive: boolean;
  }>({
    categoryId: null,
    keywords: [],
    isActive: false,
  });

  // Auto-register device when permission is granted
  useAutoRegisterDevice();

  const handleSearch = useCallback((text: string) => {
    setSearchQuery(text);
  }, []);

  const handleCategoryChange = useCallback((categoryId: number | null, keywords: string[]) => {
    setCategoryFilter({
      categoryId,
      keywords,
      isActive: !!categoryId,
    });
    setRefreshKey((prev) => prev + 1);
  }, []);

  const handleBannerPress = (bannerId: string) => {
    console.log("Banner pressed:", bannerId);
    // TODO: Navigate to banner details or action
  };

  return (
    <>
      {/* Notification Permission Prompt */}
      <NotificationPermissionPrompt trigger="home" />

      <PageLayout>
        <div className="space-y-6">

            {/* Categories - Mobile and Tablet */}
            <div className="lg:hidden overflow-x-auto">
              <CategoryButtons onCategoryChange={handleCategoryChange} />
            </div>

            {/* Banner Carousel */}
            <div className="rounded-2xl overflow-hidden shadow-sm">
              <BannerCarousel data={dummyBanners} onBannerPress={handleBannerPress} />
            </div>

            {/* Categories - Desktop */}
            <div className="hidden lg:block overflow-x-auto">
              <CategoryButtons onCategoryChange={handleCategoryChange} />
            </div>

            {/* Quick Stats Cards */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              <div className="group bg-white rounded-2xl p-5 shadow-[0_2px_8px_rgba(0,0,0,0.04)] hover:shadow-[0_8px_24px_rgba(0,0,0,0.08)] border border-gray-100 transition-all duration-300 relative overflow-hidden">
                <div className="absolute top-0 right-0 w-24 h-24 bg-gradient-to-br from-green-50 to-transparent rounded-bl-full -mr-6 -mt-6 opacity-60 group-hover:scale-110 transition-transform duration-500"></div>
                <div className="relative flex items-center gap-3">
                  <div className="w-12 h-12 rounded-xl bg-green-50 flex items-center justify-center group-hover:scale-110 transition-transform duration-300 shadow-sm">
                    <svg className="w-6 h-6 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
                    </svg>
                  </div>
                  <div>
                    <p className="text-2xl font-bold text-gray-900 group-hover:text-green-700 transition-colors">150+</p>
                    <p className="text-xs font-medium text-gray-500">مزاد نشط</p>
                  </div>
                </div>
              </div>

              <div className="group bg-white rounded-2xl p-5 shadow-[0_2px_8px_rgba(0,0,0,0.04)] hover:shadow-[0_8px_24px_rgba(0,0,0,0.08)] border border-gray-100 transition-all duration-300 relative overflow-hidden">
                <div className="absolute top-0 right-0 w-24 h-24 bg-gradient-to-br from-purple-50 to-transparent rounded-bl-full -mr-6 -mt-6 opacity-60 group-hover:scale-110 transition-transform duration-500"></div>
                <div className="relative flex items-center gap-3">
                  <div className="w-12 h-12 rounded-xl bg-purple-50 flex items-center justify-center group-hover:scale-110 transition-transform duration-300 shadow-sm">
                    <svg className="w-6 h-6 text-purple-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                    </svg>
                  </div>
                  <div>
                    <p className="text-2xl font-bold text-gray-900 group-hover:text-purple-700 transition-colors">85+</p>
                    <p className="text-xs font-medium text-gray-500">مناقصة متاحة</p>
                  </div>
                </div>
              </div>

              <div className="group bg-white rounded-2xl p-5 shadow-[0_2px_8px_rgba(0,0,0,0.04)] hover:shadow-[0_8px_24px_rgba(0,0,0,0.08)] border border-gray-100 transition-all duration-300 relative overflow-hidden">
                <div className="absolute top-0 right-0 w-24 h-24 bg-gradient-to-br from-blue-50 to-transparent rounded-bl-full -mr-6 -mt-6 opacity-60 group-hover:scale-110 transition-transform duration-500"></div>
                <div className="relative flex items-center gap-3">
                  <div className="w-12 h-12 rounded-xl bg-blue-50 flex items-center justify-center group-hover:scale-110 transition-transform duration-300 shadow-sm">
                    <svg className="w-6 h-6 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 11V7a4 4 0 00-8 0v4M5 9h14l1 12H4L5 9z" />
                    </svg>
                  </div>
                  <div>
                    <p className="text-2xl font-bold text-gray-900 group-hover:text-blue-700 transition-colors">320+</p>
                    <p className="text-xs font-medium text-gray-500">منتج للبيع</p>
                  </div>
                </div>
              </div>

              <div className="group bg-white rounded-2xl p-5 shadow-[0_2px_8px_rgba(0,0,0,0.04)] hover:shadow-[0_8px_24px_rgba(0,0,0,0.08)] border border-gray-100 transition-all duration-300 relative overflow-hidden">
                <div className="absolute top-0 right-0 w-24 h-24 bg-gradient-to-br from-orange-50 to-transparent rounded-bl-full -mr-6 -mt-6 opacity-60 group-hover:scale-110 transition-transform duration-500"></div>
                <div className="relative flex items-center gap-3">
                  <div className="w-12 h-12 rounded-xl bg-orange-50 flex items-center justify-center group-hover:scale-110 transition-transform duration-300 shadow-sm">
                    <svg className="w-6 h-6 text-orange-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z" />
                    </svg>
                  </div>
                  <div>
                    <p className="text-2xl font-bold text-gray-900 group-hover:text-orange-700 transition-colors">5.2K+</p>
                    <p className="text-xs font-medium text-gray-500">مستخدم</p>
                  </div>
                </div>
              </div>
            </div>

            {/* Main Content Sections */}
            <HomeTabs
              refreshKey={refreshKey}
              categoryFilter={categoryFilter}
              searchQuery={searchQuery}
            />

            {/* Services Section */}
            <div className="pt-4">
              <ServicesCardContainer />
            </div>

          {/* Promo Card */}
          <PromoCard />
        </div>
      </PageLayout>
    </>
  );
}
