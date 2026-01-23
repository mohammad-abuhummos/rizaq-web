import {
  BottomSheetSelect,
  SelectOption,
} from "@/components/ui/bottom-sheet-select";
import { ImageUploader } from "@/components/ui/ImageUploader";
import { useUserPermissions } from "@/hooks/useUserPermissions";
import { createAuction } from "@/services/auction";
import { getCropsByFarm } from "@/services/crop";
import { listFarmsByUser } from "@/services/farm";
import { getAuthUser } from "@/storage/auth-storage";
import { Ionicons } from "@expo/vector-icons";
import DateTimePicker, {
  DateTimePickerAndroid,
} from "@react-native-community/datetimepicker";
import { useFocusEffect } from "@react-navigation/native";
import { LinearGradient } from "expo-linear-gradient";
import { Stack, useLocalSearchParams, useRouter } from "expo-router";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  ActivityIndicator,
  Alert,
  LayoutChangeEvent,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";

const SECOND_END_OFFSET_MS = 2 * 60 * 60 * 1000;
const MIN_SECOND_END_GAP_MS = 60 * 1000;

const combineDateWithTime = (baseDate: Date, timeSource: Date) => {
  const combined = new Date(baseDate);
  combined.setHours(timeSource.getHours(), timeSource.getMinutes(), 0, 0);
  combined.setSeconds(0);
  combined.setMilliseconds(0);
  return combined;
};

const getDefaultSecondEndTime = (start: Date, end: Date): Date | null => {
  const gap = end.getTime() - start.getTime();
  if (gap <= MIN_SECOND_END_GAP_MS) {
    return null;
  }

  let candidate = new Date(end.getTime() - SECOND_END_OFFSET_MS);
  if (candidate <= start) {
    candidate = new Date(end.getTime() - MIN_SECOND_END_GAP_MS);
    if (candidate <= start) {
      candidate = new Date(start.getTime() + MIN_SECOND_END_GAP_MS);
      if (candidate >= end) {
        return null;
      }
    }
  }

  return candidate;
};

type DatePickerField = "startTime" | "endTime" | "secondEndTime" | null;

type FieldKey =
  | "farm"
  | "crop"
  | "startingPrice"
  | "minIncrement"
  | "endTime"
  | "secondEndTime";

const STEPS = [
  {
    id: 1,
    title: "اختيار المزرعة",
    subtitle: "حدد المزرعة التي تنتمي إليها المحاصيل",
    icon: "home-outline" as const,
  },
  {
    id: 2,
    title: "اختيار المحصول",
    subtitle: "اختر المحصول الذي ترغب بطرحه في المزاد",
    icon: "leaf-outline" as const,
  },
  {
    id: 3,
    title: "تفاصيل المزاد",
    subtitle: "أكمل بيانات المزاد وجدوله الزمني",
    icon: "time-outline" as const,
  },
] as const;

const FIELD_STEP_MAP: Record<FieldKey, number> = {
  farm: 1,
  crop: 2,
  startingPrice: 3,
  minIncrement: 3,
  endTime: 3,
  secondEndTime: 3,
};

export default function CreateAuctionScreen() {
  const router = useRouter();
  const { canCreateAuction, loading: permsLoading } = useUserPermissions();

  useEffect(() => {
    if (!permsLoading && !canCreateAuction) {
      Alert.alert("غير مصرح", "ليس لديك صلاحية لإنشاء مزاد", [
        { text: "حسناً", onPress: () => router.back() }
      ]);
    }
  }, [canCreateAuction, permsLoading, router]);

  const { createdFarmId, createdCropId } = useLocalSearchParams<{
    createdFarmId?: string;
    createdCropId?: string;
  }>();
  const [userId, setUserId] = useState<number | null>(null);
  const [loading, setLoading] = useState(false);

  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [startingPrice, setStartingPrice] = useState("");
  const [minIncrement, setMinIncrement] = useState("");
  const initialTimes = useMemo(() => {
    const start = new Date();
    const end = new Date(start.getTime() + 24 * 60 * 60 * 1000);
    const second = getDefaultSecondEndTime(start, end);
    return { start, end, second };
  }, []);
  const [startTime, setStartTime] = useState<Date>(initialTimes.start);
  const [endTime, setEndTime] = useState<Date>(initialTimes.end);
  const [secondEndTime, setSecondEndTime] = useState<Date | null>(
    initialTimes.second
  );
  const [showDatePicker, setShowDatePicker] = useState<DatePickerField>(null);
  const [farms, setFarms] = useState<any[]>([]);
  const [selectedFarmId, setSelectedFarmId] = useState<string | null>(null);
  const [crops, setCrops] = useState<any[]>([]);
  const [cropsLoading, setCropsLoading] = useState(false);
  const [selectedCropId, setSelectedCropId] = useState<string | null>(null);
  const [imageUrls, setImageUrls] = useState<string[]>([]);

  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [fieldErrors, setFieldErrors] = useState<
    Partial<Record<FieldKey, string>>
  >({});
  const [currentStep, setCurrentStep] = useState<number>(1);

  const scrollViewRef = useRef<ScrollView | null>(null);
  const fieldLayouts = useRef<Partial<Record<FieldKey, number>>>({});
  const fieldOrder: FieldKey[] = [
    "farm",
    "crop",
    "startingPrice",
    "minIncrement",
    "endTime",
    "secondEndTime",
  ];

  const REQUIRED_FIELD_MESSAGE = "هذا الحقل مطلوب";
  const NUMERIC_VALUE_MESSAGE = "يرجى إدخال قيمة رقمية صالحة";
  const END_TIME_AFTER_START_MESSAGE =
    "يجب أن يكون وقت النهاية بعد وقت البداية";
  const SECOND_END_AFTER_START_MESSAGE =
    "يجب أن يكون وقت النهاية الثاني بعد وقت البداية";
  const SECOND_END_BEFORE_END_MESSAGE =
    "يجب أن يكون وقت النهاية الثاني قبل وقت النهاية الرئيسية";

  const handleFieldLayout = (field: FieldKey) => (event: LayoutChangeEvent) => {
    fieldLayouts.current[field] = event.nativeEvent.layout.y;
  };

  const scrollToField = (field: FieldKey) => {
    const position = fieldLayouts.current[field];
    if (typeof position === "number" && scrollViewRef.current) {
      scrollViewRef.current.scrollTo({
        y: Math.max(position - 24, 0),
        animated: true,
      });
    }
  };

  const clearFieldError = (field: FieldKey) => {
    setFieldErrors((prev) => {
      if (!prev || !prev[field]) {
        return prev;
      }
      const { [field]: _removed, ...rest } = prev;
      return rest;
    });
  };

  const selectedFarm = useMemo(() => {
    if (!selectedFarmId) return null;
    const idToMatch = selectedFarmId;
    return (
      farms.find((f: any) => {
        const fid = f?.farmLandId || f?.id || f?.farmId;
        return String(fid) === idToMatch;
      }) || null
    );
  }, [farms, selectedFarmId]);

  const selectedCrop = useMemo(() => {
    if (!selectedCropId) return null;
    const idToMatch = selectedCropId;
    return (
      crops.find((c: any) => {
        const cid = c?.cropId || c?.id;

        return String(cid) === idToMatch;
      }) || null
    );
  }, [crops, selectedCropId]);

  const farmOptions: SelectOption<string>[] = useMemo(
    () =>
      farms.map((f: any) => {
        const fid = f?.farmLandId || f?.id || f?.farmId;
        return {
          label: f?.name || `مزرعة #${fid}`,
          value: String(fid),
        };
      }),
    [farms]
  );

  const cropOptions: SelectOption<string>[] = useMemo(() => {
    return crops
      .filter((c: any) => c?.status === "available")
      .map((c: any) => {
        const cid = c?.cropId || c?.id;
        return {
          label: c?.name || `محصول #${cid}`,
          value: String(cid),
          status: c?.status || null,
        };
      });
  }, [crops]);

  const copyCropOptions: SelectOption<string>[] = useMemo(() => {
    return crops.map((c: any) => {
      const cid = c?.cropId || c?.id;
      return {
        label: c?.name || `محصول #${cid}`,
        value: String(cid),
        status: c?.status || null,
      };
    });
  }, [crops]);

  const fetchFarms = useCallback(
    async (state?: { cancelled: boolean }) => {
      if (!userId) return;
      if (state?.cancelled) return;

      if (!state?.cancelled) setLoading(true);
      try {
        const res = await listFarmsByUser(userId);
        const data = (res as any)?.data ?? res;
        if (!state?.cancelled && Array.isArray(data)) {
          setFarms(data);
        }
      } catch (e: any) {
        if (!state?.cancelled) {
          setError(e?.message || "Failed to load farms");
        }
      } finally {
        if (!state?.cancelled) {
          setLoading(false);
        }
      }
    },
    [userId]
  );

  useEffect(() => {
    getAuthUser().then((u) => {
      const id = (u as any)?.userId || (u as any)?.id;
      setUserId(typeof id === "number" ? id : parseInt(id, 10));
    });
  }, []);

  useFocusEffect(
    useCallback(() => {
      const state = { cancelled: false };
      fetchFarms(state);
      return () => {
        state.cancelled = true;
      };
    }, [fetchFarms])
  );

  const appliedParamSelectRef = useRef(false);

  useEffect(() => {
    if (appliedParamSelectRef.current) return;
    if (!farms.length) return;

    if (createdFarmId) {
      const f = farms.find((x: any) => {
        const fid = x?.farmLandId || x?.id || x?.farmId;
        return String(fid) === String(createdFarmId);
      });
      if (f) {
        const fid = f?.farmLandId || f?.id || f?.farmId;
        setSelectedFarmId(String(fid));
        clearFieldError("farm");
      }
    }

    if (createdCropId) {
      const timeout = setTimeout(() => {
        setSelectedCropId(String(createdCropId));
        clearFieldError("crop");
      }, 800);

      return () => clearTimeout(timeout);
    }

    appliedParamSelectRef.current = true;
  }, [farms, createdFarmId, createdCropId]);

  useEffect(() => {
    let cancelled = false;
    const load = async () => {
      if (!selectedFarmId) {
        if (!cancelled) {
          setCrops([]);
          setCropsLoading(false);
        }
        return;
      }
      if (!cancelled) {
        setCropsLoading(true);
      }
      try {
        const res = await getCropsByFarm(Number(selectedFarmId));
        const data = (res as any)?.data ?? res;
        if (!cancelled && Array.isArray(data)) {
          setCrops(data);
        }
      } catch {
        if (!cancelled) {
          setCrops([]);
        }
      } finally {
        if (!cancelled) {
          setCropsLoading(false);
        }
      }
    };
    load();
    return () => {
      cancelled = true;
    };
  }, [selectedFarmId]);

  useEffect(() => {
    if (secondEndTime === null) {
      const fallback = getDefaultSecondEndTime(startTime, endTime);
      if (fallback) {
        setSecondEndTime(fallback);
      }
    }
  }, [startTime, endTime, secondEndTime]);

  useEffect(() => {
    if (!secondEndTime) return;
    if (
      secondEndTime > startTime &&
      secondEndTime < endTime &&
      fieldErrors.secondEndTime
    ) {
      clearFieldError("secondEndTime");
    }
  }, [secondEndTime, startTime, endTime, fieldErrors.secondEndTime]);

  const validateFields = () => {
    const newErrors: Partial<Record<FieldKey, string>> = {};

    if (!selectedFarmId) newErrors.farm = REQUIRED_FIELD_MESSAGE;
    if (!selectedCropId) newErrors.crop = REQUIRED_FIELD_MESSAGE;

    if (!startingPrice.trim()) {
      newErrors.startingPrice = REQUIRED_FIELD_MESSAGE;
    } else if (Number.isNaN(Number(startingPrice))) {
      newErrors.startingPrice = NUMERIC_VALUE_MESSAGE;
    }

    if (!minIncrement.trim()) {
      newErrors.minIncrement = REQUIRED_FIELD_MESSAGE;
    } else if (Number.isNaN(Number(minIncrement))) {
      newErrors.minIncrement = NUMERIC_VALUE_MESSAGE;
    }

    if (endTime <= startTime) {
      newErrors.endTime = END_TIME_AFTER_START_MESSAGE;
    }

    if (secondEndTime) {
      if (secondEndTime <= startTime) {
        newErrors.secondEndTime = SECOND_END_AFTER_START_MESSAGE;
      } else if (secondEndTime >= endTime) {
        newErrors.secondEndTime = SECOND_END_BEFORE_END_MESSAGE;
      }
    }

    setFieldErrors(newErrors);

    if (Object.keys(newErrors).length > 0) {
      const firstField = fieldOrder.find((field) => newErrors[field]);
      if (firstField) {
        const targetStep = FIELD_STEP_MAP[firstField] ?? currentStep;
        if (targetStep !== currentStep) {
          setCurrentStep(targetStep);
          setTimeout(() => scrollToField(firstField), 200);
        } else {
          scrollToField(firstField);
        }
      }
      return false;
    }

    return true;
  };

  const handleStepBack = () => {
    setCurrentStep((prev) => Math.max(1, prev - 1));
  };

  const handleStepContinue = () => {
    if (currentStep === 1 && !selectedFarmId) {
      setFieldErrors((prev) => ({
        ...prev,
        farm: prev?.farm || REQUIRED_FIELD_MESSAGE,
      }));
      return;
    }

    if (currentStep === 2 && !selectedCropId) {
      setFieldErrors((prev) => ({
        ...prev,
        crop: prev?.crop || REQUIRED_FIELD_MESSAGE,
      }));
      return;
    }

    setCurrentStep((prev) => Math.min(prev + 1, STEPS.length));
  };

  const onCreate = async () => {
    if (!userId)
      return Alert.alert("تسجيل الدخول مطلوب", "الرجاء تسجيل الدخول أولاً");
    const isValid = validateFields();
    if (!isValid) {
      return;
    }

    setSubmitting(true);
    setError(null);
    try {
      const startingPriceValue = Number(startingPrice);
      const minIncrementValue = Number(minIncrement);
      const dto = {
        auctionTitle: title || undefined,
        auctionDescription: description || undefined,
        startingPrice: startingPriceValue || 0,
        minIncrement: minIncrementValue || 0,
        startTime: startTime.toISOString(),
        endTime: endTime.toISOString(),
        secondEndTime: secondEndTime?.toISOString() || undefined,
        cropId: Number(selectedCropId),
        imageUrls: imageUrls.length > 0 ? imageUrls : undefined,
      };

      const res = await createAuction(userId, dto);

      if (res.success) {
        const auctionId =
          (res as any)?.data?.auctionId ||
          (res as any)?.auctionId ||
          (res as any)?.id;

        if (auctionId) {
          Alert.alert("نجح", "تم إنشاء المزاد بنجاح ✅", [
            {
              text: "عرض المزاد",
              onPress: () =>
                router.replace(
                  `/auctions/${encodeURIComponent(String(auctionId))}` as any
                ),
            },
          ]);
        } else {
          Alert.alert("نجح", "تم إنشاء المزاد بنجاح ✅", [
            {
              text: "عرض كل المزادات",
              onPress: () => router.replace("/auctions" as any),
            },
          ]);
        }
      } else {
        const detail =
          (res as any)?.error?.detail ||
          (res as any)?.message ||
          "فشل في إنشاء المزاد";
        setError(detail);
      }
    } catch (e: any) {
      const detail =
        e?.detail ||
        e?.response?.error?.detail ||
        e?.response?.detail ||
        e?.message;
      setError(detail || "فشل في إنشاء المزاد");
    } finally {
      setSubmitting(false);
    }
  };


  const handleDateChange = (
    field: DatePickerField,
    event: any,
    selectedDate?: Date
  ) => {
    // Only update the date if user pressed "OK" (set)
    if (event.type === "set" && selectedDate) {
      if (field === "startTime") {
        setStartTime(selectedDate);
        if (endTime <= selectedDate) {
          setFieldErrors((prev) => ({
            ...prev,
            endTime: END_TIME_AFTER_START_MESSAGE,
          }));
        } else {
          clearFieldError("endTime");
        }
        if (secondEndTime) {
          if (secondEndTime <= selectedDate) {
            setFieldErrors((prev) => ({
              ...prev,
              secondEndTime: SECOND_END_AFTER_START_MESSAGE,
            }));
          } else if (secondEndTime >= endTime) {
            setFieldErrors((prev) => ({
              ...prev,
              secondEndTime: SECOND_END_BEFORE_END_MESSAGE,
            }));
          } else {
            clearFieldError("secondEndTime");
          }
        }
      } else if (field === "endTime") {
        setEndTime(selectedDate);
        if (selectedDate <= startTime) {
          setFieldErrors((prev) => ({
            ...prev,
            endTime: END_TIME_AFTER_START_MESSAGE,
          }));
        } else {
          clearFieldError("endTime");
        }
        if (secondEndTime && secondEndTime >= selectedDate) {
          setFieldErrors((prev) => ({
            ...prev,
            secondEndTime: SECOND_END_BEFORE_END_MESSAGE,
          }));
        }
      } else if (field === "secondEndTime") {
        setSecondEndTime(selectedDate);
        if (selectedDate <= startTime) {
          setFieldErrors((prev) => ({
            ...prev,
            secondEndTime: SECOND_END_AFTER_START_MESSAGE,
          }));
        } else if (selectedDate >= endTime) {
          setFieldErrors((prev) => ({
            ...prev,
            secondEndTime: SECOND_END_BEFORE_END_MESSAGE,
          }));
        } else {
          clearFieldError("secondEndTime");
        }
      }
    }

    // For iOS, close on dismiss
    if (Platform.OS === "ios" && event.type === "dismissed") {
      setShowDatePicker(null);
    }
  };

  const openAndroidDateTimePicker = (field: Exclude<DatePickerField, null>) => {
    try {
      if (field === "secondEndTime") {
        const baseValue =
          secondEndTime ||
          getDefaultSecondEndTime(startTime, endTime) ||
          endTime;
        DateTimePickerAndroid.open({
          value: baseValue,
          mode: "time",
          is24Hour: true,
          onChange: (event, selectedTime) => {
            if (event.type !== "set" || !selectedTime) return;
            const merged = combineDateWithTime(endTime, selectedTime);
            setSecondEndTime(merged);
            if (merged <= startTime) {
              setFieldErrors((prev) => ({
                ...prev,
                secondEndTime: SECOND_END_AFTER_START_MESSAGE,
              }));
            } else if (merged >= endTime) {
              setFieldErrors((prev) => ({
                ...prev,
                secondEndTime: SECOND_END_BEFORE_END_MESSAGE,
              }));
            } else {
              clearFieldError("secondEndTime");
            }
          },
        });
        return;
      }

      const currentValue = field === "startTime" ? startTime : endTime;
      // First open the date picker
      DateTimePickerAndroid.open({
        value: currentValue,
        mode: "date",
        onChange: (event, selectedDate) => {
          if (event.type !== "set" || !selectedDate) return;
          const datePart = selectedDate;
          // Then open the time picker
          try {
            DateTimePickerAndroid.open({
              value: currentValue,
              mode: "time",
              is24Hour: true,
              onChange: (event2, selectedTime) => {
                if (event2.type !== "set" || !selectedTime) return;
                const merged = new Date(datePart);
                merged.setHours(selectedTime.getHours());
                merged.setMinutes(selectedTime.getMinutes());
                merged.setSeconds(0);
                merged.setMilliseconds(0);
                if (field === "startTime") {
                  setStartTime(merged);
                  if (endTime <= merged) {
                    setFieldErrors((prev) => ({
                      ...prev,
                      endTime: END_TIME_AFTER_START_MESSAGE,
                    }));
                  } else {
                    clearFieldError("endTime");
                  }
                  if (secondEndTime) {
                    if (secondEndTime <= merged) {
                      setFieldErrors((prev) => ({
                        ...prev,
                        secondEndTime: SECOND_END_AFTER_START_MESSAGE,
                      }));
                    } else if (secondEndTime >= endTime) {
                      setFieldErrors((prev) => ({
                        ...prev,
                        secondEndTime: SECOND_END_BEFORE_END_MESSAGE,
                      }));
                    } else {
                      clearFieldError("secondEndTime");
                    }
                  }
                } else if (field === "endTime") {
                  setEndTime(merged);
                  if (merged <= startTime) {
                    setFieldErrors((prev) => ({
                      ...prev,
                      endTime: END_TIME_AFTER_START_MESSAGE,
                    }));
                  } else {
                    clearFieldError("endTime");
                  }
                  if (secondEndTime && secondEndTime >= merged) {
                    setFieldErrors((prev) => ({
                      ...prev,
                      secondEndTime: SECOND_END_BEFORE_END_MESSAGE,
                    }));
                  }
                }
              },
            });
          } catch { }
        },
      });
    } catch { }
  };

  const formatDateTime = (date: Date | null) => {
    if (!date) return "غير محدد";
    return date.toLocaleString("ar-EG", {
      year: "numeric",
      month: "long",
      day: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  const showNoFarmsScreen = !loading && farms.length === 0;
  const showNoCropsScreen =
    selectedFarm && !loading && !cropsLoading && crops.length === 0;

  const renderStepIndicator = () => {
    const progress =
      STEPS.length > 1 ? (currentStep - 1) / (STEPS.length - 1) : 1;
    return (
      <View style={styles.stepperContainer}>
        <View style={styles.stepperTrack} />
        <View
          style={[
            styles.stepperTrackActive,
            { width: `${Math.max(0, progress * 100)}%` },
          ]}
        />
        <View style={styles.stepperRow}>
          {STEPS.map((step) => {
            const isActive = currentStep === step.id;
            const isCompleted = currentStep > step.id;
            const isClickable = step.id <= currentStep;
            return (
              <TouchableOpacity
                key={step.id}
                activeOpacity={isClickable ? 0.9 : 1}
                onPress={() => {
                  if (isClickable) setCurrentStep(step.id);
                }}
                style={styles.stepItem}
              >
                <View
                  style={[
                    styles.stepCircle,
                    isActive && styles.stepCircleActive,
                    isCompleted && styles.stepCircleCompleted,
                  ]}
                >
                  {isCompleted ? (
                    <Ionicons name="checkmark" size={16} color="#ffffff" />
                  ) : (
                    <Text
                      style={[
                        styles.stepCircleText,
                        isActive && styles.stepCircleTextActive,
                      ]}
                    >
                      {step.id}
                    </Text>
                  )}
                </View>
                <Text
                  style={[
                    styles.stepLabel,
                    isActive && styles.stepLabelActive,
                  ]}
                >
                  {step.title}
                </Text>
                <Text style={styles.stepDescription}>{step.subtitle}</Text>
              </TouchableOpacity>
            );
          })}
        </View>
      </View>
    );
  };

  const renderFarmStep = () => (
    <View style={styles.card}>
      <View style={styles.cardHeader}>
        <View style={styles.cardIconWrapper}>
          <Ionicons name="home-outline" size={20} color="#059669" />
        </View>
        <View style={styles.cardHeaderText}>
          <Text style={styles.cardTitle}>اختر المزرعة *</Text>
          <Text style={styles.cardSubtitle}>
            حدد المزرعة التي تحتوي على المحصول الذي تريد عرضه في المزاد
          </Text>
        </View>
      </View>

      {loading ? (
        <View style={styles.inlineLoader}>
          <ActivityIndicator color="#059669" />
          <Text style={styles.loaderText}>جاري تحميل المزارع...</Text>
        </View>
      ) : showNoFarmsScreen ? (
        <View style={styles.emptyState}>
          <Ionicons name="business-outline" size={48} color="#d97706" />
          <Text style={styles.emptyTitle}>لا توجد مزارع متاحة</Text>
          <Text style={styles.emptySubtitle}>
            قم بإنشاء مزرعة جديدة لتتمكن من الاستمرار في إنشاء المزاد
          </Text>
          <TouchableOpacity
            style={styles.primaryLinkButton}
            onPress={() => router.push("/farms/create" as any)}
          >
            <Text style={styles.primaryLinkText}>+ إنشاء مزرعة جديدة</Text>
          </TouchableOpacity>
        </View>
      ) : (
        <>
          <View onLayout={handleFieldLayout("farm")}>
            <BottomSheetSelect
              label="المزرعة"
              placeholder="اختر المزرعة"
              value={selectedFarmId ?? undefined}
              options={farmOptions}
              onChange={(value) => {
                setSelectedFarmId(value);
                setSelectedCropId(null);
                setCrops([]);
                clearFieldError("farm");
                clearFieldError("crop");
              }}
              required
              disabled={!farmOptions.length}
              error={fieldErrors.farm}
            />
          </View>
          <TouchableOpacity
            style={styles.dashedButton}
            onPress={() => router.push("/farms/create" as any)}
          >
            <Ionicons
              name="add-circle-outline"
              size={18}
              color="#4b5563"
              style={{ marginLeft: 6 }}
            />
            <Text style={styles.dashedButtonText}>إنشاء مزرعة جديدة</Text>
          </TouchableOpacity>
        </>
      )}
    </View>
  );

  const renderCropStep = () => (
    <View style={styles.card}>
      <View style={styles.cardHeader}>
        <View style={[styles.cardIconWrapper, styles.cardIconWrapperBlue]}>
          <Ionicons name="leaf-outline" size={20} color="#2563eb" />
        </View>
        <View style={styles.cardHeaderText}>
          <Text style={styles.cardTitle}>اختر المحصول *</Text>
          <Text style={styles.cardSubtitle}>
            اختر المحصول الذي ستقوم بعرضه في المزاد أو انسخه من محصول سابق
          </Text>
        </View>
      </View>

      {!selectedFarm ? (
        <View style={styles.emptyState}>
          <Ionicons name="alert-circle" size={40} color="#f97316" />
          <Text style={styles.emptyTitle}>اختر المزرعة أولاً</Text>
          <Text style={styles.emptySubtitle}>
            تحتاج إلى تحديد المزرعة في الخطوة السابقة قبل اختيار المحصول
          </Text>
        </View>
      ) : cropsLoading ? (
        <View style={styles.inlineLoader}>
          <ActivityIndicator color="#2563eb" />
          <Text style={styles.loaderText}>جاري تحميل المحاصيل...</Text>
        </View>
      ) : showNoCropsScreen ? (
        <View style={styles.emptyState}>
          <Ionicons name="nutrition-outline" size={44} color="#059669" />
          <Text style={styles.emptyTitle}>لا توجد محاصيل متاحة</Text>
          <Text style={styles.emptySubtitle}>
            قم بإنشاء محصول جديد لهذه المزرعة ثم عد لإكمال إنشاء المزاد
          </Text>
          <TouchableOpacity
            style={styles.primaryLinkButton}
            onPress={() => {
              const fid =
                selectedFarm?.farmLandId ||
                selectedFarm?.id ||
                selectedFarm?.farmId;
              router.push(
                `/crops/create?farmLandId=${encodeURIComponent(String(fid))}` as any
              );
            }}
          >
            <Text style={styles.primaryLinkText}>+ إنشاء محصول جديد</Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={styles.textButton}
            onPress={() => {
              setSelectedFarmId(null);
              setSelectedCropId(null);
              clearFieldError("farm");
              clearFieldError("crop");
              setCurrentStep(1);
            }}
          >
            <Text style={styles.textButtonLabel}>اختر مزرعة أخرى</Text>
          </TouchableOpacity>
        </View>
      ) : (
        <>
          <View style={styles.summaryPill}>
            <View>
              <Text style={styles.summaryLabel}>المزرعة المحددة</Text>
              <Text style={styles.summaryValue}>
                {selectedFarm?.name || "غير محددة"}
              </Text>
            </View>
            <Ionicons name="business" size={22} color="#047857" />
          </View>

          <View style={{ marginBottom: 12 }}>
            <BottomSheetSelect
              label="انسخ من محصول سابق"
              placeholder="انسخ بيانات محصول موجود"
              value={undefined}
              options={copyCropOptions}
              onChange={(value) => {
                const selectedCrop = crops.find(
                  (c: any) => String(c.cropId || c.id) === value
                );
                if (!selectedCrop) return;

                const fid =
                  selectedFarm?.farmLandId ||
                  selectedFarm?.id ||
                  selectedFarm?.farmId;

                router.push({
                  pathname: "/crops/create",
                  params: {
                    farmLandId: String(fid),
                    copyFrom: JSON.stringify(selectedCrop),
                    returnTo: encodeURIComponent("/auctions/create"),
                  },
                } as any);
              }}
              disabled={!copyCropOptions.length}
            />
          </View>

          <View onLayout={handleFieldLayout("crop")}>
            <BottomSheetSelect
              label="المحصول"
              placeholder="اختر المحصول"
              value={selectedCropId ?? undefined}
              options={cropOptions}
              onChange={(value) => {
                setSelectedCropId(value);
                clearFieldError("crop");
              }}
              required
              disabled={!cropOptions.length}
              error={fieldErrors.crop}
            />
          </View>

          <TouchableOpacity
            style={styles.dashedButton}
            onPress={() => {
              const fid =
                selectedFarm?.farmLandId ||
                selectedFarm?.id ||
                selectedFarm?.farmId;
              router.push(
                `/crops/create?farmLandId=${encodeURIComponent(String(fid))}` as any
              );
            }}
          >
            <Ionicons
              name="add-circle-outline"
              size={18}
              color="#4b5563"
              style={{ marginLeft: 6 }}
            />
            <Text style={styles.dashedButtonText}>إنشاء محصول جديد</Text>
          </TouchableOpacity>
        </>
      )}
    </View>
  );

  const renderDetailsStep = () => (
    <View style={styles.stepContent}>
      <View style={styles.card}>
        <View style={styles.cardHeaderCompact}>
          <Text style={styles.cardTitle}>ملخص الاختيارات</Text>
          <Text style={styles.cardSubtitle}>
            تأكد من صحة بياناتك قبل النشر
          </Text>
        </View>
        <View style={styles.summaryGrid}>
          <View style={styles.summaryItem}>
            <Text style={styles.summaryLabel}>المزرعة</Text>
            <Text style={styles.summaryValueDark}>
              {selectedFarm?.name || "غير محددة"}
            </Text>
          </View>
          <View style={styles.summaryItem}>
            <Text style={styles.summaryLabel}>الموقع</Text>
            <Text style={styles.summaryValueDark}>
              {[selectedFarm?.city, selectedFarm?.governorate]
                .filter(Boolean)
                .join(" - ") || "-"}
            </Text>
          </View>
          <View style={styles.summaryItem}>
            <Text style={styles.summaryLabel}>المحصول</Text>
            <Text style={styles.summaryValueDark}>
              {selectedCrop?.name || "غير محدد"}
            </Text>
          </View>
          <View style={styles.summaryItem}>
            <Text style={styles.summaryLabel}>حالة المحصول</Text>
            <Text style={styles.summaryValueDark}>
              {selectedCrop?.status || "متاح"}
            </Text>
          </View>
        </View>
      </View>

      <View style={styles.card}>
        <View style={styles.cardHeaderCompact}>
          <Text style={styles.cardTitle}>تفاصيل المزاد</Text>
          <Text style={styles.cardSubtitle}>
            عرّف المشترين بمنتجك بتفاصيل مختصرة وجذابة
          </Text>
        </View>

        <View style={styles.fieldBlock}>
          <Text style={styles.inputLabel}>العنوان</Text>
          <TextInput
            value={title}
            onChangeText={setTitle}
            placeholder="مثال: محصول قمح ممتاز"
            placeholderTextColor="#9CA3AF"
            style={styles.textInput}
          />
        </View>

        <View style={styles.fieldBlock}>
          <Text style={styles.inputLabel}>الوصف</Text>
          <TextInput
            value={description}
            onChangeText={setDescription}
            placeholder="اكتب وصفاً للمزاد..."
            placeholderTextColor="#9CA3AF"
            multiline
            numberOfLines={4}
            style={[styles.textInput, styles.textArea]}
          />
        </View>
      </View>

      <View style={styles.card}>
        <View style={styles.cardHeaderCompact}>
          <Text style={styles.cardTitle}>التسعير</Text>
          <Text style={styles.cardSubtitle}>
            حدد السعر الابتدائي وخطوة الزيادة
          </Text>
        </View>

        <View style={styles.priceRow}>
          <View
            style={styles.flexInput}
            onLayout={handleFieldLayout("startingPrice")}
          >
            <Text style={styles.inputLabel}>السعر الابتدائي *</Text>
            <TextInput
              value={startingPrice}
              onChangeText={(value) => {
                setStartingPrice(value);
                clearFieldError("startingPrice");
              }}
              placeholder="0.00"
              placeholderTextColor="#9CA3AF"
              keyboardType="decimal-pad"
              style={[
                styles.textInput,
                fieldErrors.startingPrice && styles.inputError,
              ]}
            />
            {!!fieldErrors.startingPrice && (
              <Text style={styles.errorMessage}>
                {fieldErrors.startingPrice}
              </Text>
            )}
          </View>

          <View
            style={[styles.flexInput, styles.flexInputSpacer]}
            onLayout={handleFieldLayout("minIncrement")}
          >
            <Text style={styles.inputLabel}>أقل زيادة *</Text>
            <TextInput
              value={minIncrement}
              onChangeText={(value) => {
                setMinIncrement(value);
                clearFieldError("minIncrement");
              }}
              placeholder="0.00"
              placeholderTextColor="#9CA3AF"
              keyboardType="decimal-pad"
              style={[
                styles.textInput,
                fieldErrors.minIncrement && styles.inputError,
              ]}
            />
            {!!fieldErrors.minIncrement && (
              <Text style={styles.errorMessage}>
                {fieldErrors.minIncrement}
              </Text>
            )}
          </View>
        </View>
      </View>

      <View style={styles.card}>
        <View style={styles.cardHeaderCompact}>
          <Text style={styles.cardTitle}>صور المزاد</Text>
          <Text style={styles.cardSubtitle}>
            يمكنك رفع صور إضافية للترويج للمزاد
          </Text>
        </View>
        <View style={styles.uploaderContainer}>
          <ImageUploader
            maxImages={10}
            autoUpload
            buttonLabel="اختر صور المزاد"
            onImagesUploaded={(urls) => {
              setImageUrls(urls);
            }}
            initialImages={imageUrls}
          />
        </View>
        <Text style={styles.helperText}>
          يمكنك ترك هذا الحقل فارغاً إذا كنت تفضل استخدام صور المحصول فقط.
        </Text>
      </View>

      <View style={styles.card}>
        <View style={styles.cardHeader}>
          <View style={[styles.cardIconWrapper, styles.cardIconWrapperAmber]}>
            <Ionicons name="time-outline" size={20} color="#d97706" />
          </View>
          <View style={styles.cardHeaderText}>
            <Text style={styles.cardTitle}>الجدول الزمني</Text>
            <Text style={styles.cardSubtitle}>
              اضبط وقت البداية والنهاية لإدارة المزاد بدقة
            </Text>
          </View>
        </View>

        <View style={styles.fieldBlock}>
          <Text style={styles.inputLabel}>وقت البداية *</Text>
          <TouchableOpacity
            onPress={() =>
              Platform.OS === "android"
                ? openAndroidDateTimePicker("startTime")
                : setShowDatePicker("startTime")
            }
            style={styles.dateButton}
          >
            <Text style={styles.dateButtonAction}>تغيير</Text>
            <Text style={styles.dateButtonText}>
              {formatDateTime(startTime)}
            </Text>
          </TouchableOpacity>
        </View>

        <View onLayout={handleFieldLayout("endTime")} style={styles.fieldBlock}>
          <Text style={styles.inputLabel}>وقت النهاية *</Text>
          <TouchableOpacity
            onPress={() =>
              Platform.OS === "android"
                ? openAndroidDateTimePicker("endTime")
                : setShowDatePicker("endTime")
            }
            style={[
              styles.dateButton,
              fieldErrors.endTime && styles.dateButtonError,
            ]}
          >
            <Text style={styles.dateButtonAction}>تغيير</Text>
            <Text style={styles.dateButtonText}>{formatDateTime(endTime)}</Text>
          </TouchableOpacity>
          {!!fieldErrors.endTime && (
            <Text style={styles.errorMessage}>{fieldErrors.endTime}</Text>
          )}
        </View>

        <View
          onLayout={handleFieldLayout("secondEndTime")}
          style={styles.fieldBlock}
        >
          <Text style={styles.inputLabel}>وقت النهاية الثاني (اختياري)</Text>
          <TouchableOpacity
            onPress={() =>
              Platform.OS === "android"
                ? openAndroidDateTimePicker("secondEndTime")
                : setShowDatePicker("secondEndTime")
            }
            style={[
              styles.dateButton,
              fieldErrors.secondEndTime && styles.dateButtonError,
            ]}
          >
            <Text style={styles.dateButtonAction}>
              {secondEndTime ? "تغيير" : "تحديد"}
            </Text>
            <Text style={styles.dateButtonText}>
              {formatDateTime(secondEndTime)}
            </Text>
          </TouchableOpacity>
          {secondEndTime && (
            <TouchableOpacity
              style={styles.textButton}
              onPress={() => {
                setSecondEndTime(null);
                clearFieldError("secondEndTime");
              }}
            >
              <Text style={styles.textButtonLabel}>مسح وقت النهاية الثاني</Text>
            </TouchableOpacity>
          )}
          {!!fieldErrors.secondEndTime && (
            <Text style={styles.errorMessage}>
              {fieldErrors.secondEndTime}
            </Text>
          )}
        </View>
      </View>

      {Platform.OS === "ios" && showDatePicker === "startTime" && (
        <DateTimePicker
          key="startTime"
          value={startTime}
          mode="datetime"
          display="spinner"
          onChange={(event, date) =>
            handleDateChange("startTime", event, date)
          }
          minimumDate={new Date()}
        />
      )}
      {Platform.OS === "ios" && showDatePicker === "endTime" && (
        <DateTimePicker
          key="endTime"
          value={endTime}
          mode="datetime"
          display="spinner"
          onChange={(event, date) => handleDateChange("endTime", event, date)}
          minimumDate={new Date()}
        />
      )}
      {Platform.OS === "ios" && showDatePicker === "secondEndTime" && (
        <DateTimePicker
          key="secondEndTime"
          value={
            secondEndTime ||
            getDefaultSecondEndTime(startTime, endTime) ||
            endTime
          }
          mode="time"
          display="spinner"
          onChange={(event, date) =>
            handleDateChange(
              "secondEndTime",
              event,
              date ? combineDateWithTime(endTime, date) : undefined
            )
          }
        />
      )}
    </View>
  );

  const renderStepContent = () => {
    if (currentStep === 1) return renderFarmStep();
    if (currentStep === 2) return renderCropStep();
    return renderDetailsStep();
  };

  const renderNavigation = () => {
    const nextDisabled =
      loading ||
      (currentStep === 1 && showNoFarmsScreen) ||
      (currentStep === 2 && (cropsLoading || !!showNoCropsScreen));
    const showBack = currentStep > 1;
    return (
      <View style={styles.navBar}>
        {showBack && (
          <TouchableOpacity
            onPress={handleStepBack}
            activeOpacity={0.85}
            style={styles.secondaryButton}
          >
            <Text style={styles.secondaryButtonText}>عودة</Text>
          </TouchableOpacity>
        )}
        {currentStep < STEPS.length ? (
          <TouchableOpacity
            onPress={handleStepContinue}
            activeOpacity={0.9}
            disabled={nextDisabled}
            style={[
              styles.primaryButtonWrapper,
              showBack && styles.primaryButtonWithMargin,
              !showBack && { flex: 1 },
            ]}
          >
            <LinearGradient
              colors={
                nextDisabled ? ["#d1d5db", "#d1d5db"] : ["#10b981", "#059669"]
              }
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 1 }}
              style={[
                styles.primaryButton,
                nextDisabled && styles.primaryButtonDisabled,
              ]}
            >
              <Text style={styles.primaryButtonText}>متابعة</Text>
            </LinearGradient>
          </TouchableOpacity>
        ) : (
          <TouchableOpacity
            onPress={onCreate}
            activeOpacity={0.9}
            disabled={submitting}
            style={[
              styles.primaryButtonWrapper,
              showBack && styles.primaryButtonWithMargin,
              !showBack && { flex: 1 },
            ]}
          >
            <LinearGradient
              colors={
                submitting ? ["#9ca3af", "#9ca3af"] : ["#16a34a", "#15803d"]
              }
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 1 }}
              style={[
                styles.primaryButton,
                submitting && styles.primaryButtonDisabled,
              ]}
            >
              {submitting ? (
                <View style={styles.primaryButtonContent}>
                  <ActivityIndicator color="#ffffff" />
                  <Text
                    style={[
                      styles.primaryButtonText,
                      styles.primaryButtonTextSpacing,
                    ]}
                  >
                    جاري إنشاء المزاد...
                  </Text>
                </View>
              ) : (
                <Text style={styles.primaryButtonText}>إنشاء المزاد</Text>
              )}
            </LinearGradient>
          </TouchableOpacity>
        )}
      </View>
    );
  };

  return (
    <>
      <Stack.Screen options={{ headerShown: false }} />
      <View style={styles.screen}>
        <LinearGradient
          colors={["#22c55e", "#16a34a", "#15803d"]}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={styles.hero}
        >
          <View style={styles.heroRow}>
            <Pressable
              onPress={() => router.back()}
              style={styles.heroBackButton}
            >
              <Ionicons name="arrow-forward" size={22} color="#ffffff" />
            </Pressable>
            <View style={styles.heroTextWrapper}>
              <Text style={styles.heroTitle}>إنشاء مزاد جديد</Text>
              <Text style={styles.heroSubtitle}>
                اتبع الخطوات الثلاث لإطلاق مزادك بسهولة
              </Text>
            </View>
          </View>
        </LinearGradient>

        <View style={styles.body}>
          {renderStepIndicator()}
          <ScrollView
            ref={scrollViewRef}
            style={styles.scroll}
            contentContainerStyle={styles.scrollContent}
            keyboardShouldPersistTaps="handled"
            keyboardDismissMode={
              Platform.OS === "ios" ? "interactive" : "on-drag"
            }
          >
            {renderStepContent()}
          </ScrollView>
        </View>

        {renderNavigation()}

        {!!error && (
          <View style={styles.errorToast}>
            <Text style={styles.errorText}>{error}</Text>
            <Pressable onPress={() => setError(null)} style={styles.errorClose}>
              <Ionicons name="close" size={20} color="#b91c1c" />
            </Pressable>
          </View>
        )}
      </View>
    </>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: "#f3f4f6",
  },
  hero: {
    paddingHorizontal: 20,
    paddingTop: 56,
    paddingBottom: 32,
    borderBottomLeftRadius: 32,
    borderBottomRightRadius: 32,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.2,
    shadowRadius: 12,
    elevation: 6,
  },
  heroRow: {
    flexDirection: "row",
    alignItems: "center",
  },
  heroBackButton: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: "rgba(255,255,255,0.25)",
    alignItems: "center",
    justifyContent: "center",
    marginLeft: 12,
  },
  heroTextWrapper: {
    flex: 1,
    alignItems: "flex-end",
  },
  heroTitle: {
    fontSize: 26,
    color: "#fff",
    fontFamily: "Cairo-Bold",
  },
  heroSubtitle: {
    fontSize: 14,
    color: "#e7fce1",
    marginTop: 4,
    fontFamily: "Cairo-Regular",
  },
  body: {
    flex: 1,
    marginTop: -32,
    paddingHorizontal: 16,
    paddingTop: 32,
  },
  stepperContainer: {
    marginBottom: 20,
    borderRadius: 24,
    paddingVertical: 24,
    paddingHorizontal: 16,
    backgroundColor: "#fff",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.06,
    shadowRadius: 16,
    elevation: 3,
  },
  stepperTrack: {
    position: "absolute",
    top: 44,
    left: 32,
    right: 32,
    height: 2,
    backgroundColor: "#e5e7eb",
  },
  stepperTrackActive: {
    position: "absolute",
    top: 44,
    left: 32,
    height: 2,
    backgroundColor: "#10b981",
  },
  stepperRow: {
    flexDirection: "row",
    justifyContent: "space-between",
  },
  stepItem: {
    flex: 1,
    alignItems: "center",
    paddingHorizontal: 6,
  },
  stepCircle: {
    width: 34,
    height: 34,
    borderRadius: 17,
    backgroundColor: "#e5e7eb",
    alignItems: "center",
    justifyContent: "center",
  },
  stepCircleActive: {
    backgroundColor: "#16a34a",
    shadowColor: "#16a34a",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.35,
    shadowRadius: 8,
  },
  stepCircleCompleted: {
    backgroundColor: "#059669",
  },
  stepCircleText: {
    fontFamily: "Cairo-SemiBold",
    color: "#6b7280",
    fontSize: 14,
  },
  stepCircleTextActive: {
    color: "#fff",
  },
  stepLabel: {
    marginTop: 10,
    fontFamily: "Cairo-SemiBold",
    fontSize: 14,
    color: "#4b5563",
    textAlign: "center",
  },
  stepLabelActive: {
    color: "#111827",
  },
  stepDescription: {
    fontFamily: "Cairo-Regular",
    fontSize: 12,
    color: "#9ca3af",
    textAlign: "center",
    marginTop: 4,
  },
  scroll: {
    flex: 1,
  },
  scrollContent: {
    paddingBottom: 220,
  },
  card: {
    backgroundColor: "#fff",
    borderRadius: 28,
    padding: 20,
    marginBottom: 16,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.04,
    shadowRadius: 12,
    elevation: 2,
  },
  cardHeader: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 16,
  },
  cardHeaderCompact: {
    marginBottom: 16,
  },
  cardIconWrapper: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: "#ecfdf5",
    alignItems: "center",
    justifyContent: "center",
    marginLeft: 12,
  },
  cardIconWrapperBlue: {
    backgroundColor: "#dbeafe",
  },
  cardIconWrapperAmber: {
    backgroundColor: "#fef3c7",
  },
  cardHeaderText: {
    flex: 1,
    alignItems: "flex-end",
  },
  cardTitle: {
    fontSize: 18,
    fontFamily: "Cairo-Bold",
    color: "#0f172a",
  },
  cardSubtitle: {
    fontSize: 13,
    fontFamily: "Cairo-Regular",
    color: "#6b7280",
    marginTop: 4,
    textAlign: "right",
  },
  inlineLoader: {
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: 12,
  },
  loaderText: {
    marginRight: 8,
    fontFamily: "Cairo-Regular",
    color: "#374151",
  },
  dashedButton: {
    borderWidth: 2,
    borderStyle: "dashed",
    borderColor: "#d1d5db",
    borderRadius: 16,
    paddingVertical: 12,
    alignItems: "center",
    justifyContent: "center",
    flexDirection: "row",
    marginTop: 12,
  },
  dashedButtonText: {
    fontFamily: "Cairo-SemiBold",
    color: "#4b5563",
    fontSize: 15,
  },
  emptyState: {
    alignItems: "center",
    paddingVertical: 24,
    paddingHorizontal: 16,
    backgroundColor: "#f9fafb",
    borderRadius: 20,
    borderWidth: 1,
    borderColor: "#f3f4f6",
  },
  emptyTitle: {
    marginTop: 12,
    fontFamily: "Cairo-Bold",
    fontSize: 18,
    color: "#111827",
    textAlign: "center",
  },
  emptySubtitle: {
    marginTop: 4,
    fontFamily: "Cairo-Regular",
    fontSize: 14,
    color: "#6b7280",
    textAlign: "center",
  },
  primaryLinkButton: {
    marginTop: 16,
    backgroundColor: "#16a34a",
    paddingVertical: 12,
    paddingHorizontal: 28,
    borderRadius: 14,
  },
  primaryLinkText: {
    color: "#fff",
    fontFamily: "Cairo-Bold",
    fontSize: 16,
    textAlign: "center",
  },
  textButton: {
    marginTop: 10,
  },
  textButtonLabel: {
    color: "#2563eb",
    fontFamily: "Cairo-SemiBold",
    fontSize: 14,
    textAlign: "center",
  },
  summaryPill: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    backgroundColor: "#f0fdf4",
    borderRadius: 18,
    paddingVertical: 12,
    paddingHorizontal: 16,
    marginBottom: 16,
  },
  summaryLabel: {
    fontFamily: "Cairo-Regular",
    fontSize: 13,
    color: "#6b7280",
  },
  summaryValue: {
    fontFamily: "Cairo-Bold",
    fontSize: 16,
    color: "#065f46",
  },
  summaryGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    justifyContent: "space-between",
  },
  summaryItem: {
    width: "48%",
    backgroundColor: "#f9fafb",
    borderRadius: 16,
    padding: 12,
    marginBottom: 12,
  },
  summaryValueDark: {
    marginTop: 6,
    fontFamily: "Cairo-Bold",
    color: "#0f172a",
    fontSize: 15,
  },
  stepContent: {
    paddingBottom: 8,
  },
  fieldBlock: {
    marginBottom: 16,
  },
  inputLabel: {
    fontFamily: "Cairo-SemiBold",
    fontSize: 14,
    color: "#374151",
    marginBottom: 6,
    textAlign: "right",
  },
  textInput: {
    borderWidth: 1,
    borderColor: "#e5e7eb",
    borderRadius: 16,
    backgroundColor: "#f9fafb",
    paddingVertical: 12,
    paddingHorizontal: 14,
    fontFamily: "Cairo-Regular",
    color: "#111827",
    textAlign: "right",
  },
  textArea: {
    minHeight: 110,
    textAlignVertical: "top",
  },
  priceRow: {
    flexDirection: "row",
    justifyContent: "space-between",
  },
  flexInput: {
    flex: 1,
  },
  flexInputSpacer: {
    marginLeft: 12,
  },
  helperText: {
    marginTop: 6,
    fontSize: 12,
    fontFamily: "Cairo-Regular",
    color: "#6b7280",
    textAlign: "right",
  },
  uploaderContainer: {
    borderWidth: 1,
    borderColor: "#e5e7eb",
    borderRadius: 18,
    padding: 12,
    backgroundColor: "#fff",
  },
  dateButton: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    borderWidth: 1,
    borderColor: "#d1d5db",
    borderRadius: 16,
    backgroundColor: "#f9fafb",
    paddingVertical: 12,
    paddingHorizontal: 14,
  },
  dateButtonAction: {
    fontFamily: "Cairo-SemiBold",
    color: "#047857",
  },
  dateButtonText: {
    fontFamily: "Cairo-Regular",
    color: "#111827",
  },
  dateButtonError: {
    borderColor: "#dc2626",
    backgroundColor: "#fef2f2",
  },
  inputError: {
    borderColor: "#dc2626",
    backgroundColor: "#fef2f2",
  },
  errorMessage: {
    marginTop: 6,
    fontSize: 12,
    fontFamily: "Cairo-Regular",
    color: "#dc2626",
    textAlign: "right",
  },
  navBar: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 16,
    paddingVertical: 16,
    backgroundColor: "#fff",
    borderTopWidth: 1,
    borderTopColor: "#e5e7eb",
  },
  secondaryButton: {
    flex: 1,
    paddingVertical: 14,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: "#d1d5db",
    backgroundColor: "#fff",
    alignItems: "center",
    justifyContent: "center",
  },
  secondaryButtonText: {
    fontFamily: "Cairo-SemiBold",
    color: "#374151",
    fontSize: 16,
  },
  primaryButtonWrapper: {
    flex: 2,
  },
  primaryButtonWithMargin: {
    marginLeft: 12,
  },
  primaryButton: {
    borderRadius: 16,
    paddingVertical: 14,
    alignItems: "center",
    justifyContent: "center",
  },
  primaryButtonContent: {
    flexDirection: "row",
    alignItems: "center",
  },
  primaryButtonText: {
    fontFamily: "Cairo-Bold",
    color: "#fff",
    fontSize: 16,
  },
  primaryButtonTextSpacing: {
    marginLeft: 8,
  },
  primaryButtonDisabled: {
    opacity: 0.6,
  },
  errorToast: {
    position: "absolute",
    left: 20,
    right: 20,
    bottom: 100,
    backgroundColor: "#fef2f2",
    borderRadius: 16,
    borderWidth: 1,
    borderColor: "#fecaca",
    paddingVertical: 12,
    paddingHorizontal: 16,
    flexDirection: "row",
    alignItems: "center",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.15,
    shadowRadius: 12,
    elevation: 6,
  },
  errorText: {
    flex: 1,
    fontFamily: "Cairo-Regular",
    color: "#b91c1c",
    textAlign: "right",
  },
  errorClose: {
    padding: 8,
  },
});