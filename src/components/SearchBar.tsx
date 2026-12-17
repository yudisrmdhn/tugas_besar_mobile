import React, {
  memo,
  useCallback,
} from 'react';

import {
  View,
  TextInput,
  StyleSheet,
  Pressable,
  Text,
} from 'react-native';

import colors from '../constants/colors';

interface SearchBarProps {
  value: string;
  onChangeText: (text: string) => void;
}

function SearchBar({
  value,
  onChangeText,
}: SearchBarProps) {

  const handleClear = useCallback(() => {
    onChangeText('');
  }, [onChangeText]);

  return (
    <View style={styles.container}>
      {/* Ikon pencarian */}
      <Text style={styles.searchIcon}>⌕</Text>

      {/* Input pencarian */}
      <TextInput
        style={styles.input}
        placeholder="Cari rumah sakit, klinik, apotek..."
        placeholderTextColor={colors.muted}
        value={value}
        onChangeText={onChangeText}
        autoCapitalize="none"
        autoCorrect={false}
        accessibilityLabel="Cari fasilitas kesehatan"
        accessibilityHint="Masukkan nama fasilitas atau alamat"
        returnKeyType="search"
        clearButtonMode="never"
      />

      {/* Tombol hapus */}
      {value.length > 0 && (
        <Pressable
          onPress={handleClear}
          hitSlop={10}
          accessibilityRole="button"
          accessibilityLabel="Hapus pencarian"
          style={({ pressed }) => [
            styles.clearButton,
            pressed && styles.clearPressed,
          ]}
        >
          <Text style={styles.clearText}>×</Text>
        </Pressable>
      )}
    </View>
  );
}

export default memo(SearchBar);

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.white,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 14,
    paddingHorizontal: 15,
    height: 54,
  },

  searchIcon: {
    fontSize: 25,
    color: colors.muted,
    marginRight: 10,
  },

  input: {
    flex: 1,
    fontSize: 15,
    color: colors.dark,
    paddingVertical: 0,
  },

  clearButton: {
    width: 30,
    height: 30,
    borderRadius: 15,
    backgroundColor: colors.border,
    alignItems: 'center',
    justifyContent: 'center',
    marginLeft: 8,
  },

  clearPressed: {
    opacity: 0.5,
  },

  clearText: {
    fontSize: 21,
    lineHeight: 24,
    color: colors.dark,
    fontWeight: '500',
  },
});