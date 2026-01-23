import {
  completeRegistrationStep4,
  deleteRegistrationDocument,
  listRegistrationDocuments,
  uploadRegistrationDocument,
} from "@/services/registration";
import {
  getRegistrationId,
  getSelectedRole,
} from "@/storage/registration-storage";
import type { UserRole } from "@/types/registration";
import { Ionicons } from "@expo/vector-icons";
import DateTimePicker from "@react-native-community/datetimepicker";
import * as ImagePicker from "expo-image-picker";
import { router, Stack } from "expo-router";
import { useCallback, useEffect, useMemo, useState } from "react";
import {
  ActivityIndicator,
  Alert,
  Image,
  KeyboardAvoidingView,
  Modal,
  Platform,
  Pressable,
  ScrollView,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";

type DocTypeDef = {
  id: number;
  label: string;
  labelAr: string;
  optional?: boolean;
};

const roleDocMap: Record<UserRole, DocTypeDef[]> = {
  farmer: [
    {
      id: 1,
      label: "National ID Photo",
      labelAr: "هوية شخصية",
      optional: true,
    },
    {
      id: 2,
      label: "Policy Agreement",
      labelAr: "اتفاقية السياسة",
      optional: true,
    },
    {
      id: 3,
      label: "Payout Method Proof",
      labelAr: "إثبات طريقة الدفع",
      optional: true,
    },
  ],
  trader: [
    {
      id: 10,
      label: "Commercial License Photo",
      labelAr: "صورة الترخيص التجاري",
    },
    {
      id: 11,
      label: "Commercial License Number",
      labelAr: "رقم الترخيص التجاري",
    },
    { id: 12, label: "Tax Number", labelAr: "الرقم الضريبي" },
  ],
  transporter: [
    { id: 20, label: "Company License", labelAr: "ترخيص الشركة" },
    { id: 21, label: "Driver License", labelAr: "رخصة القيادة" },
  ],
};

export default function DocumentsScreen() {
  const [registrationId, setRegistrationId] = useState<string | null>(null);
  const [role, setRole] = useState<UserRole | null>(null);

  // Upload Modal State
  const [showUploadModal, setShowUploadModal] = useState(false);
  const [activeDocType, setActiveDocType] = useState<DocTypeDef | null>(null);

  // Form State
  const [numberText, setNumberText] = useState("");
  const [issuedBy, setIssuedBy] = useState("");
  const [expiryDate, setExpiryDate] = useState("");
  const [file, setFile] = useState<{
    uri: string;
    name: string;
    type: string;
  } | null>(null);

  const [loading, setLoading] = useState(false);
  const [documents, setDocuments] = useState<any[]>([]);
  const [showDatePicker, setShowDatePicker] = useState(false);

  useEffect(() => {
    getRegistrationId().then(setRegistrationId);
    getSelectedRole().then(setRole);
  }, []);

  const fetchDocuments = useCallback(async () => {
    if (!registrationId) return;
    try {
      const res = await listRegistrationDocuments(registrationId);
      if (res?.success && Array.isArray(res.data)) {
        setDocuments(res.data);
      }
    } catch { }
  }, [registrationId]);

  useEffect(() => {
    if (!registrationId) return;
    fetchDocuments();
  }, [registrationId, fetchDocuments]);

  const docsForRole = useMemo(() => (role ? roleDocMap[role] : []), [role]);

  // Create a map of uploaded docTypes for easy lookup
  const uploadedDocsMap = useMemo(() => {
    const map = new Map<number, any>();
    documents.forEach((doc) => {
      if (doc.docType) {
        map.set(doc.docType, doc);
      }
    });
    return map;
  }, [documents]);

  const initiateUpload = (docType: DocTypeDef) => {
    setActiveDocType(docType);
    setNumberText("");
    setIssuedBy("");
    setExpiryDate("");
    setFile(null);
    setShowUploadModal(true);
  };

  const pickImage = async () => {
    const res = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      quality: 0.8,
    });
    if (!res.canceled && res.assets?.length) {
      const asset = res.assets[0];
      setFile({
        uri: asset.uri,
        name: asset.fileName || `upload.${asset.type || "jpg"}`,
        type: asset.mimeType || "image/jpeg",
      });
    }
  };

  const takePhoto = async () => {
    const res = await ImagePicker.launchCameraAsync({ quality: 0.8 });
    if (!res.canceled && res.assets?.length) {
      const asset = res.assets[0];
      setFile({
        uri: asset.uri,
        name: asset.fileName || "photo.jpg",
        type: asset.mimeType || "image/jpeg",
      });
    }
  };

  const onUpload = async () => {
    if (!registrationId || !activeDocType || !file) {
      Alert.alert("خطأ", "الرجاء رفع ملف");
      return;
    }

    if (expiryDate === "") {
      Alert.alert("خطأ", "الرجاء إدخال تاريخ الانتهاء");
      return;
    }

    setLoading(true);
    try {
      const res = await uploadRegistrationDocument({
        registrationId,
        docType: activeDocType.id,
        number: numberText || undefined,
        issuedBy: issuedBy || undefined,
        expiryDate: expiryDate || undefined,
        file,
      });
      if (res.success) {
        Alert.alert("تم الرفع", "تم رفع المستند بنجاح");
        setShowUploadModal(false);
        fetchDocuments();
      }
    } catch {
      Alert.alert("خطأ", "فشل رفع المستند");
    } finally {
      setLoading(false);
    }
  };

  const onDelete = async (id: number) => {
    if (!registrationId) return;
    Alert.alert(
      "تأكيد الحذف",
      "هل أنت متأكد من حذف هذا المستند؟",
      [
        { text: "إلغاء", style: "cancel" },
        {
          text: "حذف",
          style: "destructive",
          onPress: async () => {
            try {
              await deleteRegistrationDocument(registrationId, id);
              fetchDocuments();
            } catch { }
          }
        }
      ]
    );
  };

  const onChangeDate = (event: any, selectedDate?: Date) => {
    setShowDatePicker(false);
    if (selectedDate) {
      const formatted = selectedDate.toISOString().split("T")[0];
      setExpiryDate(formatted);
    }
  };

  const onComplete = async () => {
    if (!registrationId) return;

    // Check mandatory docs
    const missingMandatory = docsForRole.filter(doc => !doc.optional && !uploadedDocsMap.has(doc.id));

    if (missingMandatory.length > 0) {
      Alert.alert("تنبيه", "الرجاء رفع جميع المستندات المطلوبة");
      return;
    }

    try {
      await completeRegistrationStep4(registrationId);
      router.replace("/registration/payout");
    } catch (e: any) {
      Alert.alert("خطأ", e?.message || "فشل إكمال الخطوة");
    }
  };

  const onSkip = () => {
    // Check if mandatory docs are missing before allowing skip? 
    // Usually "Skip" implies skipping optional steps, but if there are mandatory ones...
    // The original code allowed skip regardless? No, original code had an "UploadDOC" check on "Next".
    // "Skip" button calls router.replace directly.
    // I'll assume Skip is only allowed if no mandatory docs are missing, OR if the business logic allows it.
    // Given the context, "Skip" usually means "Do this later". 
    // But wait, the original "Next" button logic was: if UploadDOC (something uploaded), call API. If not, Alert.
    // The "Skip" button was separate. I'll keep "Skip" as is (maybe for purely optional flows).
    router.replace("/registration/payout");
  };

  if (!role) {
    return (
      <View className="flex-1 justify-center items-center bg-white">
        <ActivityIndicator size="large" color="#065f46" />
      </View>
    );
  }

  return (
    <>
      <Stack.Screen options={{ headerShown: false }} />
      <KeyboardAvoidingView
        className="flex-1 bg-white"
        behavior={Platform.OS === "ios" ? "padding" : undefined}
      >
        <View className="flex-1">
          {/* Header */}
          <View className="px-6 pt-12 pb-4 bg-white border-b border-gray-100">
            <View className="flex-row-reverse justify-between items-center">
              <TouchableOpacity onPress={() => router.back()}>
                <Ionicons name="arrow-forward" size={24} color="#000" />
              </TouchableOpacity>
              <Text
                className="text-xl font-bold text-gray-900"
                style={{ fontFamily: "Cairo-Bold" }}
              >
                المستندات المطلوبة
              </Text>
              <View style={{ width: 24 }} />
            </View>
          </View>

          <ScrollView className="flex-1" contentContainerStyle={{ padding: 24 }}>
            <Text
              className="mb-6 text-right text-gray-600"
              style={{ fontFamily: "Cairo-Regular" }}
            >
              الرجاء رفع المستندات التالية لإكمال عملية التسجيل
            </Text>

            <View className="gap-4">
              {docsForRole.map((doc) => {
                const uploadedDoc = uploadedDocsMap.get(doc.id);
                const isUploaded = !!uploadedDoc;

                return (
                  <View
                    key={doc.id}
                    className={`border rounded-xl p-4 ${isUploaded ? "bg-green-50 border-green-200" : "bg-white border-gray-200"
                      }`}
                  >
                    <View className="flex-row-reverse justify-between items-center">
                      <View className="flex-row-reverse flex-1 gap-3 items-center">
                        <View
                          className={`w-10 h-10 rounded-full items-center justify-center ${isUploaded ? "bg-green-100" : "bg-gray-100"
                            }`}
                        >
                          <Ionicons
                            name={isUploaded ? "checkmark" : "document-text-outline"}
                            size={20}
                            color={isUploaded ? "#065f46" : "#6B7280"}
                          />
                        </View>
                        <View>
                          <Text
                            className="text-base font-bold text-right"
                            style={{ fontFamily: "Cairo-SemiBold" }}
                          >
                            {doc.labelAr}
                          </Text>
                          {doc.optional && (
                            <Text
                              className="text-xs text-right text-gray-500"
                              style={{ fontFamily: "Cairo-Regular" }}
                            >
                              (اختياري)
                            </Text>
                          )}
                        </View>
                      </View>

                      {isUploaded ? (
                        <TouchableOpacity
                          onPress={() => onDelete(uploadedDoc.documentId || uploadedDoc.id)}
                          className="p-2 bg-white rounded-lg border border-red-200"
                        >
                          <Ionicons name="trash-outline" size={20} color="#DC2626" />
                        </TouchableOpacity>
                      ) : (
                        <TouchableOpacity
                          onPress={() => initiateUpload(doc)}
                          className="px-4 py-2 bg-green-700 rounded-lg"
                        >
                          <Text
                            className="text-sm font-bold text-white"
                            style={{ fontFamily: "Cairo-SemiBold" }}
                          >
                            رفع
                          </Text>
                        </TouchableOpacity>
                      )}
                    </View>

                    {isUploaded && uploadedDoc.fileUrl && (
                      <View className="items-end mt-3">
                        <Text className="mb-1 text-xs text-gray-500" style={{ fontFamily: "Cairo-Regular" }}>تم الرفع</Text>
                      </View>
                    )}
                  </View>
                );
              })}
            </View>
          </ScrollView>

          {/* Footer Buttons */}
          <View className="gap-3 p-6 bg-white border-t border-gray-100">
            <TouchableOpacity
              className={`py-4 rounded-xl ${loading ? 'bg-gray-400' : 'bg-green-700'}`}
              onPress={onComplete}
              disabled={loading}
            >
              <Text
                className="text-lg font-bold text-center text-white"
                style={{ fontFamily: "Cairo-SemiBold" }}
              >
                التالي
              </Text>
            </TouchableOpacity>

            {docsForRole.every(d => d.optional) && (
              <TouchableOpacity
                className="py-4 rounded-xl border border-gray-300"
                onPress={onSkip}
              >
                <Text
                  className="text-lg font-bold text-center text-gray-700"
                  style={{ fontFamily: "Cairo-SemiBold" }}
                >
                  تخطي
                </Text>
              </TouchableOpacity>
            )}

          </View>
        </View>

        {/* Upload Modal */}
        <Modal
          visible={showUploadModal}
          animationType="slide"
          presentationStyle="pageSheet"
          onRequestClose={() => setShowUploadModal(false)}
        >
          <View className="flex-1 bg-white">
            <View className="flex-row-reverse justify-between items-center px-6 pt-4 pb-4 border-b border-gray-100">
              <Text className="text-lg font-bold" style={{ fontFamily: "Cairo-Bold" }}>
                {activeDocType?.labelAr}
              </Text>
              <TouchableOpacity onPress={() => setShowUploadModal(false)}>
                <Ionicons name="close" size={28} color="#000" />
              </TouchableOpacity>
            </View>

            <ScrollView className="flex-1 p-6">
              {/* Form Fields */}
              <View className="mb-4">
                <Text className="mb-2 font-bold text-right" style={{ fontFamily: "Cairo-SemiBold" }}>
                  رقم المستند
                </Text>
                <TextInput
                  value={numberText}
                  onChangeText={setNumberText}
                  className="p-4 text-right bg-white rounded-lg border border-gray-300"
                  placeholder="أدخل الرقم"
                  style={{ fontFamily: "Cairo-Regular" }}
                />
              </View>

              <View className="mb-4">
                <Text className="mb-2 font-bold text-right" style={{ fontFamily: "Cairo-SemiBold" }}>
                  جهة الإصدار
                </Text>
                <TextInput
                  value={issuedBy}
                  onChangeText={setIssuedBy}
                  className="p-4 text-right bg-white rounded-lg border border-gray-300"
                  placeholder="أدخل جهة الإصدار"
                  style={{ fontFamily: "Cairo-Regular" }}
                />
              </View>

              <View className="mb-6">
                <Text className="mb-2 font-bold text-right" style={{ fontFamily: "Cairo-SemiBold" }}>
                  تاريخ الانتهاء
                </Text>
                <Pressable onPress={() => setShowDatePicker(true)}>
                  <View className="flex-row-reverse justify-between items-center p-4 bg-white rounded-lg border border-gray-300">
                    <Text style={{ fontFamily: "Cairo-Regular" }} className={expiryDate ? "text-black" : "text-gray-400"}>
                      {expiryDate || "YYYY-MM-DD"}
                    </Text>
                    <Ionicons name="calendar-outline" size={20} color="#6B7280" />
                  </View>
                </Pressable>
              </View>

              {showDatePicker && (
                <DateTimePicker
                  value={expiryDate ? new Date(expiryDate) : new Date()}
                  mode="date"
                  display={Platform.OS === "ios" ? "spinner" : "default"}
                  onChange={onChangeDate}
                />
              )}

              {/* File Picker */}
              <View className="mb-8">
                <Text className="mb-3 font-bold text-right" style={{ fontFamily: "Cairo-SemiBold" }}>
                  صورة المستند
                </Text>

                {file ? (
                  <View className="relative items-center p-4 rounded-lg border">
                    <Image source={{ uri: file.uri }} className="mb-4 w-full h-48 rounded-lg" resizeMode="contain" />
                    <TouchableOpacity
                      onPress={() => setFile(null)}
                      className="absolute top-2 right-2 p-2 bg-red-100 rounded-full"
                    >
                      <Ionicons name="trash" size={20} color="#DC2626" />
                    </TouchableOpacity>
                    <Text style={{ fontFamily: "Cairo-Regular" }}>{file.name}</Text>
                  </View>
                ) : (
                  <View className="flex-row gap-3">
                    <TouchableOpacity
                      onPress={pickImage}
                      className="flex-1 justify-center items-center p-6 bg-gray-50 rounded-xl border border-gray-300 border-dashed"
                    >
                      <Ionicons name="image-outline" size={32} color="#065f46" />
                      <Text className="mt-2 text-green-800" style={{ fontFamily: "Cairo-SemiBold" }}>معرض الصور</Text>
                    </TouchableOpacity>
                    <TouchableOpacity
                      onPress={takePhoto}
                      className="flex-1 justify-center items-center p-6 bg-gray-50 rounded-xl border border-gray-300 border-dashed"
                    >
                      <Ionicons name="camera-outline" size={32} color="#065f46" />
                      <Text className="mt-2 text-green-800" style={{ fontFamily: "Cairo-SemiBold" }}>التقاط صورة</Text>
                    </TouchableOpacity>
                  </View>
                )}
              </View>

            </ScrollView>

            <View className="p-6 border-t border-gray-100">
              <TouchableOpacity
                className={`py-4 rounded-xl flex-row justify-center items-center ${loading ? 'bg-gray-400' : 'bg-green-700'}`}
                onPress={onUpload}
                disabled={loading}
              >
                {loading && <ActivityIndicator color="white" size="small" className="mr-2" />}
                <Text className="text-lg font-bold text-white" style={{ fontFamily: "Cairo-SemiBold" }}>
                  تأكيد ورفع
                </Text>
              </TouchableOpacity>
            </View>
          </View>
        </Modal>

      </KeyboardAvoidingView>
    </>
  );
}
