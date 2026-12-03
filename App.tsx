import { useEffect } from 'react';

import {
  View,
  Text,
  ActivityIndicator,
  StyleSheet,
} from 'react-native';

import { SafeAreaProvider } from 'react-native-safe-area-context';
import {
  NavigationContainer,
} from '@react-navigation/native';
import {
  createBottomTabNavigator,
} from '@react-navigation/bottom-tabs';

import { Ionicons } from '@expo/vector-icons';

import { useAppStore } from './src/store/useAppStore';

import HomeScreen from './src/app/index';
import DashboardScreen from './src/app/dashboard';
import EmergencyScreen from './src/app/emergency';

import colors from './src/constants/colors';

const Tab = createBottomTabNavigator();

function MainNavigation() {
  return (
    <NavigationContainer>
      <Tab.Navigator
        screenOptions={({ route }) => ({
          headerShown: false,

          tabBarActiveTintColor: colors.primary,
          tabBarInactiveTintColor: colors.muted,

          tabBarStyle: {
            backgroundColor: colors.white,
            borderTopColor: colors.border,
            height: 65,
            paddingTop: 8,
            paddingBottom: 8,
          },

          tabBarLabelStyle: {
            fontSize: 12,
            fontWeight: '600',
          },

          tabBarIcon: ({ focused, color, size }) => {
            let iconName: keyof typeof Ionicons.glyphMap;

            if (route.name === 'Home') {
              iconName = focused
                ? 'home'
                : 'home-outline';
            } else if (route.name === 'Dashboard') {
              iconName = focused
                ? 'grid'
                : 'grid-outline';
            } else {
              iconName = focused
                ? 'alert-circle'
                : 'alert-circle-outline';
            }

            return (
              <Ionicons
                name={iconName}
                size={size}
                color={color}
              />
            );
          },
        })}
      >
        <Tab.Screen
          name="Home"
          component={HomeScreen}
          options={{
            tabBarLabel: 'Home',
          }}
        />

        <Tab.Screen
          name="Dashboard"
          component={DashboardScreen}
          options={{
            tabBarLabel: 'Dashboard',
          }}
        />

        <Tab.Screen
          name="Emergency"
          component={EmergencyScreen}
          options={{
            tabBarLabel: 'Emergency',
          }}
        />
      </Tab.Navigator>
    </NavigationContainer>
  );
}

export default function App() {
  const isLoading = useAppStore(
    (state) => state.isLoading
  );

  const loadUserFromStorage = useAppStore(
    (state) => state.loadUserFromStorage
  );

  useEffect(() => {
    loadUserFromStorage();
  }, [loadUserFromStorage]);

  return (
    <SafeAreaProvider>
      {isLoading ? (
        <View style={styles.container}>
          <ActivityIndicator
            size="large"
            color={colors.primary}
          />

          <Text style={styles.loadingText}>
            Memuat data pengguna...
          </Text>
        </View>
      ) : (
        <MainNavigation />
      )}
    </SafeAreaProvider>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
    backgroundColor: colors.background,
  },

  loadingText: {
    marginTop: 12,
    color: colors.dark,
    fontSize: 14,
  },
});