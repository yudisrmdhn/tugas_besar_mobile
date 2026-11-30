
import React, { memo } from 'react';
import {
  View,
  TextInput,
  StyleSheet,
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
  return (
    <View style={styles.container}>
      <TextInput
        style={styles.input}
        placeholder="Cari fasilitas kesehatan..."
        placeholderTextColor={colors.muted}
        value={value}
        onChangeText={onChangeText}
        autoCapitalize="none"
        autoCorrect={false}
        accessibilityLabel="Cari fasilitas kesehatan"
        returnKeyType="search"
      />
    </View>
  );
}

export default memo(SearchBar);

const styles = StyleSheet.create({
  container: {
    backgroundColor: colors.white,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 14,
    paddingHorizontal: 15,
    height: 54,
    justifyContent: 'center',
  },

  input: {
    fontSize: 15,
    color: colors.dark,
    paddingVertical: 0,
  },
});
