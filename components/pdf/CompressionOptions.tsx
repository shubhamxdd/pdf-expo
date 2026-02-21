import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { FontAwesome } from '@expo/vector-icons';
import { CompressionLevel } from '@/types/pdf';
import { COLORS, COMPRESSION_PRESETS, formatFileSize } from '@/utils/constants';

type Props = {
  selected: CompressionLevel | null;
  onSelect: (level: CompressionLevel) => void;
  estimatedOriginalSize?: number;
};

export const CompressionOptions: React.FC<Props> = ({
  selected,
  onSelect,
  estimatedOriginalSize,
}) => {
  const levels: CompressionLevel[] = ['small', 'medium', 'high'];

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Compression Level</Text>
      
      {levels.map((level) => {
        const preset = COMPRESSION_PRESETS[level];
        const isSelected = selected === level;
        
        return (
          <TouchableOpacity
            key={level}
            style={[styles.option, isSelected && styles.optionSelected]}
            onPress={() => onSelect(level)}
            activeOpacity={0.7}
          >
            <View style={styles.optionLeft}>
              <View style={[styles.radio, isSelected && styles.radioSelected]}>
                {isSelected && <View style={styles.radioInner} />}
              </View>
              
              <View>
                <Text style={[styles.optionLabel, isSelected && styles.optionLabelSelected]}>
                  {preset.label}
                </Text>
                <Text style={styles.optionDescription}>{preset.description}</Text>
              </View>
            </View>
            
            {estimatedOriginalSize && (
              <Text style={styles.estimatedSize}>
                ~{formatFileSize(Math.round(estimatedOriginalSize * (level === 'small' ? 0.3 : level === 'medium' ? 0.5 : 0.85)))}
              </Text>
            )}
          </TouchableOpacity>
        );
      })}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    marginTop: 16,
  },
  title: {
    fontSize: 16,
    fontWeight: '600',
    color: COLORS.text,
    marginBottom: 12,
  },
  option: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: 16,
    backgroundColor: COLORS.surface,
    borderRadius: 12,
    marginBottom: 8,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  optionSelected: {
    borderColor: COLORS.primary,
    backgroundColor: '#EFF6FF',
  },
  optionLeft: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  radio: {
    width: 20,
    height: 20,
    borderRadius: 10,
    borderWidth: 2,
    borderColor: COLORS.border,
    marginRight: 12,
    justifyContent: 'center',
    alignItems: 'center',
  },
  radioSelected: {
    borderColor: COLORS.primary,
  },
  radioInner: {
    width: 10,
    height: 10,
    borderRadius: 5,
    backgroundColor: COLORS.primary,
  },
  optionLabel: {
    fontSize: 15,
    fontWeight: '500',
    color: COLORS.text,
  },
  optionLabelSelected: {
    color: COLORS.primary,
  },
  optionDescription: {
    fontSize: 12,
    color: COLORS.textSecondary,
    marginTop: 2,
  },
  estimatedSize: {
    fontSize: 13,
    color: COLORS.success,
    fontWeight: '500',
  },
});
