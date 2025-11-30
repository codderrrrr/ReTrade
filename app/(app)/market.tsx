// app/(app)/market.tsx
import { ScrollView, StyleSheet, Text, TouchableOpacity, View } from "react-native";

const marketData = [
  { id: '1', name: 'Apple', price: 150.50, change: 2.5, changePercent: 1.69 },
  { id: '2', name: 'Google', price: 140.25, change: -1.75, changePercent: -1.23 },
  { id: '3', name: 'Amazon', price: 175.80, change: 3.2, changePercent: 1.85 },
  { id: '4', name: 'Tesla', price: 242.60, change: -5.4, changePercent: -2.18 },
  { id: '5', name: 'Microsoft', price: 380.45, change: 4.15, changePercent: 1.10 },
  { id: '6', name: 'Meta', price: 480.20, change: -8.50, changePercent: -1.74 },
];

export default function MarketScreen() {
  const handleAddToWishlist = (id: string, name: string) => {
    console.log(`Added ${name} to wishlist`);
  };

  return (
    <ScrollView style={styles.container} contentContainerStyle={{ paddingBottom: 30 }}>
      <Text style={styles.sectionTitle}>Market Overview</Text>
      
      {/* Header Row */}
      <View style={styles.headerRow}>
        <Text style={[styles.headerText, { flex: 1 }]}>Stock</Text>
        <Text style={[styles.headerText, { flex: 1 }]}>Price</Text>
        <Text style={[styles.headerText, { flex: 1 }]}>Change</Text>
        <Text style={[styles.headerText, { flex: 0.7 }]}>Action</Text>
      </View>

      {/* Market Items */}
      {marketData.map((item) => (
        <View key={item.id} style={styles.marketCard}>
          <View style={styles.row}>
            <View style={{ flex: 1 }}>
              <Text style={styles.stockName}>{item.name}</Text>
            </View>
            
            <View style={{ flex: 1 }}>
              <Text style={styles.price}>Rs {item.price.toFixed(2)}</Text>
            </View>
            
            <View style={{ flex: 1 }}>
              <Text 
                style={[
                  styles.change, 
                  { color: item.change >= 0 ? '#4EFFA5' : '#FF5C5C' }
                ]}
              >
                {item.change >= 0 ? '+' : ''}{item.change.toFixed(2)} ({item.changePercent.toFixed(2)}%)
              </Text>
            </View>

            <View style={{ flex: 0.7, alignItems: 'center' }}>
              <TouchableOpacity 
                style={styles.wishlistButton}
                onPress={() => handleAddToWishlist(item.id, item.name)}
              >
                <Text style={styles.wishlistButtonText}>♡</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      ))}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#121212",
    paddingHorizontal: 16,
    paddingTop: 20,
  },
  sectionTitle: {
    fontSize: 24,
    fontWeight: "700",
    color: "#FFF",
    marginBottom: 20,
  },
  headerRow: {
    flexDirection: 'row',
    paddingVertical: 12,
    paddingHorizontal: 16,
    backgroundColor: '#1E1E1E',
    borderRadius: 12,
    marginBottom: 12,
  },
  headerText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#B0B0B0',
    textAlign: 'center',
  },
  marketCard: {
    backgroundColor: "#242424",
    borderRadius: 12,
    paddingVertical: 16,
    paddingHorizontal: 16,
    marginBottom: 12,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.25,
    shadowRadius: 3,
    elevation: 4,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  stockName: {
    fontSize: 16,
    fontWeight: '600',
    color: '#E5E5E5',
    textAlign: 'center',
  },
  price: {
    fontSize: 14,
    fontWeight: '700',
    color: '#FFF',
    textAlign: 'center',
  },
  change: {
    fontSize: 12,
    fontWeight: '600',
    textAlign: 'center',
  },
  wishlistButton: {
    paddingVertical: 6,
    paddingHorizontal: 10,
  },
  wishlistButtonText: {
    fontSize: 18,
    color: '#FF5C5C',
  },
});