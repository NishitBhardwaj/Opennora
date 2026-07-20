import { Text, View, ScrollView } from "react-native";
import { LOCALES } from "@openora/i18n";

export default function HomeScreen() {
  return (
    <ScrollView contentContainerStyle={{ padding: 16, gap: 12 }}>
      <Text style={{ fontSize: 22, fontWeight: "700" }}>Openora Marketplace</Text>
      <Text style={{ opacity: 0.7 }}>
        Customer app scaffold. Browse products, manage cart, talk to sellers, and
        use the AI shopping assistant. Wire to @openora/api for live data.
      </Text>
      <Text style={{ fontWeight: "600", marginTop: 8 }}>Supported locales</Text>
      {LOCALES.map((l) => (
        <Text key={l.code} style={{ opacity: 0.8 }}>
          • {l.name} ({l.code})
        </Text>
      ))}
    </ScrollView>
  );
}
