import React, { useEffect, useRef } from 'react';
import { Animated, AppState, BackHandler, StyleSheet, View } from 'react-native';
import { StatusBar } from 'expo-status-bar';
import * as SplashScreen from 'expo-splash-screen';
import { useFonts } from 'expo-font';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import MaterialCommunityIcons from '@expo/vector-icons/MaterialCommunityIcons';
import { InstrumentSans_400Regular } from '@expo-google-fonts/instrument-sans/400Regular';
import { InstrumentSans_500Medium } from '@expo-google-fonts/instrument-sans/500Medium';
import { InstrumentSans_600SemiBold } from '@expo-google-fonts/instrument-sans/600SemiBold';
import { DMMono_400Regular } from '@expo-google-fonts/dm-mono/400Regular';

import { appStore, defaultTimer, hydrate } from './src/data/appStore';
import { useStore } from './src/data/createStore';
import { closeSheet, go, uiStore } from './src/data/uiStore';
import { showToast } from './src/data/toast';
import { initNotifications } from './src/services/notifications';
import { syncReminders } from './src/actions/reminders';
import { completeDueTimers } from './src/actions/timers';
import { BottomNav } from './src/ui/components/BottomNav';
import { Fab } from './src/ui/components/Fab';
import { ToastHost } from './src/ui/components/Toast';
import { SheetHost } from './src/ui/sheets/SheetHost';
import { HomeScreen } from './src/ui/screens/HomeScreen';
import { MemoriesScreen } from './src/ui/screens/MemoriesScreen';
import { TasksScreen } from './src/ui/screens/TasksScreen';
import { TimersScreen } from './src/ui/screens/TimersScreen';
import { EASE_OUT } from './src/ui/animate';
import { initMotion, ms } from './src/ui/motion';
import { colors } from './src/ui/theme';
import { Tab } from './src/domain/types';

SplashScreen.preventAutoHideAsync().catch(() => {});
initMotion();

const SCREENS: Record<Tab, React.ComponentType> = {
  home: HomeScreen,
  memories: MemoriesScreen,
  tasks: TasksScreen,
  timers: TimersScreen,
};

/** Fades a screen in when its tab becomes active. */
function FadeScreen({ tab }: { tab: Tab }) {
  const opacity = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    Animated.timing(opacity, { toValue: 1, duration: ms(140), easing: EASE_OUT, useNativeDriver: true }).start();
  }, [opacity]);
  const Current = SCREENS[tab];
  return (
    <Animated.View style={[styles.flex, { opacity }]}>
      <Current />
    </Animated.View>
  );
}

function Shell() {
  const tab = useStore(uiStore, (s) => s.tab);

  useEffect(() => {
    // Back closes an open sheet, then returns to Home, then leaves the app.
    const sub = BackHandler.addEventListener('hardwareBackPress', () => {
      const ui = uiStore.get();
      if (ui.sheet) {
        closeSheet();
        return true;
      }
      if (ui.tab !== 'home') {
        go('home');
        return true;
      }
      return false;
    });
    return () => sub.remove();
  }, []);

  useEffect(() => {
    // Timers use absolute end times, so they stay correct while backgrounded; this just marks finished ones.
    const tick = setInterval(() => completeDueTimers(true), 500);
    const sub = AppState.addEventListener('change', (state) => {
      if (state === 'active') {
        completeDueTimers(false);
        void syncReminders();
      }
    });
    return () => {
      clearInterval(tick);
      sub.remove();
    };
  }, []);

  return (
    <View style={styles.flex}>
      <FadeScreen key={tab} tab={tab} />
      <Fab />
      <BottomNav />
      <SheetHost />
      <ToastHost />
    </View>
  );
}

export default function App() {
  const [fontsLoaded, fontError] = useFonts({
    InstrumentSans_400Regular,
    InstrumentSans_500Medium,
    InstrumentSans_600SemiBold,
    DMMono_400Regular,
    ...MaterialCommunityIcons.font,
  });
  const hydrated = useStore(appStore, (s) => s.hydrated);

  useEffect(() => {
    (async () => {
      void initNotifications(); // never block startup on notification setup
      try {
        await hydrate();
      } catch {
        const timer = defaultTimer('Focus Block');
        appStore.set({ timers: [timer], selectedTimerId: timer.id, hydrated: true });
        showToast('DATA LOAD FAILED');
      }
      completeDueTimers(false);
      void syncReminders();
    })();
  }, []);

  const ready = (fontsLoaded || !!fontError) && hydrated;
  useEffect(() => {
    if (ready) SplashScreen.hideAsync().catch(() => {});
  }, [ready]);

  if (!ready) return <View style={styles.boot} />;
  return (
    <SafeAreaProvider>
      <StatusBar style="light" />
      <Shell />
    </SafeAreaProvider>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1, backgroundColor: colors.background },
  boot: { flex: 1, backgroundColor: colors.background },
});
