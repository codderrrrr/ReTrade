import { useEffect, useState } from "react";
import {
  Image,
  Modal,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import { getPortfolio, getUserProfile, sellProperty } from "../../api/api";

export default function HomeScreen() {
  const [user, setUser] = useState(null);
  const [portfolio, setPortfolio] = useState([]);
  const [showSellModal, setShowSellModal] = useState(false);
  const [currentSellProperty, setCurrentSellProperty] = useState(null);
  const [sellQuantity, setSellQuantity] = useState("");

  const [showCustomAlert, setShowCustomAlert] = useState(false);
  const [alertTitle, setAlertTitle] = useState("");
  const [alertMessage, setAlertMessage] = useState("");

  const token =
    "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJzdWIiOiJ1c2VyMkBleGFtcGxlLmNvbSIsInJvbGUiOiJJTlZFU1RPUiIsImV4cCI6MTc2NDUzNDQ0Nn0.VE055FkkzFh6C3sX7VPr9YJX_lWt0mZW-n7iPFgXPNk";

  const showAlert = (title, message) => {
    setAlertTitle(title);
    if (Array.isArray(message)) {
      setAlertMessage(message.map((e) => e.msg).join("\n"));
    } else if (typeof message === "object") {
      setAlertMessage(JSON.stringify(message));
    } else {
      setAlertMessage(message);
    }
    setShowCustomAlert(true);
  };

  const filterActivePortfolio = (portfolioData) =>
    portfolioData.filter((item) => item.share_count > 0);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const userData = await getUserProfile(token);
        setUser(userData);

        const portfolioData = await getPortfolio(token);
        setPortfolio(filterActivePortfolio(portfolioData));
      } catch (err) {
        console.log(err);
        showAlert("Error", "Failed to load data");
      }
    };
    fetchData();
  }, []);

  const handleSellPress = (property) => {
    setCurrentSellProperty(property);
    setSellQuantity("");
    setShowSellModal(true);
  };

  const confirmSell = async () => {
    const quantityToSell = parseInt(sellQuantity);
    if (!sellQuantity || quantityToSell <= 0) {
      showAlert("Error", "Quantity must be greater than 0");
      return;
    }

    if (quantityToSell > currentSellProperty.share_count) {
      showAlert(
        "Error",
        `You only have ${currentSellProperty.share_count} shares`
      );
      return;
    }

    try {
      await sellProperty({
        token,
        property_id: currentSellProperty.asset.id,
        quantity: quantityToSell,
        target_price: 0,
      });

      showAlert(
        "Success",
        `Sold ${quantityToSell} shares of ${currentSellProperty.asset.title}`
      );
      setShowSellModal(false);

      // Refresh user and portfolio after selling
      const [updatedUser, updatedPortfolio] = await Promise.all([
        getUserProfile(token),
        getPortfolio(token),
      ]);

      setUser(updatedUser);
      setPortfolio(filterActivePortfolio(updatedPortfolio));
    } catch (err) {
      console.log(err);
      showAlert(
        "Error",
        Array.isArray(err.response?.data)
          ? err.response.data.map((e) => e.msg).join("\n")
          : err.response?.data?.detail || err.response?.data || err.message
      );
    }
  };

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
            <Image
              source={require("../../assets/images/house_icon.png")}
              style={styles.houseIcon}
            />
            <Text style={styles.stockTitle}>{item.asset.title}</Text>
            <TouchableOpacity
              style={styles.sellButton}
              onPress={() => handleSellPress(item)}
            >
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

      {/* ===== Sell Modal ===== */}
      <Modal visible={showSellModal} transparent animationType="fade">
        <View style={styles.modalOverlay}>
          <View style={styles.modalContainer}>
            <Text style={styles.modalTitle}>
              Sell Shares: {currentSellProperty?.asset.title}
            </Text>
            <TextInput
              placeholder="Enter Quantity"
              placeholderTextColor="#888"
              keyboardType="numeric"
              style={styles.modalInput}
              value={sellQuantity}
              onChangeText={setSellQuantity}
            />
            <TouchableOpacity style={styles.modalButton} onPress={confirmSell}>
              <Text style={styles.modalButtonText}>Sell</Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={[styles.modalButton, styles.cancelButton]}
              onPress={() => setShowSellModal(false)}
            >
              <Text style={styles.modalButtonText}>Cancel</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>

      {/* ===== Custom Alert Modal ===== */}
      <Modal visible={showCustomAlert} transparent animationType="fade">
        <View style={styles.alertOverlay}>
          <View style={styles.alertBox}>
            <Text style={styles.alertTitle}>{alertTitle}</Text>
            <Text style={styles.alertMessage}>{alertMessage}</Text>
            <TouchableOpacity
              style={styles.alertButton}
              onPress={() => setShowCustomAlert(false)}
            >
              <Text style={styles.alertButtonText}>OK</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  emptyHeader: { height: 45, width: "100%" },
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
    backgroundColor: "#4EFFA5",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.4,
    shadowRadius: 10,
    elevation: 8,
  },
  cardTitle: {
    fontSize: 22,
    fontWeight: "700",
    color: "#121212",
    marginBottom: 12,
  },
  cardAmount: {
    fontSize: 32,
    fontWeight: "800",
    color: "#121212",
    marginBottom: 20,
  },
  sectionTitle: {
    fontSize: 24,
    fontWeight: "700",
    color: "#FFF",
    marginBottom: 16,
    marginTop: 20,
  },
  stockCard: {
    backgroundColor: "#242424",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.25,
    shadowRadius: 5,
    elevation: 6,
  },
  stockHeader: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: 8,
  },
  houseIcon: { width: 30, height: 30, marginRight: 8 },
  stockTitle: { fontSize: 18, fontWeight: "600", color: "#E5E5E5", flex: 1 },
  stockAmount: {
    fontSize: 20,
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
    fontSize: 16,
    fontWeight: "700",
    color: "#FFF",
    textAlign: "center",
  },
  modalOverlay: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: "rgba(0,0,0,0.7)",
  },
  modalContainer: {
    width: "85%",
    backgroundColor: "#1E1E1E",
    borderRadius: 16,
    padding: 20,
  },
  modalTitle: {
    fontSize: 20,
    fontWeight: "700",
    color: "#FFF",
    marginBottom: 12,
  },
  modalInput: {
    backgroundColor: "#242424",
    color: "#FFF",
    borderRadius: 12,
    padding: 12,
    marginBottom: 12,
  },
  modalButton: {
    backgroundColor: "#4EFFA5",
    padding: 14,
    borderRadius: 12,
    marginBottom: 10,
  },
  modalButtonText: { color: "#121212", fontWeight: "700", textAlign: "center" },
  cancelButton: { backgroundColor: "#FF5C5C" },
  alertOverlay: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: "rgba(0,0,0,0.7)",
  },
  alertBox: {
    width: "75%",
    backgroundColor: "#1E1E1E",
    borderRadius: 16,
    padding: 20,
    alignItems: "center",
  },
  alertTitle: {
    fontSize: 18,
    fontWeight: "700",
    color: "#FFF",
    marginBottom: 10,
  },
  alertMessage: {
    fontSize: 14,
    color: "#B0B0B0",
    marginBottom: 20,
    textAlign: "center",
  },
  alertButton: {
    backgroundColor: "#4EFFA5",
    padding: 12,
    borderRadius: 12,
    width: "50%",
  },
  alertButtonText: { color: "#121212", fontWeight: "700", textAlign: "center" },
});
