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
import { PDFCard } from '@/components/pdf';
import { COLORS, formatFileSize } from '@/utils/constants';

export default function MergeScreen() {
  const { files, pickPDF, removeFile, clearFiles, reorderFiles } = usePDFPicker();
  const { status, result, progress, process, share, reset } = usePDFMerger();
  const [draggedIndex, setDraggedIndex] = useState<number | null>(null);

  const handlePickPDF = async () => {
    await pickPDF(true);
  };

  const handleMerge = async () => {
    if (files.length < 2) {
      Alert.alert('Error', 'Please select at least 2 PDFs to merge');
      return;
    }

    const mergeResult = await process(files);
    
    if (mergeResult.success) {
      Alert.alert(
        'Success!',
        `PDFs merged successfully!\n\nOriginal: ${formatFileSize(mergeResult.originalSize || 0)}\nMerged: ${formatFileSize(mergeResult.compressedSize || 0)}`,
        [
          { text: 'Share', onPress: () => share() },
          { text: 'Done', onPress: () => reset() },
        ]
      );
    } else {
      Alert.alert('Error', mergeResult.error || 'Failed to merge PDFs');
    }
  };

  const handleClear = () => {
    clearFiles();
    reset();
  };

  const moveItem = (from: number, to: number) => {
    if (from === to) return;
    reorderFiles(from, to);
    setDraggedIndex(null);
  };

  if (status === 'processing') {
    return (
      <SafeAreaView style={styles.container}>
        <View style={styles.processingContainer}>
          <ActivityIndicator size="large" color={COLORS.primary} />
          <Text style={styles.processingText}>Merging PDFs...</Text>
          <Text style={styles.progressText}>{progress}%</Text>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container} edges={['bottom']}>
      <ScrollView style={styles.scrollView} contentContainerStyle={styles.content}>
        <View style={styles.header}>
          <Text style={styles.title}>Merge PDFs</Text>
          <Text style={styles.subtitle}>
            Select multiple PDFs and merge them into one
          </Text>
        </View>

        {files.length > 0 && (
          <View style={styles.filesSection}>
            <View style={styles.filesHeader}>
              <Text style={styles.filesCount}>{files.length} PDFs selected</Text>
              <TouchableOpacity onPress={handleClear}>
                <Text style={styles.clearButton}>Clear All</Text>
              </TouchableOpacity>
            </View>

            {files.map((file, index) => (
              <View key={file.id} style={styles.fileItemWrapper}>
                <TouchableOpacity
                  style={styles.dragHandle}
                  onPressIn={() => setDraggedIndex(index)}
                  onPressOut={() => {
                    if (draggedIndex !== null && draggedIndex !== index) {
                      moveItem(draggedIndex, index);
                    }
                  }}
                >
                  <FontAwesome name="bars" size={16} color={COLORS.textSecondary} />
                </TouchableOpacity>
                <View style={{ flex: 1 }}>
                  <PDFCard
                    file={file}
                    index={index}
                    onRemove={() => removeFile(file.id)}
                  />
                </View>
              </View>
            ))}
          </View>
        )}

        <TouchableOpacity style={styles.addButton} onPress={handlePickPDF}>
          <FontAwesome name="plus" size={20} color="#fff" />
          <Text style={styles.addButtonText}>Add PDFs</Text>
        </TouchableOpacity>

        {files.length >= 2 && (
          <TouchableOpacity style={styles.mergeButton} onPress={handleMerge}>
            <FontAwesome name="compress" size={20} color="#fff" />
            <Text style={styles.mergeButtonText}>Merge {files.length} PDFs</Text>
          </TouchableOpacity>
        )}

        <View style={styles.infoBox}>
          <FontAwesome name="info-circle" size={16} color={COLORS.textSecondary} />
          <Text style={styles.infoText}>
            Tap and drag to reorder PDFs. The order determines how they will be merged.
          </Text>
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
  filesSection: {
    marginBottom: 20,
  },
  filesHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  filesCount: {
    fontSize: 14,
    fontWeight: '600',
    color: COLORS.text,
  },
  clearButton: {
    fontSize: 14,
    color: COLORS.error,
    fontWeight: '500',
  },
  fileItemWrapper: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  dragHandle: {
    padding: 8,
    marginRight: 4,
  },
  addButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: COLORS.primary,
    paddingVertical: 16,
    borderRadius: 12,
    marginBottom: 12,
    gap: 8,
  },
  addButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
  },
  mergeButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: COLORS.success,
    paddingVertical: 16,
    borderRadius: 12,
    marginBottom: 20,
    gap: 8,
  },
  mergeButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
  },
  infoBox: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    backgroundColor: '#F0F9FF',
    padding: 16,
    borderRadius: 12,
    gap: 10,
  },
  infoText: {
    flex: 1,
    fontSize: 13,
    color: COLORS.textSecondary,
    lineHeight: 20,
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
  progressText: {
    fontSize: 14,
    color: COLORS.textSecondary,
    marginTop: 8,
  },
});
