import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ActivityIndicator,
  Alert,
  KeyboardAvoidingView,
  Platform,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { FontAwesome } from '@expo/vector-icons';
import { usePDFPicker, usePDFExtractor } from '@/hooks';
import { PDFCard, TextViewer } from '@/components/pdf';
import { COLORS } from '@/utils/constants';

export default function ExtractScreen() {
  const { files, pickPDF, clearFiles, removeFile } = usePDFPicker();
  const {
    status,
    extractedText,
    extract,
    copyToClipboard,
    exportAsTxt,
    shareText,
    reset,
  } = usePDFExtractor();
  const [showViewer, setShowViewer] = useState(false);

  const handlePickPDF = async () => {
    await pickPDF(false);
    reset();
    setShowViewer(false);
  };

  const handleExtract = async () => {
    if (files.length === 0) {
      Alert.alert('Error', 'Please select a PDF');
      return;
    }

    const result = await extract(files[0].uri);

    if (result.success && result.text) {
      setShowViewer(true);
    } else {
      Alert.alert('Extraction Failed', result.error || 'Could not extract text from this PDF');
    }
  };

  const handleCopyAll = async () => {
    const success = await copyToClipboard();
    if (success) {
      Alert.alert('Copied!', 'Text copied to clipboard');
    }
  };

  const handleExport = async () => {
    if (files.length === 0) return;
    
    const result = await exportAsTxt(files[0].name);
    
    if (result.success) {
      Alert.alert('Exported!', 'Text saved as .txt file', [
        { text: 'Share', onPress: () => shareText() },
        { text: 'OK' },
      ]);
    } else {
      Alert.alert('Error', result.error || 'Failed to export');
    }
  };

  const handleClear = () => {
    clearFiles();
    reset();
    setShowViewer(false);
  };

  if (status === 'processing') {
    return (
      <SafeAreaView style={styles.container}>
        <View style={styles.processingContainer}>
          <ActivityIndicator size="large" color={COLORS.primary} />
          <Text style={styles.processingText}>Extracting text...</Text>
          <Text style={styles.processingSubtext}>
            This may take a moment for large PDFs
          </Text>
        </View>
      </SafeAreaView>
    );
  }

  if (showViewer && extractedText) {
    return (
      <SafeAreaView style={styles.container} edges={['bottom']}>
        <View style={styles.viewerHeader}>
          <TouchableOpacity
            onPress={() => setShowViewer(false)}
            style={styles.backButton}
          >
            <FontAwesome name="arrow-left" size={20} color={COLORS.text} />
          </TouchableOpacity>
          <Text style={styles.viewerTitle}>Extracted Text</Text>
          <View style={{ width: 40 }} />
        </View>
        <TextViewer
          text={extractedText}
          onCopyAll={handleCopyAll}
          onExport={handleExport}
        />
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container} edges={['bottom']}>
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        style={styles.flex}
      >
        <View style={styles.content}>
          <View style={styles.header}>
            <Text style={styles.title}>Extract Text</Text>
            <Text style={styles.subtitle}>
              Copy text from PDFs for easy sharing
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
              <Text style={styles.selectButtonText}>Select PDF</Text>
              <Text style={styles.selectButtonSubtext}>
                Choose a PDF to extract text from
              </Text>
            </TouchableOpacity>
          )}

          {files.length > 0 && (
            <TouchableOpacity style={styles.extractButton} onPress={handleExtract}>
              <FontAwesome name="file-text" size={20} color="#fff" />
              <Text style={styles.extractButtonText}>Extract Text</Text>
            </TouchableOpacity>
          )}

          <View style={styles.infoSection}>
            <Text style={styles.infoTitle}>How it works</Text>
            <View style={styles.infoItem}>
              <View style={styles.infoNumber}>
                <Text style={styles.infoNumberText}>1</Text>
              </View>
              <Text style={styles.infoText}>Select a PDF file from your device</Text>
            </View>
            <View style={styles.infoItem}>
              <View style={styles.infoNumber}>
                <Text style={styles.infoNumberText}>2</Text>
              </View>
              <Text style={styles.infoText}>Extract all text content from the PDF</Text>
            </View>
            <View style={styles.infoItem}>
              <View style={styles.infoNumber}>
                <Text style={styles.infoNumberText}>3</Text>
              </View>
              <Text style={styles.infoText}>Copy or export the text as needed</Text>
            </View>
          </View>

          <View style={styles.noteBox}>
            <FontAwesome name="exclamation-triangle" size={16} color={COLORS.warning} />
            <Text style={styles.noteText}>
              Scanned PDFs or images may not have extractable text. For best results, use PDFs with selectable text.
            </Text>
          </View>
        </View>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  flex: {
    flex: 1,
  },
  content: {
    flex: 1,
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
  extractButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: COLORS.primary,
    paddingVertical: 16,
    borderRadius: 12,
    gap: 8,
  },
  extractButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
  },
  infoSection: {
    marginTop: 32,
    marginBottom: 20,
  },
  infoTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: COLORS.text,
    marginBottom: 16,
  },
  infoItem: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
    gap: 12,
  },
  infoNumber: {
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: COLORS.primary,
    justifyContent: 'center',
    alignItems: 'center',
  },
  infoNumberText: {
    color: '#fff',
    fontSize: 14,
    fontWeight: '600',
  },
  infoText: {
    flex: 1,
    fontSize: 14,
    color: COLORS.textSecondary,
    lineHeight: 20,
  },
  noteBox: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    backgroundColor: '#FFFBEB',
    padding: 16,
    borderRadius: 12,
    gap: 10,
  },
  noteText: {
    flex: 1,
    fontSize: 13,
    color: COLORS.textSecondary,
    lineHeight: 20,
  },
  viewerHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border,
    backgroundColor: COLORS.surface,
  },
  backButton: {
    padding: 8,
  },
  viewerTitle: {
    fontSize: 17,
    fontWeight: '600',
    color: COLORS.text,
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
