import { Slot, useRouter, useSegments } from "expo-router";
import {
  SafeAreaView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";

const tabs = [
  { label: "Home", route: "/HomeScreen" },
  { label: "Market", route: "/MarketScreen" },
  { label: "Wishlist", route: "/WishlistScreen" },
  { label: "Account", route: "/AccountScreen" },
];

function BottomTabs() {
  const segments = useSegments();
  const router = useRouter();
  const currentRoute = "/" + segments[0];

  return (
    <View style={styles.tabBar}>
      {tabs.map((tab) => (
        <TouchableOpacity
          key={tab.label}
          style={styles.tabItem}
          onPress={() => router.push(tab.route)}
        >
          <Text
            style={[
              styles.tabText,
              currentRoute === tab.route && styles.activeTab,
            ]}
          >
            {tab.label}
          </Text>
        </TouchableOpacity>
      ))}
    </View>
  );
}

export default function AppLayout() {
  return (
    <SafeAreaView style={styles.container}>
      <Slot />
      <BottomTabs />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#121212" },
  tabBar: {
    flexDirection: "row",
    justifyContent: "space-around",
    backgroundColor: "#242424",
    paddingVertical: 10,
  },
  tabItem: { alignItems: "center", paddingVertical: 8 },
  tabText: { fontSize: 14, color: "#888", fontWeight: "600" },
  activeTab: { color: "#4EFFA5" },
});
