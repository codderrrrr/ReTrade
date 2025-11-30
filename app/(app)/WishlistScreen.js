import {
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";

const wishlistData = [
  {
    id: "1",
    name: "Apple",
    amount: 12000,
    invested: 50000,
    profit: 2500,
    current: 52500,
  },
  {
    id: "2",
    name: "Google",
    amount: 15000,
    invested: 60000,
    profit: 4000,
    current: 64000,
  },
  {
    id: "3",
    name: "Amazon",
    amount: 10000,
    invested: 45000,
    profit: -2000,
    current: 43000,
  },
];

export default function WishlistScreen() {
  const handleAddToPortfolio = (id) => {
    console.log(`Add stock ${id} to portfolio`);
  };

  return (
    <ScrollView
      style={styles.container}
      contentContainerStyle={{ paddingBottom: 30 }}
    >
      <Text style={styles.sectionTitle}>Your Wishlist</Text>

      {wishlistData.length > 0 ? (
        wishlistData.map((item) => (
          <View key={item.id} style={styles.stockCard}>
            <View style={styles.cardHeader}>
              <Text style={styles.stockTitle}>{item.name}</Text>
              <TouchableOpacity
                style={styles.addButton}
                onPress={() => handleAddToPortfolio(item.id)}
              >
                <Text style={styles.addButtonText}>Add</Text>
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
                <Text
                  style={[
                    styles.columnValue,
                    { color: item.profit >= 0 ? "#4EFFA5" : "#FF5C5C" },
                  ]}
                >
                  {item.profit >= 0 ? "+" : ""}
                  {item.profit}
                </Text>
              </View>
              <View style={styles.column}>
                <Text style={styles.columnLabel}>Current</Text>
                <Text style={styles.columnValue}>{item.current}</Text>
              </View>
            </View>
          </View>
        ))
      ) : (
        <View style={styles.emptyContainer}>
          <Text style={styles.emptyText}>No items in your wishlist</Text>
        </View>
      )}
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
    marginBottom: 16,
  },
  stockCard: {
    backgroundColor: "#242424",
    borderRadius: 18,
    paddingVertical: 20,
    paddingHorizontal: 20,
    marginBottom: 16,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.25,
    shadowRadius: 5,
    elevation: 6,
  },
  cardHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 8,
  },
  stockTitle: { fontSize: 20, fontWeight: "600", color: "#E5E5E5" },
  stockAmount: {
    fontSize: 26,
    fontWeight: "700",
    color: "#FFF",
    marginBottom: 12,
  },
  addButton: {
    backgroundColor: "#4EFFA5",
    paddingVertical: 6,
    paddingHorizontal: 16,
    borderRadius: 12,
  },
  addButtonText: { color: "#121212", fontWeight: "700", fontSize: 14 },
  row: { flexDirection: "row", justifyContent: "space-between" },
  column: { alignItems: "center", flex: 1 },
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
  emptyContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    paddingVertical: 60,
  },
  emptyText: { fontSize: 16, color: "#888", fontWeight: "500" },
});
