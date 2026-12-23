import React from "react";
import { Slot } from "expo-router";
import { useFonts } from "expo-font";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { SafeAreaProvider } from "react-native-safe-area-context";
import { ActivityIndicator, View } from "react-native";
import InoApp from "./InoApp";
import WebPolish from "./WebPolish";
import SoundProvider from "./SoundProvider";
import { useStore } from "./store";
const client = new QueryClient();
export default function Layout() {
  const soundsEnabled = useStore(
    (state) => state.data.settings.soundEffects !== false,
  );
  const [loaded, error] = useFonts({
    DMSans_400Regular: require("@expo-google-fonts/dm-sans/400Regular/DMSans_400Regular.ttf"),
    DMSans_500Medium: require("@expo-google-fonts/dm-sans/500Medium/DMSans_500Medium.ttf"),
    DMSans_600SemiBold: require("@expo-google-fonts/dm-sans/600SemiBold/DMSans_600SemiBold.ttf"),
  });
  if (!loaded && !error)
    return (
      <View
        style={{
          flex: 1,
          backgroundColor: "#06141B",
          alignItems: "center",
          justifyContent: "center",
        }}
      >
        <ActivityIndicator color="#CDD0CF" />
      </View>
    );
  return (
    <QueryClientProvider client={client}>
      <SafeAreaProvider>
        <View style={{ flex: 1 }}>
          <WebPolish />
          <SoundProvider enabled={soundsEnabled}>
            <InoApp />
          </SoundProvider>
          <Slot />
        </View>
      </SafeAreaProvider>
    </QueryClientProvider>
  );
}
