// app/(app)/index.tsx
import { ScrollView, StyleSheet, Text, TouchableOpacity, View } from "react-native";

const stocksData = [
  { id: '1', name: 'Apple', amount: 12000, invested: 50000, profit: 2500, current: 52500 },
  { id: '2', name: 'Google', amount: 15000, invested: 60000, profit: 4000, current: 64000 },
  { id: '3', name: 'Amazon', amount: 10000, invested: 45000, profit: -2000, current: 43000 },
  { id: '4', name: 'Tesla', amount: 8000, invested: 30000, profit: 1500, current: 31500 },
];

export default function HomeScreen() {
  return (
    <ScrollView style={styles.container} contentContainerStyle={{ paddingBottom: 30 }}>
      
      {/* Account Balance Card */}
      <View style={[styles.card, styles.accountCard]}>
        <Text style={styles.cardTitle}>John Doe</Text>
        <Text style={styles.cardAmount}>Rs 12,000</Text>

        <View style={styles.row}>
          <View style={styles.column}>
            <Text style={styles.columnLabel}>Invested</Text>
            <Text style={styles.columnValue}>50,000</Text>
          </View>
          <View style={styles.column}>
            <Text style={styles.columnLabel}>P/L</Text>
            <Text style={[styles.columnValue, { color: "#4EFFA5" }]}>+2,500</Text>
          </View>
          <View style={styles.column}>
            <Text style={styles.columnLabel}>Current</Text>
            <Text style={styles.columnValue}>52,500</Text>
          </View>
        </View>
      </View>

      <Text style={styles.sectionTitle}>Portfolio Holdings</Text>

      {/* Stock Cards */}
      {stocksData.map((item) => (
        <View key={item.id} style={[styles.card, styles.stockCard]}>
          <View style={styles.stockHeader}>
            <Text style={styles.stockTitle}>{item.name}</Text>
            <TouchableOpacity style={styles.sellButton}>
              <Text style={styles.sellButtonText}>Sell</Text>
            </TouchableOpacity>
          </View>
          <Text style={styles.stockAmount}>Rs {item.amount}</Text>

          <View style={styles.row}>
            <View style={styles.column}>
              <Text style={styles.columnLabel}>Invested</Text>
              <Text style={styles.columnValue}>{item.invested}</Text>
            </View>
            <View style={styles.column}>
              <Text style={styles.columnLabel}>P/L</Text>
              <Text style={[styles.columnValue, { color: item.profit >= 0 ? '#4EFFA5' : '#FF5C5C' }]}>
                {item.profit >= 0 ? '+' : ''}{item.profit}
              </Text>
            </View>
            <View style={styles.column}>
              <Text style={styles.columnLabel}>Current</Text>
              <Text style={styles.columnValue}>{item.current}</Text>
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
  },
  card: {
    borderRadius: 20,
    paddingVertical: 20,
    paddingHorizontal: 20,
    marginBottom: 16,
  },
  accountCard: {
    backgroundColor: "#1E1E1E",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.4,
    shadowRadius: 10,
    elevation: 8,
  },
  stockCard: {
    backgroundColor: "#242424",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.25,
    shadowRadius: 5,
    elevation: 6,
  },
  cardTitle: {
    fontSize: 22,
    fontWeight: "700",
    color: "#FFF",
    marginBottom: 12,
  },
  cardAmount: {
    fontSize: 32,
    fontWeight: "800",
    color: "#FFF",
    marginBottom: 20,
  },
  sectionTitle: {
    fontSize: 24,
    fontWeight: "700",
    color: "#FFF",
    marginBottom: 16,
    marginTop: 20,
  },
  stockHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  stockTitle: {
    fontSize: 20,
    fontWeight: "600",
    color: "#E5E5E5",
  },
  stockAmount: {
    fontSize: 26,
    fontWeight: "700",
    color: "#FFF",
    marginBottom: 12,
  },
  sellButton: {
    backgroundColor: "#FF5C5C",
    paddingVertical: 6,
    paddingHorizontal: 16,
    borderRadius: 12,
  },
  sellButtonText: {
    color: "#FFF",
    fontWeight: "700",
    fontSize: 14,
  },
  row: {
    flexDirection: "row",
    justifyContent: "space-between",
  },
  column: {
    alignItems: "center",
    flex: 1,
  },
  columnLabel: {
    fontSize: 14,
    color: "#B0B0B0",
    marginBottom: 6,
    textAlign: "center",
  },
  columnValue: {
    fontSize: 18,
    fontWeight: "700",
    color: "#FFF",
    textAlign: "center",
  },
});