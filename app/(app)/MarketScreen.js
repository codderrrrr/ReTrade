import { useEffect, useState } from "react";
import {
  ActivityIndicator,
  Image,
  Modal,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import { buyProperty, getMarketData } from "../../api/api";

export default function MarketScreen() {
  const [market, setMarket] = useState([]);
  const [loading, setLoading] = useState(true);
  const [wishlist, setWishlist] = useState({});
  const [showBuyModal, setShowBuyModal] = useState(false);
  const [currentProperty, setCurrentProperty] = useState(null);
  const [transactionPin, setTransactionPin] = useState("user2"); // user2 PIN

  const [showCustomAlert, setShowCustomAlert] = useState(false);
  const [alertTitle, setAlertTitle] = useState("");
  const [alertMessage, setAlertMessage] = useState("");

  const token =
    "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJzdWIiOiJ1c2VyMkBleGFtcGxlLmNvbSIsInJvbGUiOiJJTlZFU1RPUiIsImV4cCI6MTc2NDUzNDQ0Nn0.VE055FkkzFh6C3sX7VPr9YJX_lWt0mZW-n7iPFgXPNk";

  const showAlert = (title, message) => {
    setAlertTitle(title);
    // If message is object/array, convert to string
    if (Array.isArray(message)) {
      setAlertMessage(message.map((e) => e.msg).join("\n"));
    } else if (typeof message === "object") {
      setAlertMessage(JSON.stringify(message));
    } else {
      setAlertMessage(message);
    }
    setShowCustomAlert(true);
  };

  useEffect(() => {
    const fetchMarket = async () => {
      try {
        const data = await getMarketData();
        setMarket(data);
      } catch (err) {
        console.log("Error fetching market:", err);
        showAlert("Error", "Failed to load market data");
      } finally {
        setLoading(false);
      }
    };
    fetchMarket();
  }, []);

  const handleBuyPress = (property) => {
    setCurrentProperty(property);
    setTransactionPin("user2"); // prefill PIN
    setShowBuyModal(true);
  };

  const confirmBuy = async () => {
    if (!transactionPin || transactionPin.length < 4) {
      showAlert("Error", "Transaction PIN must be at least 4 characters");
      return;
    }
    try {
      const data = await buyProperty({
        token,
        property_id: currentProperty.id,
        transaction_pin: transactionPin,
        quantity: 1,
        target_price: 0,
        type: "MARKET_BUY", // ✅ required field
      });
      showAlert("Success", `Purchased shares of ${currentProperty.title}`);
      setShowBuyModal(false);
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

  const toggleWishlist = (id) => {
    setWishlist((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  if (loading) {
    return (
      <View style={styles.loader}>
        <ActivityIndicator size="large" color="#4EFFA5" />
      </View>
    );
  }

  return (
    <View style={{ flex: 1 }}>
      <ScrollView
        style={styles.container}
        contentContainerStyle={{ paddingBottom: 30 }}
      >
        <View style={styles.emptyHeader} />

        {market.map((item) => (
          <View key={item.id} style={styles.propertyCard}>
            <View style={styles.topRow}>
              <Image
                source={require("../../assets/images/house_icon.png")}
                style={styles.houseIcon}
              />
              <Text style={styles.title}>{item.title}</Text>
              <TouchableOpacity onPress={() => toggleWishlist(item.id)}>
                <Text
                  style={[
                    styles.wishlist,
                    wishlist[item.id] && { color: "#4EFFA5" },
                  ]}
                >
                  {wishlist[item.id] ? "♥" : "♡"}
                </Text>
              </TouchableOpacity>
            </View>

            <Text style={styles.description}>{item.description}</Text>

            <View style={styles.infoCard}>
              <Text style={styles.infoLabel}>Address</Text>
              <Text style={styles.infoValue}>{item.address}</Text>
            </View>

            <View style={styles.infoCard}>
              <View style={styles.verticalRow}>
                <Text style={styles.smallLabel}>Total Valuation</Text>
                <Text style={styles.smallValue}>
                  Rs {parseFloat(item.total_valuation).toFixed(2)}
                </Text>
              </View>
              <View style={styles.verticalRow}>
                <Text style={styles.smallLabel}>Available Shares</Text>
                <Text style={styles.smallValue}>{item.available_shares}</Text>
              </View>
              <View style={styles.verticalRow}>
                <Text style={styles.smallLabel}>Accumulated Rent</Text>
                <Text style={styles.smallValue}>
                  Rs {parseFloat(item.accumulated_rent || 0).toFixed(2)}
                </Text>
              </View>
            </View>

            <View style={styles.row}>
              <View style={styles.smallCard}>
                <Text style={styles.smallLabel}>Bedrooms</Text>
                <Text style={styles.smallValue}>{item.bedrooms}</Text>
              </View>
              <View style={styles.smallCard}>
                <Text style={styles.smallLabel}>Bathrooms</Text>
                <Text style={styles.smallValue}>{item.bathrooms}</Text>
              </View>
              <View style={styles.smallCard}>
                <Text style={styles.smallLabel}>Price/Share</Text>
                <Text style={styles.smallValue}>
                  Rs {parseFloat(item.price_per_share).toFixed(2)}
                </Text>
              </View>
            </View>

            <TouchableOpacity
              style={styles.buyButton}
              onPress={() => handleBuyPress(item)}
            >
              <Text style={styles.buyButtonText}>Buy</Text>
            </TouchableOpacity>
          </View>
        ))}

        {/* ===== Buy Modal ===== */}
        <Modal visible={showBuyModal} transparent animationType="fade">
          <View style={styles.modalOverlay}>
            <View style={styles.modalContainer}>
              <Text style={styles.modalTitle}>
                Buy Shares: {currentProperty?.title}
              </Text>
              <TextInput
                placeholder="Enter Transaction PIN"
                placeholderTextColor="#888"
                keyboardType="numeric"
                secureTextEntry
                style={styles.modalInput}
                value={transactionPin}
                onChangeText={setTransactionPin}
              />
              <TouchableOpacity style={styles.modalButton} onPress={confirmBuy}>
                <Text style={styles.modalButtonText}>Buy</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[styles.modalButton, styles.cancelButton]}
                onPress={() => setShowBuyModal(false)}
              >
                <Text style={styles.modalButtonText}>Cancel</Text>
              </TouchableOpacity>
            </View>
          </View>
        </Modal>
      </ScrollView>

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
    </View>
  );
}

const styles = StyleSheet.create({
  emptyHeader: { height: 45 },
  container: {
    flex: 1,
    backgroundColor: "#121212",
    paddingHorizontal: 16,
    paddingTop: 20,
  },
  loader: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: "#121212",
  },
  propertyCard: {
    backgroundColor: "#242424",
    borderRadius: 20,
    padding: 16,
    marginBottom: 20,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.25,
    shadowRadius: 4,
    elevation: 5,
  },
  topRow: { flexDirection: "row", alignItems: "center", marginBottom: 8 },
  houseIcon: { width: 40, height: 40, marginRight: 12 },
  title: { fontSize: 20, fontWeight: "700", color: "#FFF", flex: 1 },
  wishlist: { fontSize: 22, marginLeft: 8, color: "#FF5C5C" },
  description: { color: "#B0B0B0", fontSize: 14, marginBottom: 12 },
  infoCard: {
    backgroundColor: "#1E1E1E",
    borderRadius: 12,
    padding: 12,
    marginBottom: 12,
  },
  infoLabel: { color: "#B0B0B0", fontSize: 12, fontWeight: "500" },
  infoValue: { color: "#FFF", fontSize: 14, fontWeight: "700" },
  verticalRow: { marginBottom: 8 },
  row: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginBottom: 12,
  },
  smallCard: {
    backgroundColor: "#1E1E1E",
    flex: 1,
    borderRadius: 12,
    padding: 12,
    marginHorizontal: 4,
    alignItems: "center",
  },
  smallLabel: {
    color: "#B0B0B0",
    fontSize: 12,
    fontWeight: "500",
    marginBottom: 4,
  },
  smallValue: { color: "#FFF", fontSize: 14, fontWeight: "700" },
  buyButton: {
    backgroundColor: "#4EFFA5",
    borderRadius: 12,
    paddingVertical: 12,
    marginTop: 8,
    alignItems: "center",
  },
  buyButtonText: { fontSize: 16, fontWeight: "700", color: "#121212" },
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
  // Custom Alert styles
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
