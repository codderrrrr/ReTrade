import { Ionicons } from "@expo/vector-icons";
import { Tabs } from "expo-router";

export default function AgentLayout() {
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
        name="ListProperties"
        options={{
          tabBarIcon: ({ color, size, focused }) => (
            <Ionicons  name={focused ? "list" : "list-outline"} color={color} size={size} />
          ),
        }}
      />
      <Tabs.Screen
        name="AddProperties"
        options={{
          tabBarIcon: ({ color, size, focused }) => (
            <Ionicons name={focused ? "add-circle" : "add-circle-outline"} color={color} size={size} />
          ),
        }}
      />
      <Tabs.Screen
        name="ListProposals"
        options={{
          tabBarIcon: ({ color, size, focused }) => (
            <Ionicons name={focused ? "document-text" : "document-text-outline"} color={color} size={size} />
          ),
        }}
      />
      <Tabs.Screen
        name="UserProfileScreen"
        options={{
          tabBarIcon: ({ color, size }) => (
            <Ionicons name="person" color={color} size={size} />  // more meaningful than 'list'
          ),
        }}
      />
    </Tabs>
  );
}
