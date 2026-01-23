import { useAuthGate } from "@/hooks/useAuthGate";
import { listOpenTenders } from "@/services/tender";
import type { Tender } from "@/types/tender";
import { Ionicons } from "@expo/vector-icons";
import { router } from "expo-router";
import React, { useEffect, useMemo, useRef, useState } from "react";
import {
  Animated,
  Dimensions,
  FlatList,
  Image,
  Pressable,
  Text,
  View,
} from "react-native";
import type { CategoryFilterState } from "../types";

const MAX_ITEMS_TO_SHOW = 100;
const CARD_WIDTH = Dimensions.get('window').width * 0.75;


const formatNumber = (value: number | null | undefined) => {
  if (value === null || value === undefined) {
    return "-";
  }

  const numericValue = Number(value);
  if (Number.isNaN(numericValue)) {
    return "-";
  }

  try {
    return numericValue.toLocaleString();
  } catch {
    return String(numericValue);
  }
};

const formatDate = (value: string | null | undefined) => {
  if (!value) {
    return "لا يوجد معلومات";
  }

  try {
    const date = new Date(value);
    if (Number.isNaN(date.getTime())) {
      return "لا يوجد معلومات";
    }
    return date.toLocaleDateString("ar-EG", {
      year: "numeric",
      month: "short",
      day: "numeric",
    });
  } catch {
    return "لا يوجد معلومات";
  }
};

export async function fetchOpenTenders(): Promise<Tender[]> {
  const response = await listOpenTenders();
  const data = response?.data;
  if (Array.isArray(data)) {
    return data;
  }
  return [];
}

const TenderCard: React.FC<{
  tender: Tender;
  onPress: () => void;
  imageUrl: string | null | undefined;
}> = ({ tender, onPress, imageUrl }) => {
  const title = tender.title || tender.cropName || "مناقصة زراعية";
  const unitLabel = tender.unit ? `${tender.unit}` : "";

  const [imageSource, setImageSource] = useState<any>(null);

  useEffect(() => {
    if (imageUrl && typeof imageUrl === 'string' && imageUrl.trim().length > 0) {
      // Check if it's a valid URL format
      try {
        new URL(imageUrl);
        setImageSource({ uri: imageUrl });
      } catch {
        // Not a valid URL, use placeholder
        setImageSource(require("@/assets/app/placeholder.png"));
      }
    } else {
      setImageSource(require("@/assets/app/placeholder.png"));
    }
  }, [imageUrl]);

  const handleImageError = () => {
    setImageSource(require("@/assets/app/placeholder.png"));
  };

  return (
    <View className="overflow-hidden mb-4 bg-white rounded-3xl border border-gray-100 shadow-sm" style={{ width: CARD_WIDTH, minHeight: 420 }}>
      <View className="relative">
        <Image
          source={imageSource}
          className="w-full h-44"
          resizeMode="cover"
          onError={handleImageError}
        />
        <View className="absolute top-3 right-3 px-3 py-1.5 bg-emerald-600/90 rounded-full">
          <Text className="text-xs text-white font-cairo-semibold">
            مناقصة مفتوحة
          </Text>
        </View>
        {tender.status ? (
          <View className="absolute top-3 left-3 px-3 py-1.5 bg-black/40 rounded-full">
            <Text className="text-xs text-white font-cairo-semibold">
              {tender.status}
            </Text>
          </View>
        ) : null}
      </View>

      <View className="p-4 flex-1 flex-col justify-between" style={{ minHeight: 300 }}>
        <View className="gap-4">
          <View className="gap-1" style={{ minHeight: 44 }}>
            <Text
              className="text-lg text-gray-900 font-cairo-bold"
              numberOfLines={1}
            >
              {title}
            </Text>
            <View style={{ minHeight: 20 }}>
              {tender.cropName ? (
                <Text
                  className="text-sm text-gray-500 font-cairo"
                  numberOfLines={1}
                >
                  المحصول: {tender.cropName}
                </Text>
              ) : null}
            </View>
          </View>

          <View className="flex-row gap-3">
            <View className="flex-1 px-3 py-2 bg-amber-50 rounded-2xl border border-amber-100">
              <View className="flex-row items-center gap-2 mb-1">
                <Ionicons name="cube-outline" size={18} color="#B45309" />
                <Text className="text-xs text-amber-700 font-cairo-semibold">
                  الكمية المطلوبة
                </Text>
              </View>
              <Text className="text-base text-amber-900 font-cairo-bold">
                {formatNumber(tender.quantity)} {unitLabel}
              </Text>
            </View>

            <View className="flex-1 px-3 py-2 bg-amber-50 rounded-2xl border border-amber-100">
              <View className="flex-row items-center gap-2 mb-1">
                <Ionicons name="cash-outline" size={18} color="#B45309" />
                <Text className="text-xs text-amber-700 font-cairo-semibold">
                  الميزانية القصوى
                </Text>
              </View>
              <Text className="text-base text-amber-900 font-cairo-bold">
                {formatNumber(tender.maxBudget)} ل.س
              </Text>
            </View>
          </View>

          <View className="flex-row gap-3">
            <View className="flex-1 flex-row items-center gap-2 px-3 py-2 bg-gray-50 rounded-2xl border border-gray-100">
              <Ionicons name="calendar-outline" size={18} color="#374151" />
              <View className="gap-0.5">
                <Text className="text-xs text-gray-500 font-cairo-semibold">
                  بداية التقديم
                </Text>
                <Text className="text-sm text-gray-800 font-cairo-semibold">
                  {formatDate(tender.startTime)}
                </Text>
              </View>
            </View>

            <View className="flex-1 flex-row items-center gap-2 px-3 py-2 bg-gray-50 rounded-2xl border border-gray-100">
              <Ionicons name="hourglass-outline" size={18} color="#374151" />
              <View className="gap-0.5">
                <Text className="text-xs text-gray-500 font-cairo-semibold">
                  نهاية التقديم
                </Text>
                <Text className="text-sm text-gray-800 font-cairo-semibold">
                  {formatDate(tender.endTime)}
                </Text>
              </View>
            </View>
          </View>

          <View className="flex-row items-center gap-2" style={{ minHeight: 24 }}>
            {tender.deliveryLocation ? (
              <>
                <Ionicons name="location-outline" size={18} color="#6B7280" />
                <Text className="text-sm text-gray-500 font-cairo">
                  موقع التسليم:{" "}
                  <Text className="text-gray-800 font-cairo-semibold">
                    {tender.deliveryLocation}
                  </Text>
                </Text>
              </>
            ) : null}
          </View>
        </View>

        <Pressable
          onPress={onPress}
          className="flex-row justify-center items-center gap-2 px-4 py-3 bg-amber-500 rounded-2xl active:bg-amber-600 mt-4"
          hitSlop={4}
        >
          <Ionicons name="document-text-outline" size={18} color="#FFFFFF" />
          <Text className="text-sm text-white font-cairo-semibold">
            عرض تفاصيل المناقصة
          </Text>
        </Pressable>
      </View>
    </View>
  );
};

const SkeletonTenderCard = () => {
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
    <View className="overflow-hidden mb-4 bg-white rounded-3xl border border-gray-100 shadow-sm" style={{ width: Dimensions.get('window').width * 0.75, minHeight: 520 }}>
      <Animated.View className="h-44 bg-gray-200" style={{ opacity }} />
      <View className="p-4 gap-4">
        <View className="gap-2">
          <Animated.View className="h-6 w-3/4 bg-gray-200 rounded" style={{ opacity }} />
          <Animated.View className="h-4 w-1/2 bg-gray-200 rounded" style={{ opacity }} />
        </View>
        <View className="flex-row gap-3">
          <Animated.View className="flex-1 h-16 bg-gray-200 rounded-2xl" style={{ opacity }} />
          <Animated.View className="flex-1 h-16 bg-gray-200 rounded-2xl" style={{ opacity }} />
        </View>
        <View className="flex-row gap-3">
          <Animated.View className="flex-1 h-14 bg-gray-200 rounded-2xl" style={{ opacity }} />
          <Animated.View className="flex-1 h-14 bg-gray-200 rounded-2xl" style={{ opacity }} />
        </View>
        <Animated.View className="h-4 w-2/3 bg-gray-200 rounded" style={{ opacity }} />
        <Animated.View className="h-12 w-full bg-gray-200 rounded-2xl" style={{ opacity }} />
      </View>
    </View>
  );
};

const normalizeText = (value?: string | null) =>
  typeof value === "string" ? value.trim().toLowerCase() : "";

interface TendersTabProps {
  categoryFilter: CategoryFilterState;
  searchQuery: string;
}

export const TendersTab: React.FC<TendersTabProps> = ({
  categoryFilter,
  searchQuery,
}) => {
  const { withAuth } = useAuthGate();
  const [tenders, setTenders] = useState<Tender[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);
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
  const filteredTenders = useMemo(() => {
    if (!shouldCategoryFilter && !hasSearch) return tenders;
    return tenders.filter((tender) => {
      const fields = [
        tender.title,
        tender.description,
        tender.cropName,
        tender.deliveryLocation,
        tender.status,
        tender.productMainImage,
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
    tenders,
    normalizedKeywords,
    shouldCategoryFilter,
    hasSearch,
    normalizedSearchTerm,
  ]);
  const visibleTenders = filteredTenders.slice(0, MAX_ITEMS_TO_SHOW);

  useEffect(() => {
    const load = async () => {
      try {
        setLoading(true);
        setError(null);
        const data = await fetchOpenTenders();
        setTenders(data);
      } catch (err: any) {
        console.error("Error fetching open tenders:", err);
        setError(err?.message || "فشل في تحميل المناقصات المفتوحة");
      } finally {
        setLoading(false);
      }
    };

    load();
  }, []);

  if (loading) {
    return (
      <View>
        <View className="flex-row justify-between items-center mb-4">
          <Text className="text-xl text-gray-800 font-cairo-bold">
            أحدث المناقصات المفتوحة
          </Text>
        </View>
        <FlatList
          data={[1, 2, 3]}
          horizontal
          showsHorizontalScrollIndicator={false}
          keyExtractor={(item) => item.toString()}
          contentContainerStyle={{ paddingHorizontal: 8, flexDirection: "row-reverse" }}
          renderItem={() => (
            <View style={{ marginRight: 12 }}>
              <SkeletonTenderCard />
            </View>
          )}
        />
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

  if (tenders.length === 0) {
    return (
      <View className="py-6">
        <Text className="text-center text-gray-500 font-cairo">
          لا توجد مناقصات مفتوحة حالياً
        </Text>
      </View>
    );
  }

  if ((shouldCategoryFilter || hasSearch) && filteredTenders.length === 0) {
    let message = "لا توجد مناقصات مطابقة للفلتر الحالي";
    if (hasSearch) {
      const trimmed = searchQuery.trim();
      message = trimmed.length
        ? `لا توجد مناقصات مطابقة لعبارة "${trimmed}"`
        : "لا توجد مناقصات مطابقة لعبارة البحث";
    } else if (categoryFilter.label) {
      message = `لا توجد مناقصات مطابقة لقسم ${categoryFilter.label}`;
    }
    return (
      <View className="py-6">
        <Text className="text-center text-gray-500 font-cairo">{message}</Text>
      </View>
    );
  }

  return (
    <View>
      <View className="flex-row justify-between items-center mb-4">
        <Text className="text-xl text-gray-800 font-cairo-bold">
          أحدث المناقصات المفتوحة
        </Text>
        <Pressable
          onPress={withAuth(() => { router.push("/tenders" as any) })}
          className="flex-row gap-1.5 items-center bg-amber-50 px-3 py-1.5 rounded-full active:bg-amber-100"
        >
          <Text className="text-xs text-amber-700 font-cairo-bold">عرض الكل</Text>
          <Ionicons name="arrow-back" size={12} color="#B45309" />
        </Pressable>
      </View>

      <FlatList
        data={visibleTenders}
        horizontal
        showsHorizontalScrollIndicator={false}
        keyExtractor={(item) => item.tenderId.toString()}
        ListFooterComponent={() => (
          !shouldCategoryFilter && !hasSearch && tenders.length > 5 ? (
            <Pressable
              onPress={withAuth(() => { router.push("/tenders" as any) })}
              style={{ width: Dimensions.get('window').width * 0.75 * 0.6 }}
              className="h-[420px] ml-4 mr-2 bg-amber-50/50 rounded-3xl border-2 border-dashed border-amber-200 justify-center items-center active:bg-amber-100/50"
            >
              <View className="items-center p-6">
                <View className="w-14 h-14 bg-amber-100 rounded-full items-center justify-center mb-3 shadow-sm">
                  <Ionicons name="grid-outline" size={24} color="#B45309" />
                </View>
                <Text className="text-amber-800 font-cairo-bold text-lg mb-1">عرض الكل</Text>
                <Text className="text-amber-600/80 font-cairo text-xs text-center">
                  شاهد {tenders.length - 5} مناقصات إضافية
                </Text>
              </View>
            </Pressable>
          ) : null
        )}
        renderItem={({ item, index }) => {
          const handlePress = withAuth(() => {
            router.push({
              pathname: "/tenders/[id]",
              params: { id: String(item.tenderId) },
            });
          });

          return (
            <View style={{ marginRight: 12 }}>
              <TenderCard
                tender={item}
                imageUrl={item.productMainImage || null}
                onPress={handlePress}
              />
            </View>
          );
        }}
        contentContainerStyle={{ paddingHorizontal: 8, flexDirection: 'row-reverse' }}
      />

      {tenders.length > MAX_ITEMS_TO_SHOW ? (
        <Text className="mt-2 text-sm text-gray-400 font-cairo">
          يوجد المزيد من المناقصات داخل قسم المناقصات
        </Text>
      ) : null}
    </View>
  );
};

export default TendersTab;
