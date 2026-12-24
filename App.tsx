
import React, {
  useState,
  useCallback,
  useEffect,
} from 'react';

import {
  View,
  ActivityIndicator,
  StyleSheet,
  Alert,
} from 'react-native';

import { SafeAreaProvider } from 'react-native-safe-area-context';

import {
  NavigationContainer,
} from '@react-navigation/native';

import {
  createBottomTabNavigator,
} from '@react-navigation/bottom-tabs';

import {
  createNativeStackNavigator,
} from '@react-navigation/native-stack';

import { Ionicons } from '@expo/vector-icons';

import SplashScreen from './src/app/splash';
import LoginScreen from './src/app/login';
import RegisterScreen from './src/app/register';

import HomeScreen from './src/app/index';
import DashboardScreen from './src/app/dashboard';
import EmergencyScreen from './src/app/emergency';
import ProfileScreen from './src/app/profile';
import AdminScreen from './src/app/admin';

import colors from './src/constants/colors';
import { supabase } from './src/services/supabase';
import { useAppStore } from './src/store/useAppStore';

// ==========================================
// NAVIGATION
// ==========================================

const Tab = createBottomTabNavigator();
const Stack = createNativeStackNavigator();

type AuthScreen =
  | 'splash'
  | 'login'
  | 'register'
  | 'main'
  | 'admin'
  | 'loading';

type AppRole = 'user' | 'admin';

// ==========================================
// AMBIL ROLE PENGGUNA DARI SUPABASE
// ==========================================

async function getUserRole(userId: string): Promise<AppRole> {
  const { data, error } = await supabase
    .from('profiles')
    .select('role')
    .eq('id', userId)
    .single();

  if (error) {
    throw error;
  }

  if (data.role !== 'user' && data.role !== 'admin') {
    throw new Error('Role akun tidak memiliki akses ke aplikasi.');
  }

  return data.role;
}

// ==========================================
// BOTTOM TAB NAVIGATION
// ==========================================

function TabNavigation() {
  return (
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
        options={{ tabBarLabel: 'Home' }}
      />

      <Tab.Screen
        name="Dashboard"
        component={DashboardScreen}
        options={{ tabBarLabel: 'Dashboard' }}
      />

      <Tab.Screen
        name="Emergency"
        component={EmergencyScreen}
        options={{ tabBarLabel: 'Emergency' }}
      />
    </Tab.Navigator>
  );
}

// ==========================================
// MAIN NAVIGATION
// ==========================================

function MainNavigation() {
  return (
    <NavigationContainer>
      <Stack.Navigator
        initialRouteName="MainTabs"
        screenOptions={{
          headerShown: false,
          animation: 'slide_from_right',
        }}
      >
        <Stack.Screen
          name="MainTabs"
          component={TabNavigation}
        />

        <Stack.Screen
          name="Profile"
          options={{
            headerShown: false,
          }}
        >
          {({ navigation }) => (
            <ProfileScreen
              onBack={() => navigation.goBack()}
            />
          )}
        </Stack.Screen>
      </Stack.Navigator>
    </NavigationContainer>
  );
}

// ==========================================
// MAIN APP
// ==========================================

export default function App() {
  const [screen, setScreen] = useState<AuthScreen>('splash');

  // ==========================================
  // ZUSTAND SELECTORS
  // ==========================================

  const initializeNetworkListener = useAppStore(
    (state) => state.initializeNetworkListener
  );

  const loadCachedFacilities = useAppStore(
    (state) => state.loadCachedFacilities
  );

  const syncFacilities = useAppStore(
    (state) => state.syncFacilities
  );

  const networkStatus = useAppStore(
    (state) => state.networkStatus
  );

  // ==========================================
  // LOAD CACHE DAN NETWORK LISTENER
  // ==========================================

  useEffect(() => {
    let mounted = true;

    // Muat cache lokal terlebih dahulu
    const initializeApp = async () => {
      await loadCachedFacilities();

      if (!mounted) return;

      // Aktifkan network listener
      const unsubscribe = initializeNetworkListener();

      cleanupNetworkListener = unsubscribe;
    };

    let cleanupNetworkListener: (() => void) | undefined;

    initializeApp().catch((error) => {
      console.error(
        'Gagal menginisialisasi aplikasi:',
        error
      );
    });

    return () => {
      mounted = false;
      cleanupNetworkListener?.();
    };
  }, [
    loadCachedFacilities,
    initializeNetworkListener,
  ]);

  // ==========================================
  // AUTO SYNC WHEN ONLINE
  // ==========================================

  useEffect(() => {
    if (networkStatus !== 'online') {
      return;
    }

    syncFacilities();
  }, [
    networkStatus,
    syncFacilities,
  ]);

  // ==========================================
  // PERIKSA SESI DAN ROLE
  // ==========================================

  const checkUserAccess = useCallback(async () => {
    setScreen('loading');

    try {
      const {
        data: { session },
        error,
      } = await supabase.auth.getSession();

      if (error) throw error;

      if (!session?.user) {
        setScreen('login');
        return;
      }

      const role = await getUserRole(session.user.id);

      if (role === 'admin') {
        setScreen('admin');
      } else {
        setScreen('main');
      }
    } catch (error) {
      console.error('Gagal memeriksa akses:', error);

      Alert.alert(
        'Akses Gagal',
        error instanceof Error
          ? error.message
          : 'Tidak dapat memeriksa role akun.'
      );

      await supabase.auth.signOut();
      setScreen('login');
    }
  }, []);

  // ==========================================
  // SPLASH FINISH
  // ==========================================

  const handleSplashFinish = useCallback(async () => {
    await checkUserAccess();
  }, [checkUserAccess]);

  // ==========================================
  // REGISTER
  // ==========================================

  const openRegister = useCallback(() => {
    setScreen('register');
  }, []);

  const openLogin = useCallback(() => {
    setScreen('login');
  }, []);

  // ==========================================
  // LOGIN BERHASIL
  // ==========================================

  const handleLoginSuccess = useCallback(async () => {
    await checkUserAccess();
  }, [checkUserAccess]);

  // ==========================================
  // AUTH STATE LISTENER
  // ==========================================

  useEffect(() => {
    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((event) => {
      if (event === 'SIGNED_OUT') {
        setScreen('login');
      }
    });

    return () => {
      subscription.unsubscribe();
    };
  }, []);

  // ==========================================
  // RENDER
  // ==========================================

  return (
    <SafeAreaProvider>
      {screen === 'splash' && (
        <SplashScreen
          onFinish={handleSplashFinish}
        />
      )}

      {screen === 'login' && (
        <LoginScreen
          onRegister={openRegister}
          onLoginSuccess={handleLoginSuccess}
        />
      )}

      {screen === 'register' && (
        <RegisterScreen
          onLogin={openLogin}
        />
      )}

      {screen === 'loading' && (
        <View style={styles.loadingContainer}>
          <ActivityIndicator
            size="large"
            color={colors.primary}
          />
        </View>
      )}

      {screen === 'main' && (
        <MainNavigation />
      )}

      {screen === 'admin' && (
        <AdminScreen />
      )}
    </SafeAreaProvider>
  );
}

// ==========================================
// STYLES
// ==========================================

const styles = StyleSheet.create({
  loadingContainer: {
    flex: 1,
    backgroundColor: colors.background,
    justifyContent: 'center',
    alignItems: 'center',
  },
});
