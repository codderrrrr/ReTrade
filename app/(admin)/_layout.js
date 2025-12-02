import { Ionicons } from "@expo/vector-icons";
import { Tabs } from "expo-router";

export default function AdminLayout() {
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
        name="UsersApprovals"
        options={{
          tabBarIcon: ({ color, size }) => (
            <Ionicons name="people" color={color} size={size} />
          ),
        }}
      />
      <Tabs.Screen
        name="PropertiesApprovals"
        options={{
          tabBarIcon: ({ color, size }) => (
            <Ionicons name="home" color={color} size={size} />
          ),
        }}
      />
      <Tabs.Screen
        name="PropertiesAppeals"
        options={{
          tabBarIcon: ({ color, size }) => (
            <Ionicons name="flag" color={color} size={size} />
          ),
        }}
      />
      <Tabs.Screen
        name="ManageUsers"
        options={{
          tabBarIcon: ({ color, size }) => (
            <Ionicons name="person-circle" color={color} size={size} />  // better than 'list'
          ),
        }}
      />
      <Tabs.Screen
        name="ManageProperties"
        options={{
          tabBarIcon: ({ color, size }) => (
            <Ionicons name="business" color={color} size={size} />  // more meaningful than 'list'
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
