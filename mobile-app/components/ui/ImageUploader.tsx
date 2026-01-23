/**
 * ImageUploader Component
 * 
 * A reusable component for uploading images to the server.
 * Supports selecting images from gallery or camera, previewing selected images,
 * and automatically uploading them to get URLs.
 * 
 * @example
 * ```tsx
 * <ImageUploader
 *   maxImages={5}
 *   autoUpload={true}
 *   onImagesUploaded={(urls) => {
 *     console.log('Uploaded image URLs:', urls);
 *     // Use the URLs in your form or API call
 *   }}
 * />
 * ```
 */

import { uploadImages, type ImageFile } from '@/services/image';
import { Ionicons } from '@expo/vector-icons';
import * as ImagePicker from 'expo-image-picker';
import React, { useState } from 'react';
import {
    ActivityIndicator,
    Alert,
    Image,
    Pressable,
    ScrollView,
    StyleSheet,
    Text,
    TouchableOpacity,
    View,
} from 'react-native';

export interface ImageUploaderProps {
    /**
     * Callback function that receives an array of image URLs after successful upload
     */
    onImagesUploaded?: (urls: string[]) => void;

    /**
     * Maximum number of images that can be selected
     * @default 10
     */
    maxImages?: number;

    /**
     * Whether to automatically upload images when selected
     * @default true
     */
    autoUpload?: boolean;

    /**
     * Custom label for the upload button
     */
    buttonLabel?: string;

    /**
     * Whether to allow multiple image selection
     * @default true
     */
    allowsMultipleSelection?: boolean;

    /**
     * Initial image URLs to display (for editing existing images)
     */
    initialImages?: string[];

    /**
     * Callback when images are selected (before upload)
     */
    onImagesSelected?: (files: ImageFile[]) => void;
}

export const ImageUploader: React.FC<ImageUploaderProps> = ({
    onImagesUploaded,
    maxImages = 10,
    autoUpload = true,
    buttonLabel = 'إضافة صور',
    allowsMultipleSelection = true,
    initialImages = [],
    onImagesSelected,
}) => {
    const [selectedFiles, setSelectedFiles] = useState<ImageFile[]>([]);
    const [uploadedUrls, setUploadedUrls] = useState<string[]>(initialImages);
    const [isUploading, setIsUploading] = useState(false);

    const requestPermissions = async () => {
        const { status: cameraStatus } = await ImagePicker.requestCameraPermissionsAsync();
        const { status: libraryStatus } = await ImagePicker.requestMediaLibraryPermissionsAsync();

        if (cameraStatus !== 'granted' || libraryStatus !== 'granted') {
            Alert.alert(
                'الإذن مطلوب',
                'نحتاج إلى إذن للوصول إلى الكاميرا ومعرض الصور',
                [{ text: 'حسناً' }]
            );
            return false;
        }
        return true;
    };

    const pickImages = async () => {
        const hasPermission = await requestPermissions();
        if (!hasPermission) return;

        try {
            const result = await ImagePicker.launchImageLibraryAsync({
                mediaTypes: ImagePicker.MediaTypeOptions.Images,
                allowsMultipleSelection: allowsMultipleSelection && maxImages > 1,
                quality: 0.8,
                selectionLimit: maxImages - (selectedFiles.length + uploadedUrls.length),
            });

            if (!result.canceled && result.assets?.length) {
                const newFiles: ImageFile[] = result.assets.map((asset) => ({
                    uri: asset.uri,
                    name: asset.fileName || `image_${Date.now()}.${asset.type || 'jpg'}`,
                    type: asset.mimeType || 'image/jpeg',
                }));

                const updatedFiles = [...selectedFiles, ...newFiles].slice(0, maxImages - uploadedUrls.length);
                setSelectedFiles(updatedFiles);

                if (onImagesSelected) {
                    onImagesSelected(updatedFiles);
                }

                if (autoUpload) {
                    await handleUpload(updatedFiles);
                }
            }
        } catch (error: any) {
            Alert.alert('خطأ', 'فشل اختيار الصور: ' + (error.message || 'خطأ غير معروف'));
        }
    };

    const takePhoto = async () => {
        const hasPermission = await requestPermissions();
        if (!hasPermission) return;

        try {
            const result = await ImagePicker.launchCameraAsync({
                mediaTypes: ImagePicker.MediaTypeOptions.Images,
                quality: 0.8,
            });

            if (!result.canceled && result.assets?.length) {
                const newFile: ImageFile = {
                    uri: result.assets[0].uri,
                    name: result.assets[0].fileName || `photo_${Date.now()}.jpg`,
                    type: result.assets[0].mimeType || 'image/jpeg',
                };

                const updatedFiles = [...selectedFiles, newFile].slice(0, maxImages - uploadedUrls.length);
                setSelectedFiles(updatedFiles);

                if (onImagesSelected) {
                    onImagesSelected(updatedFiles);
                }

                if (autoUpload) {
                    await handleUpload(updatedFiles);
                }
            }
        } catch (error: any) {
            Alert.alert('خطأ', 'فشل التقاط الصورة: ' + (error.message || 'خطأ غير معروف'));
        }
    };

    const handleUpload = async (filesToUpload: ImageFile[] = selectedFiles) => {
        if (filesToUpload.length === 0) {
            Alert.alert('تنبيه', 'لم يتم اختيار أي صور');
            return;
        }

        setIsUploading(true);

        try {
            const urls = await uploadImages(filesToUpload);

            if (urls.length > 0) {
                const allUrls = [...uploadedUrls, ...urls];
                setUploadedUrls(allUrls);
                setSelectedFiles([]);

                if (onImagesUploaded) {
                    onImagesUploaded(allUrls);
                }
            } else {
                Alert.alert('خطأ', 'فشل رفع الصور');
            }
        } catch (error: any) {
            Alert.alert('خطأ', 'فشل رفع الصور: ' + (error.message || 'خطأ غير معروف'));
        } finally {
            setIsUploading(false);
        }
    };

    const removeSelectedImage = (index: number) => {
        const updated = selectedFiles.filter((_, i) => i !== index);
        setSelectedFiles(updated);
        if (onImagesSelected) {
            onImagesSelected(updated);
        }
    };

    const removeUploadedImage = (index: number) => {
        const updated = uploadedUrls.filter((_, i) => i !== index);
        setUploadedUrls(updated);
        if (onImagesUploaded) {
            onImagesUploaded(updated);
        }
    };

    const showImageSourceOptions = () => {
        Alert.alert(
            'اختر مصدر الصورة',
            '',
            [
                { text: 'إلغاء', style: 'cancel' },
                { text: 'الكاميرا', onPress: takePhoto },
                { text: 'المعرض', onPress: pickImages },
            ],
            { cancelable: true }
        );
    };

    const totalImages = selectedFiles.length + uploadedUrls.length;
    const canAddMore = totalImages < maxImages;

    return (
        <View style={styles.container}>
            {/* Header / Stats */}
            <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 }}>
                <Text style={{ fontFamily: 'Cairo-Bold', fontSize: 14, color: '#374151', textAlign: 'left' }}>
                    صور مرفقة
                </Text>
                <Text style={{ fontFamily: 'Cairo-Regular', fontSize: 12, color: '#6b7280' }}>
                    {totalImages} / {maxImages}
                </Text>
            </View>

            {/* Empty State */}
            {totalImages === 0 && (
                <Pressable
                    onPress={showImageSourceOptions}
                    disabled={isUploading}
                    style={{
                        borderWidth: 2,
                        borderColor: '#e5e7eb',
                        borderStyle: 'dashed',
                        borderRadius: 12,
                        height: 120,
                        justifyContent: 'center',
                        alignItems: 'center',
                        backgroundColor: '#f9fafb',
                        marginBottom: 16
                    }}
                >
                    <View style={{ width: 48, height: 48, borderRadius: 24, backgroundColor: '#eff6ff', justifyContent: 'center', alignItems: 'center', marginBottom: 8 }}>
                        <Ionicons name="images" size={24} color="#3b82f6" />
                    </View>
                    <Text style={{ fontFamily: 'Cairo-SemiBold', color: '#4b5563', marginBottom: 4 }}>
                        {buttonLabel}
                    </Text>
                    <Text style={{ fontFamily: 'Cairo-Regular', color: '#9ca3af', fontSize: 12 }}>
                        اضغط لفتح المعرض أو الكاميرا
                    </Text>
                </Pressable>
            )}

            {/* Images Grid/List */}
            {totalImages > 0 && (
                <ScrollView
                    horizontal
                    showsHorizontalScrollIndicator={false}
                    contentContainerStyle={{ paddingRight: 16, gap: 12 }}
                    style={{ marginBottom: 16 }}
                >
                    {/* Add More Button (as first item if space available) */}
                    {canAddMore && (
                        <Pressable
                            onPress={showImageSourceOptions}
                            disabled={isUploading}
                            style={{
                                width: 100,
                                height: 100,
                                borderRadius: 12,
                                borderWidth: 2,
                                borderColor: '#e5e7eb',
                                borderStyle: 'dashed',
                                justifyContent: 'center',
                                alignItems: 'center',
                                backgroundColor: '#f9fafb',
                            }}
                        >
                            <Ionicons name="add" size={32} color="#9ca3af" />
                            <Text style={{ fontFamily: 'Cairo-Medium', fontSize: 12, color: '#6b7280', marginTop: 4 }}>إضافة</Text>
                        </Pressable>
                    )}

                    {/* Uploaded Images */}
                    {uploadedUrls.map((url, index) => (
                        <View key={`uploaded-${index}`} style={styles.imageWrapper}>
                            <Image source={{ uri: url }} style={styles.image} />
                            <Pressable
                                style={styles.removeButton}
                                onPress={() => removeUploadedImage(index)}
                            >
                                <View style={{ backgroundColor: 'white', borderRadius: 10 }}>
                                    <Ionicons name="close-circle" size={22} color="#ef4444" />
                                </View>
                            </Pressable>
                            <View style={styles.statusBadge}>
                                <Ionicons name="checkmark-circle" size={14} color="#22c55e" />
                            </View>
                        </View>
                    ))}

                    {/* Selected Images (Pending Upload) */}
                    {selectedFiles.map((file, index) => (
                        <View key={`selected-${index}`} style={styles.imageWrapper}>
                            <Image source={{ uri: file.uri }} style={styles.image} />
                            {!autoUpload && (
                                <Pressable
                                    style={styles.removeButton}
                                    onPress={() => removeSelectedImage(index)}
                                >
                                    <View style={{ backgroundColor: 'white', borderRadius: 10 }}>
                                        <Ionicons name="close-circle" size={22} color="#ef4444" />
                                    </View>
                                </Pressable>
                            )}

                            {/* Uploading Overlay */}
                            {(isUploading || autoUpload) && (
                                <View style={styles.uploadingOverlay}>
                                    <ActivityIndicator size="small" color="#fff" />
                                </View>
                            )}
                        </View>
                    ))}
                </ScrollView>
            )}

            {/* Manual Upload Button (only if autoUpload is false) */}
            {!autoUpload && selectedFiles.length > 0 && (
                <TouchableOpacity
                    style={[styles.button, styles.uploadButton]}
                    onPress={() => handleUpload()}
                    disabled={isUploading}
                >
                    {isUploading ? (
                        <ActivityIndicator size="small" color="#fff" />
                    ) : (
                        <>
                            <Ionicons name="cloud-upload-outline" size={20} color="#fff" style={styles.buttonIcon} />
                            <Text style={styles.buttonText}>رفع الصور ({selectedFiles.length})</Text>
                        </>
                    )}
                </TouchableOpacity>
            )}
        </View>
    );
};

const styles = StyleSheet.create({
    container: {
        width: '100%',
    },
    imageWrapper: {
        position: 'relative',
        width: 100,
        height: 100,
        borderRadius: 12,
        overflow: 'hidden',
        backgroundColor: '#f3f4f6',
        borderWidth: 1,
        borderColor: '#e5e7eb',
    },
    image: {
        width: '100%',
        height: '100%',
        resizeMode: 'cover',
    },
    removeButton: {
        position: 'absolute',
        top: 4,
        right: 4,
        zIndex: 10,
    },
    statusBadge: {
        position: 'absolute',
        bottom: 4,
        right: 4,
        backgroundColor: 'rgba(255, 255, 255, 0.9)',
        borderRadius: 10,
        width: 20,
        height: 20,
        justifyContent: 'center',
        alignItems: 'center',
    },
    uploadingOverlay: {
        position: 'absolute',
        top: 0,
        left: 0,
        right: 0,
        bottom: 0,
        backgroundColor: 'rgba(0, 0, 0, 0.4)',
        justifyContent: 'center',
        alignItems: 'center',
    },
    button: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        paddingVertical: 12,
        paddingHorizontal: 20,
        borderRadius: 12,
        width: '100%',
        marginTop: 8,
    },
    uploadButton: {
        backgroundColor: '#16A34A', // Using app theme green
        shadowColor: '#16A34A',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.2,
        shadowRadius: 4,
        elevation: 2,
    },
    buttonIcon: {
        marginRight: 8,
    },
    buttonText: {
        color: '#fff',
        fontSize: 16,
        fontFamily: 'Cairo-Bold',
    },
});

export default ImageUploader;
