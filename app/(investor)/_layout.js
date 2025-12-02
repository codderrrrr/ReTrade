import { Ionicons } from "@expo/vector-icons";
import { Tabs } from "expo-router";

export default function InvestorLayout() {
    return (
        <Tabs
          screenOptions={{
            tabBarShowLabel: false,       // <-- Hide text labels
            tabBarActiveTintColor: "#007bff",
            tabBarInactiveTintColor: "#555",
            headerShown: true,
          }}
        >
          <Tabs.Screen
            name="HomeScreen"
            options={{
              tabBarIcon: ({ color, size, focused }) => (
                <Ionicons  name={focused ? "home" : "home-outline"} color={color} size={size} />
              ),
            }}
          />
          <Tabs.Screen
            name="MarketScreen"
            options={{
              tabBarIcon: ({ color, size, focused }) => (
                <Ionicons name={focused ? "stats-chart" : "stats-chart-outline"} color={color} size={size} />
              ),
            }}
          />
          <Tabs.Screen
            name="AccountScreen"
            options={{
              tabBarIcon: ({ color, size, focused }) => (
                <Ionicons name={focused ? "person" : "person-circle-outline"} color={color} size={size} />
              ),
            }}
          />
        </Tabs>
      );
}