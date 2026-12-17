
import React, {
  useState,
  useCallback,
  useEffect,
} from 'react';

import {
  View,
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

import SplashScreen from './src/app/splash';
import LoginScreen from './src/app/login';
import RegisterScreen from './src/app/register';

import HomeScreen from './src/app/index';
import DashboardScreen from './src/app/dashboard';
import EmergencyScreen from './src/app/emergency';

import colors from './src/constants/colors';
import { supabase } from './src/services/supabase';

const Tab = createBottomTabNavigator();

type AuthScreen = 'splash' | 'login' | 'register' | 'main';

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
    </NavigationContainer>
  );
}

export default function App() {
  const [screen, setScreen] = useState<AuthScreen>('splash');

  // Memeriksa sesi Supabase setelah Splash selesai.
  const handleSplashFinish = useCallback(async () => {
    try {
      const { data, error } = await supabase.auth.getSession();

      if (error) {
        throw error;
      }

      if (data.session) {
        // Sesi masih aktif.
        setScreen('main');
      } else {
        // Tidak ada sesi aktif.
        setScreen('login');
      }
    } catch (error) {
      console.error('Gagal memulihkan sesi:', error);
      setScreen('login');
    }
  }, []);

  // Berpindah ke halaman Register.
  const openRegister = useCallback(() => {
    setScreen('register');
  }, []);

  // Kembali ke Login.
  const openLogin = useCallback(() => {
    setScreen('login');
  }, []);

  // Dipanggil setelah login berhasil.
  const handleLoginSuccess = useCallback(() => {
    setScreen('main');
  }, []);

  // Memantau perubahan status autentikasi.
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

      {screen === 'main' && (
        <MainNavigation />
      )}
    </SafeAreaProvider>
  );
}
