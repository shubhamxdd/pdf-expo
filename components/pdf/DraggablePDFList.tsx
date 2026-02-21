import React, { useCallback } from 'react';
import { StyleSheet, FlatList, View } from 'react-native';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { PDFFile } from '@/types/pdf';
import { PDFCard } from './PDFCard';

type Props = {
  files: PDFFile[];
  onReorder: (fromIndex: number, toIndex: number) => void;
  onRemove: (id: string) => void;
};

export const DraggablePDFList: React.FC<Props> = ({ files, onReorder, onRemove }) => {
  const renderItem = useCallback(
    ({ item, index }: { item: PDFFile; index: number }) => (
      <PDFCard
        file={item}
        index={index}
        showDragHandle={true}
        onRemove={() => onRemove(item.id)}
      />
    ),
    [onRemove]
  );

  return (
    <GestureHandlerRootView style={styles.container}>
      <FlatList
        data={files}
        renderItem={renderItem}
        keyExtractor={(item) => item.id}
        contentContainerStyle={styles.listContent}
      />
    </GestureHandlerRootView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  listContent: {
    paddingVertical: 8,
  },
});
