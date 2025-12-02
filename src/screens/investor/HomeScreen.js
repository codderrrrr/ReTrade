import AsyncStorage from "@react-native-async-storage/async-storage";
import { useEffect, useState } from "react";
import {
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
import { getPortfolio, getUserProfile, sellProperty } from "../../api";

export default function HomeScreen() {
  const [user, setUser] = useState(null);
  const [portfolio, setPortfolio] = useState([]);
  const [showSellModal, setShowSellModal] = useState(false);
  const [currentSellProperty, setCurrentSellProperty] = useState(null);
  const [sellQuantity, setSellQuantity] = useState("");
  const [transactionPin, setTransactionPin] = useState("");
  const [refreshing, setRefreshing] = useState(false);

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

  const filterActivePortfolio = (portfolioData) =>
    portfolioData.filter((item) => item.share_count > 0);

  const fetchData = async () => {
    try {
      const token = await AsyncStorage.getItem("access_token");
      const userData = await getUserProfile(token);
      setUser(userData);

      const portfolioData = await getPortfolio(token);
      setPortfolio(filterActivePortfolio(portfolioData));
    } catch (err) {
      console.log(err);
      showAlert("Error", "Failed to load data");
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const onRefresh = async () => {
    setRefreshing(true);
    await fetchData();
    setRefreshing(false);
  };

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
      const token = await AsyncStorage.getItem("access_token");
      await sellProperty({
        token,
        property_id: currentSellProperty.asset.id,
        transaction_pin: transactionPin,
        quantity: quantityToSell,
        target_price: 0,
      });

      showAlert(
        "Success",
        `Sold ${quantityToSell} shares of ${currentSellProperty.asset.title}`
      );
      setShowSellModal(false);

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
      <View style={styles.loadingContainer}>
        <StatusBar barStyle="dark-content" backgroundColor="#FFFFFF" />
        <Text style={styles.loadingText}>Loading...</Text>
      </View>
    );
  }

  const totalValue = portfolio.reduce(
    (sum, item) => sum + parseFloat(item.unrealized_profit || 0),
    0
  );

  return (
    <>
      <StatusBar barStyle="dark-content" backgroundColor="#FFFFFF" />
      <ScrollView
        style={styles.container}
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
        <View style={styles.header}>
          <View>
            <Text style={styles.greeting}>Welcome back,</Text>
            <Text style={styles.userName}>{user.full_name}</Text>
          </View>
          <TouchableOpacity style={styles.refreshButton} onPress={onRefresh}>
            <Text style={styles.refreshIcon}>↻</Text>
          </TouchableOpacity>
        </View>

        <View style={styles.balanceCard}>
          <View style={styles.balanceHeader}>
            <Text style={styles.balanceLabel}>Total Balance</Text>
            <View style={styles.badge}>
              <Text style={styles.badgeText}>ACTIVE</Text>
            </View>
          </View>
          <Text style={styles.balanceAmount}>Rs {user.wallet_balance}</Text>
          <View style={styles.profitContainer}>
            <Text
              style={[
                styles.profitText,
                { color: totalValue >= 0 ? "#10B981" : "#EF4444" },
              ]}
            >
              {totalValue >= 0 ? "+" : ""}Rs {totalValue.toFixed(2)}
            </Text>
            <Text style={styles.profitLabel}>Total P/L</Text>
          </View>
        </View>

        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle}>Portfolio Holdings</Text>
          <Text style={styles.itemCount}>{portfolio.length} assets</Text>
        </View>

        {portfolio.length === 0 ? (
          <View style={styles.emptyState}>
            <Text style={styles.emptyIcon}>📊</Text>
            <Text style={styles.emptyTitle}>No Holdings Yet</Text>
            <Text style={styles.emptyText}>
              Start investing to see your portfolio here
            </Text>
          </View>
        ) : (
          portfolio.map((item) => (
            <View key={item.id} style={styles.propertyCard}>
              <View style={styles.propertyHeader}>
                <View style={styles.propertyIcon}>
                  <Text style={styles.iconText}>🏠</Text>
                </View>
                <View style={styles.propertyInfo}>
                  <Text style={styles.propertyTitle}>{item.asset.title}</Text>
                  <Text style={styles.shareCount}>
                    {item.share_count} shares
                  </Text>
                </View>
                <TouchableOpacity
                  style={styles.sellButton}
                  onPress={() => handleSellPress(item)}
                >
                  <Text style={styles.sellButtonText}>Sell</Text>
                </TouchableOpacity>
              </View>

              <View style={styles.divider} />

              <View style={styles.metricsRow}>
                <View style={styles.metric}>
                  <Text style={styles.metricLabel}>Invested</Text>
                  <Text style={styles.metricValue}>
                    Rs {item.average_buy_price}
                  </Text>
                </View>
                <View style={styles.metricDivider} />
                <View style={styles.metric}>
                  <Text style={styles.metricLabel}>Current</Text>
                  <Text style={styles.metricValue}>
                    Rs {item.current_market_price}
                  </Text>
                </View>
                <View style={styles.metricDivider} />
                <View style={styles.metric}>
                  <Text style={styles.metricLabel}>P/L</Text>
                  <Text
                    style={[
                      styles.metricValue,
                      {
                        color:
                          parseFloat(item.unrealized_profit) >= 0
                            ? "#10B981"
                            : "#EF4444",
                      },
                    ]}
                  >
                    {parseFloat(item.unrealized_profit) >= 0 ? "+" : ""}
                    {item.unrealized_profit}
                  </Text>
                </View>
              </View>
            </View>
          ))
        )}
      </ScrollView>

      <Modal visible={showSellModal} transparent animationType="slide">
        <View style={styles.modalOverlay}>
          <View style={styles.modalContainer}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Sell Shares</Text>
              <TouchableOpacity onPress={() => setShowSellModal(false)}>
                <Text style={styles.closeButton}>✕</Text>
              </TouchableOpacity>
            </View>
            <Text style={styles.modalSubtitle}>
              {currentSellProperty?.asset.title}
            </Text>
            <Text style={styles.modalInfo}>
              Available: {currentSellProperty?.share_count} shares
            </Text>

            <View style={styles.inputContainer}>
              <Text style={styles.inputLabel}>Quantity to Sell</Text>
              <TextInput
                placeholder="Enter quantity"
                placeholderTextColor="#9CA3AF"
                keyboardType="numeric"
                style={styles.input}
                value={sellQuantity}
                onChangeText={setSellQuantity}
              />
            </View>

            <View style={styles.inputContainer}>
              <Text style={styles.inputLabel}>Enter Transaction PIN</Text>
              <TextInput
                placeholder="Enter Transaction PIN"
                placeholderTextColor="#9CA3AF"
                keyboardType="numeric"
                style={styles.input}
                value={transactionPin}
                onChangeText={setTransactionPin}
              />
            </View>

            <TouchableOpacity style={styles.confirmButton} onPress={confirmSell}>
              <Text style={styles.confirmButtonText}>Confirm Sale</Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={styles.cancelButtonModal}
              onPress={() => setShowSellModal(false)}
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
  },
  container: {
    flex: 1,
    backgroundColor: "#F9FAFB",
  },
  contentContainer: {
    paddingHorizontal: 20,
    paddingTop: 20,
    paddingBottom: 30,
  },
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 24,
  },
  greeting: {
    fontSize: 14,
    color: "#6B7280",
    fontWeight: "500",
    marginBottom: 4,
  },
  userName: {
    fontSize: 28,
    fontWeight: "700",
    color: "#111827",
  },
  refreshButton: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: "#FFFFFF",
    justifyContent: "center",
    alignItems: "center",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 3,
  },
  refreshIcon: {
    fontSize: 24,
    color: "#6366F1",
    fontWeight: "700",
  },
  balanceCard: {
    backgroundColor: "#6366F1",
    borderRadius: 24,
    padding: 24,
    marginBottom: 32,
    shadowColor: "#6366F1",
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.3,
    shadowRadius: 16,
    elevation: 8,
  },
  balanceHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 12,
  },
  balanceLabel: {
    fontSize: 14,
    color: "#E0E7FF",
    fontWeight: "600",
    letterSpacing: 0.5,
  },
  badge: {
    backgroundColor: "rgba(255, 255, 255, 0.2)",
    paddingHorizontal: 12,
    paddingVertical: 4,
    borderRadius: 12,
  },
  badgeText: {
    color: "#FFFFFF",
    fontSize: 10,
    fontWeight: "700",
    letterSpacing: 1,
  },
  balanceAmount: {
    fontSize: 40,
    fontWeight: "800",
    color: "#FFFFFF",
    marginBottom: 16,
    letterSpacing: -1,
  },
  profitContainer: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  profitText: {
    fontSize: 18,
    fontWeight: "700",
  },
  profitLabel: {
    fontSize: 14,
    color: "#E0E7FF",
    fontWeight: "500",
  },
  sectionHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 16,
  },
  sectionTitle: {
    fontSize: 22,
    fontWeight: "700",
    color: "#111827",
  },
  itemCount: {
    fontSize: 14,
    color: "#6B7280",
    fontWeight: "600",
  },
  emptyState: {
    alignItems: "center",
    paddingVertical: 60,
    paddingHorizontal: 40,
  },
  emptyIcon: {
    fontSize: 64,
    marginBottom: 16,
  },
  emptyTitle: {
    fontSize: 20,
    fontWeight: "700",
    color: "#111827",
    marginBottom: 8,
  },
  emptyText: {
    fontSize: 14,
    color: "#6B7280",
    textAlign: "center",
    lineHeight: 20,
  },
  propertyCard: {
    backgroundColor: "#FFFFFF",
    borderRadius: 20,
    padding: 20,
    marginBottom: 16,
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
  propertyIcon: {
    width: 48,
    height: 48,
    borderRadius: 14,
    backgroundColor: "#EEF2FF",
    justifyContent: "center",
    alignItems: "center",
    marginRight: 12,
  },
  iconText: {
    fontSize: 24,
  },
  propertyInfo: {
    flex: 1,
  },
  propertyTitle: {
    fontSize: 17,
    fontWeight: "700",
    color: "#111827",
    marginBottom: 4,
  },
  shareCount: {
    fontSize: 14,
    color: "#6B7280",
    fontWeight: "500",
  },
  sellButton: {
    backgroundColor: "#EF4444",
    paddingVertical: 8,
    paddingHorizontal: 20,
    borderRadius: 12,
  },
  sellButtonText: {
    color: "#FFFFFF",
    fontWeight: "700",
    fontSize: 14,
  },
  divider: {
    height: 1,
    backgroundColor: "#F3F4F6",
    marginBottom: 16,
  },
  metricsRow: {
    flexDirection: "row",
    justifyContent: "space-between",
  },
  metric: {
    flex: 1,
    alignItems: "center",
  },
  metricDivider: {
    width: 1,
    backgroundColor: "#F3F4F6",
    marginHorizontal: 8,
  },
  metricLabel: {
    fontSize: 12,
    color: "#9CA3AF",
    fontWeight: "600",
    marginBottom: 6,
    textTransform: "uppercase",
    letterSpacing: 0.5,
  },
  metricValue: {
    fontSize: 16,
    fontWeight: "700",
    color: "#111827",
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
    marginBottom: 8,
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
  modalSubtitle: {
    fontSize: 16,
    color: "#6B7280",
    marginBottom: 4,
    fontWeight: "600",
  },
  modalInfo: {
    fontSize: 14,
    color: "#9CA3AF",
    marginBottom: 24,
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