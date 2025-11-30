import { createBottomTabNavigator } from "@react-navigation/bottom-tabs";
import ManageProperties from "../screens/admin/ManageProperties";
import ManageUsers from "../screens/admin/ManageUsers";
import PropertiesAppeals from "../screens/admin/PropertiesAppeals";
import PropertiesApprovals from "../screens/admin/PropertiesApprovals";
import UsersApprovals from "../screens/admin/UsersApprovals";

const Tab = createBottomTabNavigator();

export default function AdminTabs() {
  return (
    <Tab.Navigator
      screenOptions={{
        headerShown: false,
      }}
    >
      <Tab.Screen name="UsersApprovals" component={UsersApprovals} />
      <Tab.Screen name="PropertiesApprovals" component={PropertiesApprovals} />
      <Tab.Screen name="PropertiesAppeals" component={PropertiesAppeals} />
      <Tab.Screen name="ManageUsers" component={ManageUsers} />
      <Tab.Screen name="ManageProperties" component={ManageProperties} />
    </Tab.Navigator>
  );
}
