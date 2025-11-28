import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import SignupScreen from '../src/screens/SignupScreen.js';
const Tab = createBottomTabNavigator();

export default function MainTab() {
  return (
    <Tab.Navigator initialRouteName="Signup">
      <Tab.Screen name="Signup" component={SignupScreen} />
    </Tab.Navigator>
  );
}
