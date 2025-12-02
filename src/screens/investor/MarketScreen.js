import AsyncStorage from "@react-native-async-storage/async-storage";
import { useEffect, useState } from "react";
import {
    ActivityIndicator,
    Modal,
    RefreshControl,
    ScrollView,
    StatusBar,
    StyleSheet,
    Text,
    TextInput,
    TouchableOpacity,
    View
} from "react-native";
import { buyProperty, getMarketData } from "../../api";

export default function MarketScreen() {
  const [market, setMarket] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [showBuyModal, setShowBuyModal] = useState(false);
  const [currentProperty, setCurrentProperty] = useState(null);
  const [transactionPin, setTransactionPin] = useState("");

  const [showCustomAlert, setShowCustomAlert] = useState(false);
  const [alertTitle, setAlertTitle] = useState("");
  const [alertMessage, setAlertMessage] = useState("");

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

  useEffect(() => {
    fetchMarket();
  }, []);

  const onRefresh = async () => {
    setRefreshing(true);
    await fetchMarket();
    setRefreshing(false);
  };

  const handleBuyPress = (property) => {
    setCurrentProperty(property);
    setTransactionPin("");
    setShowBuyModal(true);
  };

  const confirmBuy = async () => {
    if (!transactionPin || transactionPin.length < 4) {
      showAlert("Error", "Transaction PIN must be at least 4 characters");
      return;
    }
    try {
      const token = await AsyncStorage.getItem("access_token");
      await buyProperty({
        token,
        property_id: currentProperty.id,
        transaction_pin: transactionPin,
        quantity: 1,
        target_price: 0,
        type: "MARKET_BUY",
      });
      showAlert("Success", `Purchased shares of ${currentProperty.title}`);
      setShowBuyModal(false);
      await fetchMarket();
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

  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <StatusBar barStyle="dark-content" backgroundColor="#FFFFFF" />
        <ActivityIndicator size="large" color="#6366F1" />
        <Text style={styles.loadingText}>Loading properties...</Text>
      </View>
    );
  }

  return (
    <>
      <StatusBar barStyle="dark-content" backgroundColor="#FFFFFF" />
      <View style={styles.container}>
        <View style={styles.header}>
          <View>
            <Text style={styles.headerTitle}>Market</Text>
            <Text style={styles.headerSubtitle}>
              {market.length} properties available
            </Text>
          </View>
          <TouchableOpacity style={styles.refreshButton} onPress={onRefresh}>
            <Text style={styles.refreshIcon}>↻</Text>
          </TouchableOpacity>
        </View>

        <ScrollView
          style={styles.scrollView}
          contentContainerStyle={styles.contentContainer}
          refreshControl={
            <RefreshControl
              refreshing={refreshing}
              onRefresh={onRefresh}
              colors={["#6366F1"]}
              tintColor="#6366F1"
            />
          }
        >
          {market.map((item) => (
            <View key={item.id} style={styles.propertyCard}>
              <View style={styles.propertyHeader}>
                <View style={styles.iconContainer}>
                  <Text style={styles.houseIcon}>🏠</Text>
                </View>
                <View style={styles.propertyTitleContainer}>
                  <Text style={styles.propertyTitle}>{item.title}</Text>
                  <View style={styles.statusBadge}>
                    <View style={styles.statusDot} />
                    <Text style={styles.statusText}>Available</Text>
                  </View>
                </View>
              </View>

              <Text style={styles.description}>{item.description}</Text>

              <View style={styles.addressCard}>
                <Text style={styles.addressIcon}>📍</Text>
                <Text style={styles.addressText}>{item.address}</Text>
              </View>

              <View style={styles.statsGrid}>
                <View style={styles.statItem}>
                  <Text style={styles.statLabel}>Valuation</Text>
                  <Text style={styles.statValue}>
                    Rs {parseFloat(item.total_valuation).toFixed(0)}
                  </Text>
                </View>
                <View style={styles.statDivider} />
                <View style={styles.statItem}>
                  <Text style={styles.statLabel}>Shares</Text>
                  <Text style={styles.statValue}>{item.available_shares}</Text>
                </View>
                <View style={styles.statDivider} />
                <View style={styles.statItem}>
                  <Text style={styles.statLabel}>Rent</Text>
                  <Text style={styles.statValue}>
                    Rs {parseFloat(item.accumulated_rent || 0).toFixed(0)}
                  </Text>
                </View>
              </View>

              <View style={styles.detailsRow}>
                <View style={styles.detailBox}>
                  <Text style={styles.detailIcon}>🛏️</Text>
                  <Text style={styles.detailLabel}>Bedrooms</Text>
                  <Text style={styles.detailValue}>{item.bedrooms}</Text>
                </View>
                <View style={styles.detailBox}>
                  <Text style={styles.detailIcon}>🚿</Text>
                  <Text style={styles.detailLabel}>Bathrooms</Text>
                  <Text style={styles.detailValue}>{item.bathrooms}</Text>
                </View>
                <View style={styles.detailBox}>
                  <Text style={styles.detailIcon}>💰</Text>
                  <Text style={styles.detailLabel}>Per Share</Text>
                  <Text style={styles.detailValue}>
                    Rs {parseFloat(item.price_per_share).toFixed(0)}
                  </Text>
                </View>
              </View>

              <TouchableOpacity
                style={styles.buyButton}
                onPress={() => handleBuyPress(item)}
              >
                <Text style={styles.buyButtonText}>Buy Shares</Text>
                <Text style={styles.buyButtonArrow}>→</Text>
              </TouchableOpacity>
            </View>
          ))}
        </ScrollView>

        <Modal visible={showBuyModal} transparent animationType="slide">
          <View style={styles.modalOverlay}>
            <View style={styles.modalContainer}>
              <View style={styles.modalHeader}>
                <Text style={styles.modalTitle}>Purchase Shares</Text>
                <TouchableOpacity onPress={() => setShowBuyModal(false)}>
                  <Text style={styles.closeButton}>✕</Text>
                </TouchableOpacity>
              </View>

              <View style={styles.propertyInfoModal}>
                <Text style={styles.modalPropertyTitle}>
                  {currentProperty?.title}
                </Text>
                <Text style={styles.modalPropertyPrice}>
                  Rs {parseFloat(currentProperty?.price_per_share || 0).toFixed(2)} per share
                </Text>
              </View>

              <View style={styles.inputContainer}>
                <Text style={styles.inputLabel}>Transaction PIN</Text>
                <TextInput
                  placeholder="Enter your PIN"
                  placeholderTextColor="#9CA3AF"
                  keyboardType="numeric"
                  secureTextEntry
                  style={styles.input}
                  value={transactionPin}
                  onChangeText={setTransactionPin}
                />
                <Text style={styles.inputHint}>
                  Minimum 4 characters required
                </Text>
              </View>

              <TouchableOpacity style={styles.confirmButton} onPress={confirmBuy}>
                <Text style={styles.confirmButtonText}>Confirm Purchase</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={styles.cancelButtonModal}
                onPress={() => setShowBuyModal(false)}
              >
                <Text style={styles.cancelButtonText}>Cancel</Text>
              </TouchableOpacity>
            </View>
          </View>
        </Modal>

        <Modal visible={showCustomAlert} transparent animationType="fade">
          <View style={styles.alertOverlay}>
            <View style={styles.alertBox}>
              <View
                style={[
                  styles.alertIconContainer,
                  {
                    backgroundColor:
                      alertTitle === "Success" ? "#D1FAE5" : "#FEE2E2",
                  },
                ]}
              >
                <Text style={styles.alertIcon}>
                  {alertTitle === "Success" ? "✓" : "!"}
                </Text>
              </View>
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
    </>
  );
}

const styles = StyleSheet.create({
  loadingContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: "#FFFFFF",
  },
  loadingText: {
    fontSize: 16,
    color: "#6B7280",
    fontWeight: "500",
    marginTop: 12,
  },
  container: {
    flex: 1,
    backgroundColor: "#F9FAFB",
  },
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingHorizontal: 20,
    paddingTop: 20,
    paddingBottom: 16,
    backgroundColor: "#FFFFFF",
    borderBottomWidth: 1,
    borderBottomColor: "#F3F4F6",
  },
  headerTitle: {
    fontSize: 28,
    fontWeight: "700",
    color: "#111827",
    marginBottom: 4,
  },
  headerSubtitle: {
    fontSize: 14,
    color: "#6B7280",
    fontWeight: "500",
  },
  refreshButton: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: "#F3F4F6",
    justifyContent: "center",
    alignItems: "center",
  },
  refreshIcon: {
    fontSize: 24,
    color: "#6366F1",
    fontWeight: "700",
  },
  scrollView: {
    flex: 1,
  },
  contentContainer: {
    paddingHorizontal: 20,
    paddingTop: 20,
    paddingBottom: 30,
  },
  propertyCard: {
    backgroundColor: "#FFFFFF",
    borderRadius: 24,
    padding: 20,
    marginBottom: 20,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 12,
    elevation: 3,
    borderWidth: 1,
    borderColor: "#F3F4F6",
  },
  propertyHeader: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 16,
  },
  iconContainer: {
    width: 56,
    height: 56,
    borderRadius: 16,
    backgroundColor: "#EEF2FF",
    justifyContent: "center",
    alignItems: "center",
    marginRight: 12,
  },
  houseIcon: {
    fontSize: 28,
  },
  propertyTitleContainer: {
    flex: 1,
  },
  propertyTitle: {
    fontSize: 18,
    fontWeight: "700",
    color: "#111827",
    marginBottom: 6,
  },
  statusBadge: {
    flexDirection: "row",
    alignItems: "center",
  },
  statusDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: "#10B981",
    marginRight: 6,
  },
  statusText: {
    fontSize: 12,
    color: "#10B981",
    fontWeight: "600",
  },
  description: {
    fontSize: 14,
    color: "#6B7280",
    lineHeight: 20,
    marginBottom: 16,
  },
  addressCard: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#F9FAFB",
    borderRadius: 12,
    padding: 12,
    marginBottom: 16,
  },
  addressIcon: {
    fontSize: 16,
    marginRight: 8,
  },
  addressText: {
    flex: 1,
    fontSize: 14,
    color: "#374151",
    fontWeight: "500",
  },
  statsGrid: {
    flexDirection: "row",
    backgroundColor: "#F9FAFB",
    borderRadius: 16,
    padding: 16,
    marginBottom: 16,
    alignItems: "center",
  },
  statItem: {
    flex: 1,
    alignItems: "center",
  },
  statDivider: {
    width: 1,
    height: 32,
    backgroundColor: "#E5E7EB",
    marginHorizontal: 8,
  },
  statLabel: {
    fontSize: 11,
    color: "#9CA3AF",
    fontWeight: "600",
    marginBottom: 6,
    textTransform: "uppercase",
    letterSpacing: 0.5,
  },
  statValue: {
    fontSize: 15,
    fontWeight: "700",
    color: "#111827",
  },
  detailsRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginBottom: 20,
  },
  detailBox: {
    flex: 1,
    backgroundColor: "#F9FAFB",
    borderRadius: 12,
    padding: 12,
    marginHorizontal: 4,
    alignItems: "center",
  },
  detailIcon: {
    fontSize: 20,
    marginBottom: 4,
  },
  detailLabel: {
    fontSize: 11,
    color: "#9CA3AF",
    fontWeight: "600",
    marginBottom: 4,
  },
  detailValue: {
    fontSize: 14,
    fontWeight: "700",
    color: "#111827",
  },
  buyButton: {
    flexDirection: "row",
    backgroundColor: "#6366F1",
    borderRadius: 16,
    paddingVertical: 16,
    justifyContent: "center",
    alignItems: "center",
    shadowColor: "#6366F1",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 4,
  },
  buyButtonText: {
    fontSize: 16,
    fontWeight: "700",
    color: "#FFFFFF",
    marginRight: 8,
  },
  buyButtonArrow: {
    fontSize: 18,
    fontWeight: "700",
    color: "#FFFFFF",
  },
  modalOverlay: {
    flex: 1,
    justifyContent: "flex-end",
    backgroundColor: "rgba(0, 0, 0, 0.5)",
  },
  modalContainer: {
    backgroundColor: "#FFFFFF",
    borderTopLeftRadius: 32,
    borderTopRightRadius: 32,
    padding: 24,
    paddingBottom: 40,
  },
  modalHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 20,
  },
  modalTitle: {
    fontSize: 24,
    fontWeight: "700",
    color: "#111827",
  },
  closeButton: {
    fontSize: 28,
    color: "#9CA3AF",
    fontWeight: "400",
  },
  propertyInfoModal: {
    backgroundColor: "#F9FAFB",
    borderRadius: 16,
    padding: 16,
    marginBottom: 24,
  },
  modalPropertyTitle: {
    fontSize: 16,
    fontWeight: "700",
    color: "#111827",
    marginBottom: 6,
  },
  modalPropertyPrice: {
    fontSize: 14,
    color: "#6366F1",
    fontWeight: "600",
  },
  inputContainer: {
    marginBottom: 24,
  },
  inputLabel: {
    fontSize: 14,
    fontWeight: "600",
    color: "#374151",
    marginBottom: 8,
  },
  input: {
    backgroundColor: "#F9FAFB",
    borderWidth: 2,
    borderColor: "#E5E7EB",
    borderRadius: 16,
    padding: 16,
    fontSize: 16,
    color: "#111827",
    fontWeight: "600",
  },
  inputHint: {
    fontSize: 12,
    color: "#9CA3AF",
    marginTop: 8,
  },
  confirmButton: {
    backgroundColor: "#6366F1",
    padding: 18,
    borderRadius: 16,
    marginBottom: 12,
    shadowColor: "#6366F1",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 4,
  },
  confirmButtonText: {
    color: "#FFFFFF",
    fontWeight: "700",
    textAlign: "center",
    fontSize: 16,
  },
  cancelButtonModal: {
    backgroundColor: "#F3F4F6",
    padding: 18,
    borderRadius: 16,
  },
  cancelButtonText: {
    color: "#6B7280",
    fontWeight: "700",
    textAlign: "center",
    fontSize: 16,
  },
  alertOverlay: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: "rgba(0, 0, 0, 0.5)",
  },
  alertBox: {
    width: "85%",
    backgroundColor: "#FFFFFF",
    borderRadius: 24,
    padding: 28,
    alignItems: "center",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.15,
    shadowRadius: 20,
    elevation: 10,
  },
  alertIconContainer: {
    width: 56,
    height: 56,
    borderRadius: 28,
    justifyContent: "center",
    alignItems: "center",
    marginBottom: 16,
  },
  alertIcon: {
    fontSize: 32,
    fontWeight: "700",
    color: "#10B981",
  },
  alertTitle: {
    fontSize: 20,
    fontWeight: "700",
    color: "#111827",
    marginBottom: 8,
  },
  alertMessage: {
    fontSize: 15,
    color: "#6B7280",
    marginBottom: 24,
    textAlign: "center",
    lineHeight: 22,
  },
  alertButton: {
    backgroundColor: "#6366F1",
    paddingVertical: 14,
    paddingHorizontal: 40,
    borderRadius: 16,
  },
  alertButtonText: {
    color: "#FFFFFF",
    fontWeight: "700",
    fontSize: 16,
  },
});