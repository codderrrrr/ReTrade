import { Stack } from 'expo-router';
import { Image, StyleSheet, Text, View } from 'react-native';

// Custom header component
function HeaderTitle() {
  return (
    <View style={styles.headerContainer}>
      <Image
        source={require('@/assets/images/logo.png')} // path to your logo
        style={styles.logo}
      />
      <Text style={styles.title}>ReTrade</Text>
    </View>
  );
}

export default function RootLayout() {
  return (
    <Stack>
      <Stack.Screen
        name="index"
        options={{
          headerShown: true,
          headerTitle: () => <HeaderTitle />,
          headerStyle: { backgroundColor: '#1F1F1F' },
          headerTitleAlign: 'center',
        }}
      />
    </Stack>
  );
}

const styles = StyleSheet.create({
  headerContainer: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  logo: {
    width: 30,
    height: 30,
    marginRight: 8,
    resizeMode: 'contain',
  },
  title: {
    fontSize: 20,
    fontWeight: '700',
    color: '#ffffffff',
  },
});
