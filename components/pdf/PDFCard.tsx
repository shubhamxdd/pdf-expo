import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { FontAwesome } from '@expo/vector-icons';
import { PDFFile } from '@/types/pdf';
import { COLORS, formatFileSize } from '@/utils/constants';

type Props = {
  file: PDFFile;
  index?: number;
  showDragHandle?: boolean;
  onRemove?: () => void;
  onPress?: () => void;
};

export const PDFCard: React.FC<Props> = ({
  file,
  index,
  showDragHandle = false,
  onRemove,
  onPress,
}) => {
  return (
    <TouchableOpacity
      style={styles.container}
      onPress={onPress}
      activeOpacity={onPress ? 0.7 : 1}
    >
      {showDragHandle && (
        <View style={styles.dragHandle}>
          <FontAwesome name="bars" size={16} color={COLORS.textSecondary} />
        </View>
      )}
      
      {index !== undefined && (
        <View style={styles.indexBadge}>
          <Text style={styles.indexText}>{index + 1}</Text>
        </View>
      )}
      
      <View style={styles.iconContainer}>
        <FontAwesome name="file-pdf-o" size={32} color={COLORS.error} />
      </View>
      
      <View style={styles.content}>
        <Text style={styles.fileName} numberOfLines={1}>
          {file.name}
        </Text>
        <Text style={styles.fileSize}>
          {formatFileSize(file.size)}
          {file.pageCount ? ` • ${file.pageCount} pages` : ''}
        </Text>
      </View>
      
      {onRemove && (
        <TouchableOpacity style={styles.removeButton} onPress={onRemove}>
          <FontAwesome name="times-circle" size={22} color={COLORS.textSecondary} />
        </TouchableOpacity>
      )}
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.surface,
    padding: 12,
    borderRadius: 12,
    marginBottom: 8,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 2,
    elevation: 1,
  },
  dragHandle: {
    padding: 8,
    marginRight: 4,
  },
  indexBadge: {
    width: 24,
    height: 24,
    borderRadius: 12,
    backgroundColor: COLORS.primary,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  indexText: {
    color: '#fff',
    fontSize: 12,
    fontWeight: '600',
  },
  iconContainer: {
    width: 48,
    height: 48,
    borderRadius: 8,
    backgroundColor: '#FEE2E2',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  content: {
    flex: 1,
  },
  fileName: {
    fontSize: 14,
    fontWeight: '600',
    color: COLORS.text,
    marginBottom: 2,
  },
  fileSize: {
    fontSize: 12,
    color: COLORS.textSecondary,
  },
  removeButton: {
    padding: 8,
  },
});
