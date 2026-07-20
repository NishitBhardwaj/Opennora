import { Text, View, ScrollView } from "react-native";

export default function SellerHome() {
  return (
    <ScrollView contentContainerStyle={{ padding: 16, gap: 12 }}>
      <Text style={{ fontSize: 22, fontWeight: "700" }}>Seller Dashboard</Text>
      <Text style={{ opacity: 0.7 }}>
        Seller app scaffold. Manage products, inventory, orders, and chat with
        customers. Connect to @openora/api (seller routes) for live data.
      </Text>
    </ScrollView>
  );
}
