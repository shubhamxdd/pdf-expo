import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
  ActivityIndicator,
  Alert,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { FontAwesome } from '@expo/vector-icons';
import { usePDFPicker, usePDFMerger } from '@/hooks';
import { PDFCard, CompressionOptions } from '@/components/pdf';
import { COLORS, formatFileSize, COMPRESSION_PRESETS } from '@/utils/constants';
import { compressPDF } from '@/services/pdf';
import { CompressionLevel, ProcessingResult } from '@/types/pdf';
import * as Sharing from 'expo-sharing';

export default function CompressScreen() {
  const { files, pickPDF, clearFiles, removeFile } = usePDFPicker();
  const [selectedLevel, setSelectedLevel] = useState<CompressionLevel | null>(null);
  const [isProcessing, setIsProcessing] = useState(false);
  const [result, setResult] = useState<ProcessingResult | null>(null);

  const handlePickPDF = async () => {
    await pickPDF(false);
    setResult(null);
  };

  const handleCompress = async () => {
    if (files.length === 0) {
      Alert.alert('Error', 'Please select a PDF to compress');
      return;
    }

    if (!selectedLevel) {
      Alert.alert('Error', 'Please select a compression level');
      return;
    }

    setIsProcessing(true);
    
    try {
      const compressResult = await compressPDF(files[0], selectedLevel);
      setResult(compressResult);

      if (compressResult.success) {
        const reduction = Math.round(
          ((compressResult.originalSize! - compressResult.compressedSize!) / compressResult.originalSize!) * 100
        );
        
        Alert.alert(
          'Compression Complete!',
          `File reduced by ${reduction}%\n\nOriginal: ${formatFileSize(compressResult.originalSize!)}\nCompressed: ${formatFileSize(compressResult.compressedSize!)}`,
          [
            {
              text: 'Share',
              onPress: async () => {
                if (compressResult.uri) {
                  await Sharing.shareAsync(compressResult.uri, {
                    mimeType: 'application/pdf',
                    dialogTitle: 'Share Compressed PDF',
                  });
                }
              },
            },
            { text: 'Done' },
          ]
        );
      } else {
        Alert.alert('Error', compressResult.error || 'Failed to compress PDF');
      }
    } catch (error) {
      Alert.alert('Error', 'An unexpected error occurred');
    } finally {
      setIsProcessing(false);
    }
  };

  const handleClear = () => {
    clearFiles();
    setSelectedLevel(null);
    setResult(null);
  };

  if (isProcessing) {
    return (
      <SafeAreaView style={styles.container}>
        <View style={styles.processingContainer}>
          <ActivityIndicator size="large" color={COLORS.primary} />
          <Text style={styles.processingText}>Compressing PDF...</Text>
          <Text style={styles.processingSubtext}>
            {selectedLevel && COMPRESSION_PRESETS[selectedLevel].label} quality
          </Text>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container} edges={['bottom']}>
      <ScrollView style={styles.scrollView} contentContainerStyle={styles.content}>
        <View style={styles.header}>
          <Text style={styles.title}>Compress PDF</Text>
          <Text style={styles.subtitle}>
            Reduce file size while maintaining quality
          </Text>
        </View>

        {files.length > 0 ? (
          <View style={styles.fileSection}>
            <View style={styles.fileHeader}>
              <Text style={styles.fileLabel}>Selected PDF</Text>
              <TouchableOpacity onPress={handleClear}>
                <Text style={styles.changeButton}>Change</Text>
              </TouchableOpacity>
            </View>
            <PDFCard file={files[0]} onRemove={() => removeFile(files[0].id)} />
          </View>
        ) : (
          <TouchableOpacity style={styles.selectButton} onPress={handlePickPDF}>
            <FontAwesome name="file-pdf-o" size={32} color={COLORS.primary} />
            <Text style={styles.selectButtonText}>Select PDF to Compress</Text>
            <Text style={styles.selectButtonSubtext}>
              Choose a PDF file from your device
            </Text>
          </TouchableOpacity>
        )}

        {files.length > 0 && (
          <>
            <CompressionOptions
              selected={selectedLevel}
              onSelect={setSelectedLevel}
              estimatedOriginalSize={files[0].size}
            />

            <TouchableOpacity
              style={[
                styles.compressButton,
                !selectedLevel && styles.compressButtonDisabled,
              ]}
              onPress={handleCompress}
              disabled={!selectedLevel}
            >
              <FontAwesome name="compress" size={20} color="#fff" />
              <Text style={styles.compressButtonText}>Compress PDF</Text>
            </TouchableOpacity>
          </>
        )}

        {result?.success && (
          <View style={styles.resultBox}>
            <FontAwesome name="check-circle" size={24} color={COLORS.success} />
            <View style={styles.resultContent}>
              <Text style={styles.resultTitle}>Compression Complete</Text>
              <Text style={styles.resultText}>
                Saved {formatFileSize((result.originalSize || 0) - (result.compressedSize || 0))}
              </Text>
            </View>
          </View>
        )}

        <View style={styles.tipsSection}>
          <Text style={styles.tipsTitle}>Compression Tips</Text>
          <View style={styles.tipItem}>
            <FontAwesome name="envelope" size={14} color={COLORS.textSecondary} />
            <Text style={styles.tipText}>Small - Best for email attachments</Text>
          </View>
          <View style={styles.tipItem}>
            <FontAwesome name="file-text" size={14} color={COLORS.textSecondary} />
            <Text style={styles.tipText}>Medium - Good for documents</Text>
          </View>
          <View style={styles.tipItem}>
            <FontAwesome name="picture-o" size={14} color={COLORS.textSecondary} />
            <Text style={styles.tipText}>High - Best for images in PDFs</Text>
          </View>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  scrollView: {
    flex: 1,
  },
  content: {
    padding: 20,
  },
  header: {
    marginBottom: 24,
  },
  title: {
    fontSize: 28,
    fontWeight: '700',
    color: COLORS.text,
    marginBottom: 8,
  },
  subtitle: {
    fontSize: 15,
    color: COLORS.textSecondary,
    lineHeight: 22,
  },
  selectButton: {
    backgroundColor: COLORS.surface,
    borderRadius: 16,
    padding: 32,
    alignItems: 'center',
    borderWidth: 2,
    borderColor: COLORS.border,
    borderStyle: 'dashed',
    marginBottom: 20,
  },
  selectButtonText: {
    fontSize: 16,
    fontWeight: '600',
    color: COLORS.text,
    marginTop: 12,
  },
  selectButtonSubtext: {
    fontSize: 13,
    color: COLORS.textSecondary,
    marginTop: 4,
  },
  fileSection: {
    marginBottom: 20,
  },
  fileHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  fileLabel: {
    fontSize: 14,
    fontWeight: '600',
    color: COLORS.text,
  },
  changeButton: {
    fontSize: 14,
    color: COLORS.primary,
    fontWeight: '500',
  },
  compressButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: COLORS.primary,
    paddingVertical: 16,
    borderRadius: 12,
    marginTop: 20,
    gap: 8,
  },
  compressButtonDisabled: {
    backgroundColor: COLORS.textSecondary,
  },
  compressButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
  },
  resultBox: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#F0FDF4',
    padding: 16,
    borderRadius: 12,
    marginTop: 20,
    gap: 12,
  },
  resultContent: {
    flex: 1,
  },
  resultTitle: {
    fontSize: 15,
    fontWeight: '600',
    color: COLORS.text,
  },
  resultText: {
    fontSize: 13,
    color: COLORS.success,
    marginTop: 2,
  },
  tipsSection: {
    marginTop: 24,
    padding: 16,
    backgroundColor: '#F8FAFC',
    borderRadius: 12,
  },
  tipsTitle: {
    fontSize: 14,
    fontWeight: '600',
    color: COLORS.text,
    marginBottom: 12,
  },
  tipItem: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 8,
    gap: 8,
  },
  tipText: {
    fontSize: 13,
    color: COLORS.textSecondary,
  },
  processingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  processingText: {
    fontSize: 18,
    fontWeight: '600',
    color: COLORS.text,
    marginTop: 16,
  },
  processingSubtext: {
    fontSize: 14,
    color: COLORS.textSecondary,
    marginTop: 4,
  },
});
