import { Text, ScrollView } from "react-native";

export default function AdminHome() {
  return (
    <ScrollView contentContainerStyle={{ padding: 16, gap: 12 }}>
      <Text style={{ fontSize: 22, fontWeight: "700" }}>Platform Admin</Text>
      <Text style={{ opacity: 0.7 }}>
        Admin app scaffold. Approve sellers/products, review fraud flags, manage
        campaigns and view platform reports. Connect to @openora/api /admin.
      </Text>
    </ScrollView>
  );
}
