import React from "react";
import { Text, View } from "react-native";
import { useApp } from "./shared";
import { styles } from "./ui";
export default function ExpenseMap({ date }: { date: string }) {
  const { t } = useApp(),
    s = styles(t);
  return (
    <View style={[s.panel, { marginVertical: 16, gap: 8 }]}>
      <Text style={s.body}>Your expenses, on the map</Text>
      <Text style={s.small}>
        Open the INO web workspace to explore the expense map using saved locations
        for {date}.
      </Text>
    </View>
  );
}
