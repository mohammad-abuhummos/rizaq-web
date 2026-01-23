import { useAuthGate } from "@/hooks/useAuthGate";
import { getOpenAuctions } from "@/services/auction";
import type { OpenAuction } from "@/types/auction";
import { Ionicons } from "@expo/vector-icons";
import { router } from "expo-router";
import React, { useEffect, useMemo, useRef, useState } from "react";
import {
  Animated,
  Dimensions,
  Easing,
  Image,
  Pressable,
  ScrollView,
  Text,
  View
} from "react-native";
import type { CategoryFilterState } from "../types";

const AUCTION_IMAGES = [
  "https://images.pexels.com/photos/1300975/pexels-photo-1300975.jpeg?auto=compress&cs=tinysrgb&w=400",
  "https://images.pexels.com/photos/1656663/pexels-photo-1656663.jpeg?auto=compress&cs=tinysrgb&w=400",
  "https://images.pexels.com/photos/1268101/pexels-photo-1268101.jpeg?auto=compress&cs=tinysrgb&w=400",
];

const getRandomImage = (index: number) =>
  AUCTION_IMAGES[index % AUCTION_IMAGES.length];

const SCREEN_WIDTH = Dimensions.get("window").width;
const CARD_WIDTH = SCREEN_WIDTH * 0.75; // 1.25 cards view: ~75% width per card so ~25% of next card is visible + spacing
const CARD_SPACING = 12; // Reduce spacing slightly for tighter view

interface CountdownTimerProps {
  endTime: string;
  statusAuction: string;
  startTime: string;
}

const CountdownTimer: React.FC<CountdownTimerProps> = ({
  endTime,
  statusAuction,
  startTime,
}) => {
  const [timeLeft, setTimeLeft] = useState({
    days: 0,
    hours: 0,
    minutes: 0,
    seconds: 0,
  });
  const [localStatus, setLocalStatus] = useState(statusAuction);

  useEffect(() => {
    const calculateTimeLeft = () => {
      const now = new Date().getTime();
      const start = new Date(startTime).getTime();
      const end = new Date(endTime).getTime();

      if (now < start) {
        setLocalStatus("pending");
        const diff = start - now;
        setTimeLeft({
          days: Math.floor(diff / (1000 * 60 * 60 * 24)),
          hours: Math.floor((diff / (1000 * 60 * 60)) % 24),
          minutes: Math.floor((diff / 1000 / 60) % 60),
          seconds: Math.floor((diff / 1000) % 60),
        });
      } else if (now >= start && now < end) {
        setLocalStatus("started");
        const difference = end - now;
        setTimeLeft({
          days: Math.floor(difference / (1000 * 60 * 60 * 24)),
          hours: Math.floor((difference / (1000 * 60 * 60)) % 24),
          minutes: Math.floor((difference / 1000 / 60) % 60),
          seconds: Math.floor((difference / 1000) % 60),
        });
      } else {
        setLocalStatus("closed");
        setTimeLeft({ days: 0, hours: 0, minutes: 0, seconds: 0 });
      }
    };

    calculateTimeLeft();
    const timer = setInterval(calculateTimeLeft, 1000);
    return () => clearInterval(timer);
  }, [startTime, endTime]);

  if (localStatus === "closed") {
    return (
      <View className="justify-center items-center py-2 w-full bg-gray-200">
        <Text className="text-sm text-gray-600 font-cairo-bold">المزاد منتهي</Text>
      </View>
    );
  }

  return (
    <View className="w-full bg-[#D32F2F] flex-row items-center justify-center gap-5 px-4 py-2 rounded-lg">
      <View className="items-center">
        <Text className="text-xl text-white font-cairo-bold">{String(timeLeft.seconds).padStart(2, "0")}</Text>
        <Text className="text-white text-[10px] font-cairo">ثانية</Text>
      </View>
      <Text className="pb-3 text-xl text-white font-cairo-bold">:</Text>
      <View className="items-center">
        <Text className="text-xl text-white font-cairo-bold">{String(timeLeft.minutes).padStart(2, "0")}</Text>
        <Text className="text-white text-[10px] font-cairo">دقيقة</Text>
      </View>
      <Text className="pb-3 text-xl text-white font-cairo-bold">:</Text>
      <View className="items-center">
        <Text className="text-xl text-white font-cairo-bold">{String(timeLeft.hours).padStart(2, "0")}</Text>
        <Text className="text-white text-[10px] font-cairo">ساعة</Text>
      </View>
      <Text className="pb-3 text-xl text-white font-cairo-bold">:</Text>
      <View className="items-center">
        <Text className="text-xl text-white font-cairo-bold">{String(timeLeft.days).padStart(2, "0")}</Text>
        <Text className="text-white text-[10px] font-cairo">يوم</Text>
      </View>
    </View>
  );
};

interface AuctionCardProps {
  auction: OpenAuction;
  fallbackImageUrl: string;
}

const AuctionCard: React.FC<AuctionCardProps> = ({ auction, fallbackImageUrl }) => {
  const { withAuth } = useAuthGate();
  // Cast auction to any to access optional/extra fields that might come from API but are not in strict type
  const auctionData = auction as any;
  const productMainImage = auctionData.productMainImage;
  const quantity = auction.quantity || 0;
  const unit = auction.unit || 'كغ';
  const bidCount = auction.bidCount ?? auctionData.totalBids ?? 0;
  const highestBid = auction.currentPrice ? auction.currentPrice : 0;

  const [toast, setToast] = useState<string | null>(null);
  const slideAnim = useState(new Animated.Value(100))[0];
  const opacityAnim = useState(new Animated.Value(0))[0];

  // Resolve Image URL
  const [imageSource, setImageSource] = useState<any>(null);

  useEffect(() => {
    if (productMainImage) {
      setImageSource({ uri: productMainImage });
    } else if (auction.images && auction.images.length > 0) {
      setImageSource({ uri: auction.images[0] });
    } else if (auction.imageUrls && auction.imageUrls.length > 0) {
      setImageSource({ uri: auction.imageUrls[0] });
    } else if (fallbackImageUrl) {
      setImageSource({ uri: fallbackImageUrl });
    } else {
      setImageSource(require("@/assets/app/placeholder.png"));
    }
  }, [auction, productMainImage, fallbackImageUrl]);

  const handleImageError = () => {
    setImageSource(require("@/assets/app/placeholder.png"));
  };

  useEffect(() => {
    if (toast) {
      Animated.parallel([
        Animated.timing(slideAnim, {
          toValue: 0,
          duration: 300,
          easing: Easing.out(Easing.ease),
          useNativeDriver: true,
        }),
        Animated.timing(opacityAnim, {
          toValue: 1,
          duration: 300,
          useNativeDriver: true,
        }),
      ]).start();

      const timeout = setTimeout(() => setToast(null), 2500);
      return () => clearTimeout(timeout);
    }
  }, [toast, slideAnim, opacityAnim]);

  const handleViewDetails = withAuth(() => {
    router.push(`/auctions/${auction.auctionId}` as any);
  });

  const formatDate = (dateString: string) => {
    try {
      return new Date(dateString).toISOString().split('T')[0].replace(/-/g, '/');
    } catch {
      return dateString;
    }
  };

  return (
    <Pressable
      onPress={handleViewDetails}
      className="overflow-hidden mr-4 bg-white rounded-2xl border border-gray-200 shadow-sm"
      style={{ width: CARD_WIDTH }}
    >
      {/* Image Section */}
      <View className="relative h-52">
        <Image
          source={imageSource}
          className="w-full h-full"
          resizeMode="cover"
          onError={handleImageError}
        />

        {/* Top Right Location Badge */}
        <View className="absolute top-3 right-3 flex-row gap-1 items-center px-3 py-1 bg-white rounded-full shadow-sm">
          <Text className="text-xs text-green-700 font-cairo-bold">
            محافظة دمشق
          </Text>
          <Ionicons name="location-outline" size={14} color="#15803d" />
        </View>

        {/* Top Left Add Button */}
        <Pressable className="absolute top-3 left-3 justify-center items-center w-8 h-8 bg-green-700 rounded-lg shadow-sm active:bg-green-800">
          <Ionicons name="add" size={24} color="white" />
        </Pressable>
      </View>

      {/* Info Section */}
      <View className="px-4 pt-4 pb-2">
        {/* Title */}
        <Text className="text-base text-gray-900 font-cairo-bold text-right mb-3" numberOfLines={1}>
          {auction.auctionTitle}
        </Text>

        {/* Quantity */}
        <View className="flex-row justify-between items-center mb-2" style={{ direction: 'rtl' }}>
          <View className="flex-row items-center">
            <Ionicons name="business-outline" size={16} color="#059669" />
            <Text className="mr-1 text-sm text-gray-400 font-cairo">الكمية:</Text>
          </View>
          <Text className="text-sm text-gray-800 font-cairo-bold">
            {quantity} {unit}
          </Text>
        </View>

        {/* Starting Price */}
        <View className="flex-row justify-between items-center mb-2" style={{ direction: 'rtl' }}>
          <View className="flex-row items-center">
            <Ionicons name="pricetag-outline" size={16} color="#059669" />
            <Text className="mr-1 text-sm text-gray-400 font-cairo">السعر الأساسي:</Text>
          </View>
          <Text className="text-sm text-gray-800 font-cairo-bold">
            {auction.startingPrice.toLocaleString()} ل.س
          </Text>
        </View>

        {/* Highest Bid */}
        <View className="flex-row justify-between items-center mb-2" style={{ direction: 'rtl' }}>
          <View className="flex-row items-center">
            <Ionicons name="hammer-outline" size={16} color="#059669" />
            <Text className="mr-1 text-sm text-gray-400 font-cairo">أعلى عرض:</Text>
          </View>
          <Text className="text-sm text-gray-800 font-cairo-bold">
            {highestBid.toLocaleString()} ل.س
          </Text>
        </View>

        {/* Bid Count */}
        <View className="flex-row justify-between items-center mb-2" style={{ direction: 'rtl' }}>
          <View className="flex-row items-center">
            <Ionicons name="people-outline" size={16} color="#059669" />
            <Text className="mr-1 text-sm text-gray-400 font-cairo">عدد العروض:</Text>
          </View>
          <Text className="text-sm text-gray-800 font-cairo-bold">
            {bidCount} عرض
          </Text>
        </View>
      </View>

      {/* End Date Section */}
      <View className="flex-row justify-end items-center px-4 pt-2 pb-2 border-t border-gray-100">
        <Text className="mr-2 text-sm text-gray-800 font-cairo-bold">
          {formatDate(auction.endTime)}
        </Text>
        <Text className="mr-1 text-sm text-gray-400 font-cairo">تاريخ انتهاء المزاد:</Text>
        <Ionicons name="calendar-outline" size={16} color="#059669" />
      </View>

      {/* Countdown Timer Bar */}
      <View className="px-4">
        <CountdownTimer
          endTime={auction.endTime}
          statusAuction={auction.status}
          startTime={auction.startTime}
        />
      </View>

      {/* Details Button */}
      <View className="p-3">
        <Pressable
          onPress={handleViewDetails}
          className="bg-[#008751] w-full py-2 rounded-lg items-center justify-center active:bg-[#006d41]"
        >
          <Text className="text-base text-white font-cairo-bold">مزيد من التفاصيل</Text>
        </Pressable>
      </View>

      {toast && (
        <Animated.View
          style={{
            position: "absolute",
            left: 16,
            right: 16,
            bottom: 80,
            backgroundColor: "#fef2f2",
            borderRadius: 12,
            borderWidth: 1,
            borderColor: "#fecaca",
            paddingVertical: 12,
            paddingHorizontal: 16,
            flexDirection: "row",
            alignItems: "center",
            shadowColor: "#000",
            shadowOffset: { width: 0, height: 4 },
            shadowOpacity: 0.2,
            shadowRadius: 6,
            elevation: 6,
            opacity: opacityAnim,
            transform: [{ translateY: slideAnim }],
          }}
        >
          <Text style={{ flex: 1, color: "#b91c1c", textAlign: "right" }}>
            {toast}
          </Text>
          <Pressable onPress={() => setToast(null)} style={{ padding: 8 }}>
            <Ionicons name="close" size={20} color="#b91c1c" />
          </Pressable>
        </Animated.View>
      )}
    </Pressable>
  );
};

const SkeletonAuctionCard = () => {
  const opacity = useRef(new Animated.Value(0.3)).current;

  useEffect(() => {
    Animated.loop(
      Animated.sequence([
        Animated.timing(opacity, {
          toValue: 0.7,
          duration: 1000,
          useNativeDriver: true,
        }),
        Animated.timing(opacity, {
          toValue: 0.3,
          duration: 1000,
          useNativeDriver: true,
        }),
      ])
    ).start();
  }, [opacity]);

  return (
    <View
      className="overflow-hidden mr-4 bg-white rounded-2xl border border-gray-200 shadow-sm"
      style={{ width: CARD_WIDTH }}
    >
      {/* Image Skeleton */}
      <Animated.View className="h-52 bg-gray-200" style={{ opacity }} />

      {/* Info Section Skeleton */}
      <View className="px-4 pt-4 pb-2">
        {[1, 2, 3, 4].map((i) => (
          <View key={i} className="flex-row justify-between items-center mb-2" style={{ direction: "rtl" }}>
            <View className="flex-row items-center gap-2">
              <Animated.View className="w-4 h-4 rounded-full bg-gray-200" style={{ opacity }} />
              <Animated.View className="w-16 h-4 bg-gray-200 rounded" style={{ opacity }} />
            </View>
            <Animated.View className="w-20 h-4 bg-gray-200 rounded" style={{ opacity }} />
          </View>
        ))}
      </View>

      {/* End Date Skeleton */}
      <View className="flex-row justify-end items-center px-4 pt-2 pb-2 border-t border-gray-100 gap-2">
        <Animated.View className="w-24 h-4 bg-gray-200 rounded" style={{ opacity }} />
        <Animated.View className="w-4 h-4 rounded-full bg-gray-200" style={{ opacity }} />
      </View>

      {/* Timer Skeleton */}
      <View className="px-4 mt-1">
        <Animated.View className="w-full h-12 bg-gray-200 rounded-lg" style={{ opacity }} />
      </View>

      {/* Button Skeleton */}
      <View className="p-3">
        <Animated.View className="w-full h-11 bg-gray-200 rounded-lg" style={{ opacity }} />
      </View>
    </View>
  );
};

const normalizeText = (value?: string | null) =>
  typeof value === "string" ? value.trim().toLowerCase() : "";

interface AuctionsTabProps {
  refreshKey: number;
  categoryFilter: CategoryFilterState;
  searchQuery: string;
}

export const AuctionsTab: React.FC<AuctionsTabProps> = ({
  refreshKey,
  categoryFilter,
  searchQuery,
}) => {
  const { withAuth } = useAuthGate();
  const [auctions, setAuctions] = useState<OpenAuction[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const normalizedKeywords = useMemo(() => {
    if (!categoryFilter?.isActive) {
      return [];
    }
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

  const visibleAuctions = useMemo(() => {
    if (!shouldCategoryFilter && !hasSearch) return auctions;
    return auctions.filter((auction) => {
      const fields = [
        auction.auctionTitle,
        auction.auctionDescription,
        auction.cropName,
        // Search other fields if available in future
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
    auctions,
    normalizedKeywords,
    shouldCategoryFilter,
    hasSearch,
    normalizedSearchTerm,
  ]);

  const finalAuctions = useMemo(() => {
    if (!shouldCategoryFilter && !hasSearch) {
      return visibleAuctions.slice(0, 5);
    }
    return visibleAuctions;
  }, [visibleAuctions, shouldCategoryFilter, hasSearch]);

  useEffect(() => {
    const fetchAuctions = async () => {
      try {
        setLoading(true);
        setError(null);
        const response = await getOpenAuctions();
        // Handle new API response structure: { success: true, data: { items: [...] } }
        const data = response?.data;
        const items = data?.items ?? (Array.isArray(data) ? data : []);
        setAuctions(Array.isArray(items) ? items : []);
      } catch (err: any) {
        console.error("Error fetching auctions:", err);
        const errorMessage = err?.message || err?.response?.message || "فشل في تحميل المزادات";
        setError(errorMessage);
        setAuctions([]);
      } finally {
        setLoading(false);
      }
    };

    fetchAuctions();
  }, [refreshKey]);

  if (loading) {
    return (
      <View className="mb-6">
        <View className="flex-row justify-between items-center px-4 mb-4">
          <View className="flex-row gap-2 items-center">
            <View className="bg-emerald-100 p-1.5 rounded-lg">
              <Ionicons name="hammer" size={18} color="#047857" />
            </View>
            <Text className="text-xl text-gray-900 font-cairo-bold">
              المزادات النشطة
            </Text>
          </View>
          <View className="flex-row gap-1.5 items-center bg-gray-100 px-3 py-1.5 rounded-full">
            <Text className="text-xs text-gray-400 font-cairo-bold">عرض الكل</Text>
            <Ionicons name="arrow-back" size={12} color="#9ca3af" />
          </View>
        </View>

        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={{ paddingHorizontal: 16, paddingBottom: 10 }}
        >
          {[1, 2, 3].map((item) => (
            <SkeletonAuctionCard key={item} />
          ))}
        </ScrollView>
      </View>
    );
  }

  if (error) {
    return (
      <View className="py-6">
        <Text className="text-center text-red-500 font-cairo">{error}</Text>
      </View>
    );
  }

  if (auctions.length === 0) {
    return (
      <View className="justify-center items-center py-8 mx-4 bg-gray-50 rounded-xl border-2 border-gray-200 border-dashed">
        <Ionicons name="alert-circle-outline" size={48} color="#9ca3af" />
        <Text className="mt-2 text-center text-gray-500 font-cairo">
          لا توجد مزادات مفتوحة حالياً
        </Text>
      </View>
    );
  }

  if ((shouldCategoryFilter || hasSearch) && visibleAuctions.length === 0) {
    let message = "لا توجد مزادات مطابقة للفلتر الحالي";
    if (hasSearch) {
      const trimmed = searchQuery.trim();
      message = trimmed.length
        ? `لا توجد مزادات مطابقة لعبارة "${trimmed}"`
        : "لا توجد مزادات مطابقة لعبارة البحث";
    } else if (categoryFilter.label) {
      message = `لا توجد مزادات مطابقة لقسم ${categoryFilter.label}`;
    }
    return (
      <View className="px-4 py-6">
        <Text className="text-center text-gray-500 font-cairo">{message}</Text>
      </View>
    );
  }

  return (
    <View className="mb-6">
      <View className="flex-row justify-between items-center px-4 mb-4">
        <View className="flex-row gap-2 items-center">
          <View className="bg-emerald-100 p-1.5 rounded-lg">
            <Ionicons name="hammer" size={18} color="#047857" />
          </View>
          <Text className="text-xl text-gray-900 font-cairo-bold">
            المزادات النشطة
          </Text>
        </View>
        <Pressable
          onPress={withAuth(() => { router.push("/auctions" as any) })}
          className="flex-row gap-1.5 items-center bg-emerald-50 px-3 py-1.5 rounded-full active:bg-emerald-100"
        >
          <Text className="text-xs text-emerald-700 font-cairo-bold">عرض الكل</Text>
          <Ionicons name="arrow-back" size={12} color="#047857" />
        </Pressable>
      </View>

      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={{ paddingHorizontal: 16, paddingBottom: 10 }}
        decelerationRate="fast" // Keep fast for snappy feeling, or change to 'normal' for looser scroll
        snapToInterval={CARD_WIDTH + CARD_SPACING} // Ensures we snap to card boundaries
        snapToAlignment="start" // Aligns cards to start
        pagingEnabled={false} // Must be false for snapToInterval to work with custom widths
      >
        {finalAuctions.map((auction, index) => (
          <AuctionCard
            key={auction.auctionId}
            auction={auction}
            fallbackImageUrl={getRandomImage(index)}
          />
        ))}

        {!shouldCategoryFilter && !hasSearch && visibleAuctions.length > 5 && (
          <Pressable
            onPress={withAuth(() => { router.push("/auctions" as any) })}
            style={{ width: CARD_WIDTH * 0.6 }}
            className="mr-4 bg-emerald-50/50 rounded-2xl border-2 border-dashed border-emerald-200 justify-center items-center active:bg-emerald-100/50"
          >
            <View className="items-center p-6">
              <View className="w-14 h-14 bg-emerald-100 rounded-full items-center justify-center mb-3 shadow-sm">
                <Ionicons name="grid-outline" size={24} color="#059669" />
              </View>
              <Text className="text-emerald-800 font-cairo-bold text-lg mb-1">عرض الكل</Text>
              <Text className="text-emerald-600/80 font-cairo text-xs text-center">
                شاهد {visibleAuctions.length - 5} مزادات إضافية
              </Text>
            </View>
          </Pressable>
        )}
      </ScrollView>
    </View>
  );
};

export default AuctionsTab;
