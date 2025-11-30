// app/(app)/_layout.tsx
import { Slot, useRouter, useSegments } from 'expo-router';
import { Image, StyleSheet, Text, TouchableOpacity, View } from 'react-native';

function HeaderTitle() {
  return (
    <View style={styles.headerContainer}>
      <Image
        source={require('@/assets/images/logo.png')}
        style={styles.logo}
      />
      <Text style={styles.title}>ReTrade</Text>
    </View>
  );
}

type Tab = 'index' | 'wishlist' | 'market' | 'account';

const tabConfig = {
  index: { label: 'Home', route: '/' as const },
  wishlist: { label: 'WishList', route: '/wishlist' as const },
  market: { label: 'Market', route: '/market' as const },
  account: { label: 'Account', route: '/account' as const },
} as const;

function BottomTabs() {
  const router = useRouter();
  const segments = useSegments();

  const getActiveTab = (): Tab => {
    const currentRoute = segments[1] || 'index';
    return (currentRoute as Tab) || 'index';
  };

  const activeTab = getActiveTab();

  const handleTabPress = (tab: Tab) => {
    router.push(tabConfig[tab].route as any);
  };

  return (
    <View style={styles.bottomTabContainer}>
      {(Object.keys(tabConfig) as Tab[]).map((tab) => (
        <TouchableOpacity
          key={tab}
          style={styles.tabButton}
          onPress={() => handleTabPress(tab)}
          activeOpacity={0.7}
        >
          <Text style={[styles.tabText, activeTab === tab && styles.activeTabText]}>
            {tabConfig[tab].label[0].toUpperCase()}
          </Text>
          <Text style={styles.tabLabel}>{tabConfig[tab].label}</Text>
        </TouchableOpacity>
      ))}
    </View>
  );
}

export default function AppLayout() {
  return (
    <View style={styles.rootContainer}>
      <HeaderTitle />
      <Slot />
      <BottomTabs />
    </View>
  );
}

const styles = StyleSheet.create({
  rootContainer: {
    flex: 1,
    backgroundColor: '#121212',
  },
  headerContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingTop: 60,
    paddingBottom: 20,
  },
  logo: {
    width: 40,
    height: 40,
    marginRight: 10,
    resizeMode: 'contain',
  },
  title: {
    fontSize: 24,
    fontWeight: '700',
    color: '#FFFFFF',
  },
  bottomTabContainer: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    backgroundColor: '#242424',
    paddingVertical: 10,
    borderTopLeftRadius: 16,
    borderTopRightRadius: 16,
    borderTopWidth: 1,
    borderTopColor: '#333333',
  },
  tabButton: {
    alignItems: 'center',
    paddingVertical: 8,
    paddingHorizontal: 12,
  },
  tabText: {
    fontSize: 18,
    fontWeight: '700',
    color: '#888',
  },
  activeTabText: {
    color: '#FFFFFF',
  },
  tabLabel: {
    fontSize: 12,
    color: '#AAA',
    marginTop: 2,
  },
});