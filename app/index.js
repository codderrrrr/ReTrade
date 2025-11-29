import { StyleSheet, Text, View } from "react-native";

export default function HomeScreen() {
  return (
    <View style={styles.container}>
      <View style={styles.card}>
        <Text style={styles.cardTitle}>John Doe</Text>
        <Text style={styles.cardAmount}>Rs 12,000</Text>

        <View style={styles.row}>
          <View style={styles.column}>
            <Text style={styles.columnLabel}>Currently Invested</Text>
            <Text style={styles.columnValue}>50,000</Text>
          </View>

          <View style={styles.column}>
            <Text style={styles.columnLabel}>Profit/Loss</Text>
            <Text style={[styles.columnValue, { color: "#0AFF6C" }]}>
              +2,500
            </Text>
          </View>

          <View style={styles.column}>
            <Text style={styles.columnLabel}>Current Value</Text>
            <Text style={styles.columnValue}>52,500</Text>
          </View>
        </View>
      </View>

      <Text style={[styles.cardPortfolioHoldings, { marginTop: 22 }]}>
        Portfolio Holdings
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#1A1A1A",
    paddingTop: 50,
    alignItems: "center",
  },
  card: {
    width: "92%",
    backgroundColor: "#242424",
    borderRadius: 16,
    paddingVertical: 24,
    paddingHorizontal: 20,
    marginBottom: 16,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 6,
    elevation: 6,
  },
  cardTitle: {
    fontSize: 18,
    fontWeight: "600",
    color: "#E5E5E5",
    marginBottom: 6,
  },
  cardAmount: {
    fontSize: 26,
    fontWeight: "700",
    color: "#FFFFFF",
    marginBottom: 20,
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
    fontSize: 12,
    color: "#B0B0B0",
    marginBottom: 4,
    textAlign: "center",
  },
  columnValue: {
    fontSize: 16,
    fontWeight: "600",
    color: "#FFFFFF",
    textAlign: "center",
  },
  cardPortfolioHoldings: {
    fontSize: 32,
    fontWeight: "600",
    color: "#E5E5E5",
    marginBottom: 6,
  },
});
