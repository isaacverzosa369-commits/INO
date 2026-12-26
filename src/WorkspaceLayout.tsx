import { fontAssets } from "./typography";
import WorkspaceSkeleton from "./WorkspaceSkeleton";
import { themes } from "./ui";
import React from "react";
import { Slot } from "expo-router";
import { useFonts } from "expo-font";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { SafeAreaProvider } from "react-native-safe-area-context";
import { View } from "react-native";
import InoApp from "./InoApp";
import WebPolish from "./WebPolish";
import SoundProvider from "./SoundProvider";
import AttendanceAutomation from "./AttendanceAutomation";
import { useStore } from "./store";
const client = new QueryClient();
export default function Layout() {
  const soundsEnabled = useStore(
    (state) => state.data.settings.soundEffects !== false,
  );
  const [loaded, error] = useFonts(fontAssets);
  const theme = useStore((state) => state.data.settings.theme);
  if (!loaded && !error) return <WorkspaceSkeleton t={themes[theme]} />;
  return (
    <QueryClientProvider client={client}>
      <SafeAreaProvider>
        <View style={{ flex: 1 }}>
          <WebPolish />
          <SoundProvider enabled={soundsEnabled}>
            <AttendanceAutomation>
              <InoApp />
            </AttendanceAutomation>
          </SoundProvider>
          <Slot />
        </View>
      </SafeAreaProvider>
    </QueryClientProvider>
  );
}
