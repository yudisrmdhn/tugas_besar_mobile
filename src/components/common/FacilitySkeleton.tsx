
import React, { useEffect, useRef } from 'react';
import {
  Animated,
  StyleSheet,
  View,
} from 'react-native';

const FacilitySkeleton = () => {
  const opacity = useRef(
    new Animated.Value(0.4)
  ).current;

  useEffect(() => {
    const animation = Animated.loop(
      Animated.sequence([
        Animated.timing(opacity, {
          toValue: 1,
          duration: 700,
          useNativeDriver: true,
        }),
        Animated.timing(opacity, {
          toValue: 0.4,
          duration: 700,
          useNativeDriver: true,
        }),
      ])
    );

    animation.start();

    return () => {
      animation.stop();
    };
  }, [opacity]);

  return (
    <Animated.View
      style={[styles.container, { opacity }]}
    >
      <View style={styles.icon} />

      <View style={styles.content}>
        <View style={styles.title} />
        <View style={styles.subtitle} />
        <View style={styles.description} />
      </View>
    </Animated.View>
  );
};

export default React.memo(FacilitySkeleton);

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 14,
    backgroundColor: '#FFFFFF',
    borderRadius: 14,
    borderWidth: 1,
    borderColor: '#E2E8F0',
    marginBottom: 10,
  },
  icon: {
    width: 44,
    height: 44,
    borderRadius: 12,
    backgroundColor: '#E2E8F0',
    marginRight: 12,
  },
  content: {
    flex: 1,
    gap: 7,
  },
  title: {
    height: 13,
    width: '65%',
    borderRadius: 5,
    backgroundColor: '#CBD5E1',
  },
  subtitle: {
    height: 10,
    width: '40%',
    borderRadius: 5,
    backgroundColor: '#E2E8F0',
  },
  description: {
    height: 9,
    width: '85%',
    borderRadius: 5,
    backgroundColor: '#E2E8F0',
  },
});
