import { useEffect, useState } from "react";
import {
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { getPortfolio, getUserProfile } from "../../api/api";

export default function HomeScreen() {
  const [user, setUser] = useState(null);
  const [portfolio, setPortfolio] = useState([]);

  useEffect(() => {
    const token = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJzdWIiOiJ1c2VyMkBleGFtcGxlLmNvbSIsInJvbGUiOiJJTlZFU1RPUiIsImV4cCI6MTc2NDUzMTI5N30.lcdRQm1dDDCxazk364DegZ43uGSVydtOYcKjgt4ygfw"
    getUserProfile(token)
      .then(setUser)
      .catch((err) => console.log("Error fetching user:", err));

    getPortfolio(token)
      .then(setPortfolio)
      .catch((err) => console.log("Error fetching portfolio:", err));
  }, []);

  if (!user) {
    return (
      <View
        style={{
          flex: 1,
          justifyContent: "center",
          alignItems: "center",
          backgroundColor: "#121212",
        }}
      >
        <Text style={{ color: "#fff" }}>Loading...</Text>
      </View>
    );
  }

  return (
    <ScrollView
      style={styles.container}
      contentContainerStyle={{ paddingBottom: 30 }}
    >
      <View style={styles.emptyHeader} />
      {/* Account Card */}
      <View style={[styles.card, styles.accountCard]}>
        <Text style={styles.cardTitle}>{user.full_name}</Text>
        <Text style={styles.cardAmount}>Rs {user.wallet_balance}</Text>
      </View>

      <Text style={styles.sectionTitle}>Portfolio Holdings</Text>

      {portfolio.map((item) => (
        <View key={item.id} style={[styles.card, styles.stockCard]}>
          <View style={styles.stockHeader}>
            <Text style={styles.stockTitle}>{item.asset.title}</Text>
            <TouchableOpacity style={styles.sellButton}>
              <Text style={styles.sellButtonText}>Sell</Text>
            </TouchableOpacity>
          </View>

          <Text style={styles.stockAmount}>Shares: {item.share_count}</Text>

          <View style={styles.row}>
            <View style={styles.column}>
              <Text style={styles.columnLabel}>Invested</Text>
              <Text style={styles.columnValue}>{item.average_buy_price}</Text>
            </View>
            <View style={styles.column}>
              <Text style={styles.columnLabel}>P/L</Text>
              <Text
                style={[
                  styles.columnValue,
                  {
                    color:
                      parseFloat(item.unrealized_profit) >= 0
                        ? "#4EFFA5"
                        : "#FF5C5C",
                  },
                ]}
              >
                {parseFloat(item.unrealized_profit) >= 0 ? "+" : ""}
                {item.unrealized_profit}
              </Text>
            </View>
            <View style={styles.column}>
              <Text style={styles.columnLabel}>Current</Text>
              <Text style={styles.columnValue}>
                {item.current_market_price}
              </Text>
            </View>
          </View>
        </View>
      ))}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  emptyHeader: {
  height: 45, 
  width: "100%",
  },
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
  backgroundColor: "#4EFFA5", // green
  shadowColor: "#000",
  shadowOffset: { width: 0, height: 6 },
  shadowOpacity: 0.4,
  shadowRadius: 10,
  elevation: 8,
  },
  cardTitle: {
    fontSize: 22,
    fontWeight: "700",
    color: "#121212", // text dark to contrast green background
    marginBottom: 12,
  },
  cardAmount: {
    fontSize: 32,
    fontWeight: "800",
    color: "#121212",
    marginBottom: 20,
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
  sellButton: {
    backgroundColor: "#FF5C5C",
    paddingVertical: 6,
    paddingHorizontal: 16,
    borderRadius: 12,
  },
  sellButtonText: { color: "#FFF", fontWeight: "700", fontSize: 14 },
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
});
