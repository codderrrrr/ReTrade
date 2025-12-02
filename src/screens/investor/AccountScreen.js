import AsyncStorage from "@react-native-async-storage/async-storage";
import { router } from "expo-router";
import React, { useEffect, useState } from "react";
import {
    Alert,
    Animated,
    Modal,
    RefreshControl,
    ScrollView,
    StatusBar,
    StyleSheet,
    Text,
    TextInput,
    TouchableOpacity,
    View,
} from "react-native";
import { addFunds, getUserProfile, withdrawFunds } from "../../api";

export default function AccountScreen() {
  const [user, setUser] = useState(null);
  const [walletBalance, setWalletBalance] = useState(0);
  const [refreshing, setRefreshing] = useState(false);

  const [amount, setAmount] = useState("");
  const [pin, setPin] = useState("1234");
  const [bankDetails, setBankDetails] = useState("My Bank");

  const [showAddModal, setShowAddModal] = useState(false);
  const [showWithdrawModal, setShowWithdrawModal] = useState(false);

  const [loggingOut, setLoggingOut] = useState(false);
  const scaleAnim = useState(new Animated.Value(1))[0];

  const fetchData = async () => {
    try {
      const token = await AsyncStorage.getItem("access_token");
      const userData = await getUserProfile(token);
      setUser(userData);
      setWalletBalance(userData.wallet_balance || 0);
    } catch (error) {
      console.log("Error fetching user:", error);
      Alert.alert("Error", "Failed to fetch user profile");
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

  if (!user) {
    return (
      <View style={styles.loadingContainer}>
        <StatusBar barStyle="dark-content" backgroundColor="#FFFFFF" />
        <Text style={styles.loadingText}>Loading...</Text>
      </View>
    );
  }

  const handleAddFunds = async () => {
    if (!amount || isNaN(amount)) {
      Alert.alert("Invalid Amount", "Please enter a valid number.");
      return;
    }
    try {
      const token = await AsyncStorage.getItem("access_token");
      const response = await addFunds(token, parseFloat(amount));
      Alert.alert("Success", `Added Rs. ${response.amount} to your wallet`);
      setWalletBalance(walletBalance + parseFloat(response.amount));
      setAmount("");
      setShowAddModal(false);
      await fetchData();
    } catch (err) {
      console.log(err);
      Alert.alert("Error", err.response?.data?.detail || err.message);
    }
  };

  const handleWithdrawFunds = async () => {
    if (!amount || isNaN(amount)) {
      Alert.alert("Invalid Amount", "Please enter a valid number.");
      return;
    }
    try {
      const token = await AsyncStorage.getItem("access_token");
      await withdrawFunds(token, parseFloat(amount), pin, bankDetails);
      Alert.alert("Success", `Withdrawal request of Rs. ${amount} submitted`);
      setAmount("");
      setShowWithdrawModal(false);
      await fetchData();
    } catch (err) {
      console.log(err);
      Alert.alert("Error", err.response?.data?.detail || err.message);
    }
  };

  const handleLogout = async () => {
    Alert.alert("Logout", "Are you sure you want to logout?", [
      { text: "Cancel", style: "cancel" },
      {
        text: "Logout",
        style: "destructive",
        onPress: async () => {
          setLoggingOut(true);

          Animated.sequence([
            Animated.timing(scaleAnim, {
              toValue: 0.95,
              duration: 100,
              useNativeDriver: true,
            }),
            Animated.timing(scaleAnim, {
              toValue: 1,
              duration: 100,
              useNativeDriver: true,
            }),
          ]).start();

          try {
            await AsyncStorage.removeItem("access_token");
            setTimeout(() => {
              setLoggingOut(false);
              router.replace("login");
            }, 800);
          } catch (error) {
            console.error("Logout error:", error);
            Alert.alert("Error", "Failed to logout. Please try again.");
            setLoggingOut(false);
          }
        },
      },
    ]);
  };

  return (
    <>
      <StatusBar barStyle="dark-content" backgroundColor="#FFFFFF" />
      <View style={styles.container}>
        <View style={styles.header}>
          <Text style={styles.headerTitle}>Account</Text>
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
          <View style={styles.profileCard}>
            <View style={styles.avatarContainer}>
              <Text style={styles.avatar}>
                {user.full_name
                  ? user.full_name.substring(0, 2).toUpperCase()
                  : "US"}
              </Text>
            </View>

            <Text style={styles.userName}>{user.full_name}</Text>
            <View style={styles.roleBadge}>
              <Text style={styles.roleText}>{user.role || "Investor"}</Text>
            </View>
          </View>

          <View style={styles.walletCard}>
            <View style={styles.walletHeader}>
              <Text style={styles.walletLabel}>Wallet Balance</Text>
              <View style={styles.walletBadge}>
                <Text style={styles.walletBadgeText}>ACTIVE</Text>
              </View>
            </View>
            <Text style={styles.walletAmount}>Rs. {walletBalance}</Text>
          </View>

          <Text style={styles.sectionTitle}>Account Details</Text>

          <View style={styles.infoCard}>
            <View style={styles.infoRow}>
              <View style={styles.infoIconContainer}>
                <Text style={styles.infoIcon}>📧</Text>
              </View>
              <View style={styles.infoContent}>
                <Text style={styles.infoLabel}>Email Address</Text>
                <Text style={styles.infoValue}>{user.email}</Text>
              </View>
            </View>
          </View>

          <Text style={styles.sectionTitle}>Wallet Actions</Text>

          <TouchableOpacity
            style={styles.actionCard}
            onPress={() => setShowAddModal(true)}
          >
            <View style={styles.actionIconContainer}>
              <Text style={styles.actionIcon}>💳</Text>
            </View>
            <View style={styles.actionContent}>
              <Text style={styles.actionTitle}>Add Funds</Text>
              <Text style={styles.actionSubtitle}>
                Deposit money to your wallet
              </Text>
            </View>
            <Text style={styles.actionArrow}>›</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.actionCard}
            onPress={() => setShowWithdrawModal(true)}
          >
            <View style={styles.actionIconContainer}>
              <Text style={styles.actionIcon}>💰</Text>
            </View>
            <View style={styles.actionContent}>
              <Text style={styles.actionTitle}>Withdraw Funds</Text>
              <Text style={styles.actionSubtitle}>
                Transfer money to your bank
              </Text>
            </View>
            <Text style={styles.actionArrow}>›</Text>
          </TouchableOpacity>

          <Text style={styles.sectionTitle}>Settings</Text>

          <TouchableOpacity style={styles.logoutCard} onPress={handleLogout}>
            <View style={[styles.actionIconContainer, styles.logoutIconBg]}>
              <Text style={styles.actionIcon}>🚪</Text>
            </View>
            <View style={styles.actionContent}>
              <Text style={[styles.actionTitle, styles.logoutText]}>
                Logout
              </Text>
              <Text style={styles.actionSubtitle}>
                Sign out of your account
              </Text>
            </View>
            <Text style={[styles.actionArrow, styles.logoutText]}>›</Text>
          </TouchableOpacity>
        </ScrollView>

        {/* ADD FUNDS MODAL */}
        <Modal visible={showAddModal} transparent animationType="slide">
          <View style={styles.modalOverlay}>
            <View style={styles.modalContainer}>
              <View style={styles.modalHeader}>
                <Text style={styles.modalTitle}>Add Funds</Text>
                <TouchableOpacity onPress={() => setShowAddModal(false)}>
                  <Text style={styles.closeButton}>✕</Text>
                </TouchableOpacity>
              </View>

              <View style={styles.modalInfo}>
                <Text style={styles.modalInfoIcon}>💳</Text>
                <Text style={styles.modalInfoText}>
                  Add money to your wallet balance
                </Text>
              </View>

              <View style={styles.inputContainer}>
                <Text style={styles.inputLabel}>Amount (Rs.)</Text>
                <TextInput
                  placeholder="Enter amount"
                  placeholderTextColor="#9CA3AF"
                  keyboardType="numeric"
                  value={amount}
                  onChangeText={setAmount}
                  style={styles.input}
                />
              </View>

              <TouchableOpacity
                style={styles.confirmButton}
                onPress={handleAddFunds}
              >
                <Text style={styles.confirmButtonText}>Add Funds</Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={styles.cancelButtonModal}
                onPress={() => setShowAddModal(false)}
              >
                <Text style={styles.cancelButtonText}>Cancel</Text>
              </TouchableOpacity>
            </View>
          </View>
        </Modal>

        {/* WITHDRAW MODAL */}
        <Modal visible={showWithdrawModal} transparent animationType="slide">
          <View style={styles.modalOverlay}>
            <View style={styles.modalContainer}>
              <View style={styles.modalHeader}>
                <Text style={styles.modalTitle}>Withdraw Funds</Text>
                <TouchableOpacity onPress={() => setShowWithdrawModal(false)}>
                  <Text style={styles.closeButton}>✕</Text>
                </TouchableOpacity>
              </View>

              <View style={styles.modalInfo}>
                <Text style={styles.modalInfoIcon}>💰</Text>
                <Text style={styles.modalInfoText}>
                  Transfer money to your bank account
                </Text>
              </View>

              <View style={styles.inputContainer}>
                <Text style={styles.inputLabel}>Amount (Rs.)</Text>
                <TextInput
                  placeholder="Enter amount"
                  placeholderTextColor="#9CA3AF"
                  keyboardType="numeric"
                  value={amount}
                  onChangeText={setAmount}
                  style={styles.input}
                />
              </View>

              <View style={styles.inputContainer}>
                <Text style={styles.inputLabel}>Bank Details</Text>
                <TextInput
                  placeholder="Enter bank details"
                  placeholderTextColor="#9CA3AF"
                  value={bankDetails}
                  onChangeText={setBankDetails}
                  style={styles.input}
                />
              </View>

              <View style={styles.inputContainer}>
                <Text style={styles.inputLabel}>Transaction PIN</Text>
                <TextInput
                  placeholder="Enter PIN"
                  placeholderTextColor="#9CA3AF"
                  secureTextEntry
                  keyboardType="numeric"
                  value={pin}
                  onChangeText={setPin}
                  style={styles.input}
                />
              </View>

              <TouchableOpacity
                style={styles.confirmButton}
                onPress={handleWithdrawFunds}
              >
                <Text style={styles.confirmButtonText}>Withdraw Funds</Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={styles.cancelButtonModal}
                onPress={() => setShowWithdrawModal(false)}
              >
                <Text style={styles.cancelButtonText}>Cancel</Text>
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
  profileCard: {
    backgroundColor: "#FFFFFF",
    borderRadius: 24,
    paddingVertical: 32,
    paddingHorizontal: 20,
    alignItems: "center",
    marginBottom: 20,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 12,
    elevation: 3,
    borderWidth: 1,
    borderColor: "#F3F4F6",
  },
  avatarContainer: {
    width: 88,
    height: 88,
    borderRadius: 44,
    backgroundColor: "#6366F1",
    justifyContent: "center",
    alignItems: "center",
    marginBottom: 16,
    shadowColor: "#6366F1",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 4,
  },
  avatar: {
    fontSize: 36,
    fontWeight: "700",
    color: "#FFFFFF",
  },
  userName: {
    fontSize: 24,
    fontWeight: "700",
    color: "#111827",
    marginBottom: 8,
  },
  roleBadge: {
    backgroundColor: "#EEF2FF",
    paddingHorizontal: 16,
    paddingVertical: 6,
    borderRadius: 12,
  },
  roleText: {
    fontSize: 13,
    color: "#6366F1",
    fontWeight: "700",
    letterSpacing: 0.5,
  },
  walletCard: {
    backgroundColor: "#6366F1",
    borderRadius: 20,
    padding: 24,
    marginBottom: 24,
    shadowColor: "#6366F1",
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.3,
    shadowRadius: 12,
    elevation: 6,
  },
  walletHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 12,
  },
  walletLabel: {
    fontSize: 13,
    color: "#E0E7FF",
    fontWeight: "600",
    letterSpacing: 0.5,
    textTransform: "uppercase",
  },
  walletBadge: {
    backgroundColor: "rgba(255, 255, 255, 0.2)",
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 8,
  },
  walletBadgeText: {
    color: "#FFFFFF",
    fontSize: 10,
    fontWeight: "700",
    letterSpacing: 1,
  },
  walletAmount: {
    fontSize: 36,
    fontWeight: "800",
    color: "#FFFFFF",
    letterSpacing: -1,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: "700",
    color: "#111827",
    marginBottom: 12,
    marginTop: 8,
  },
  infoCard: {
    backgroundColor: "#FFFFFF",
    borderRadius: 16,
    marginBottom: 24,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.06,
    shadowRadius: 8,
    elevation: 2,
    borderWidth: 1,
    borderColor: "#F3F4F6",
  },
  infoRow: {
    flexDirection: "row",
    alignItems: "center",
    padding: 16,
  },
  infoIconContainer: {
    width: 44,
    height: 44,
    borderRadius: 12,
    backgroundColor: "#F9FAFB",
    justifyContent: "center",
    alignItems: "center",
    marginRight: 12,
  },
  infoIcon: {
    fontSize: 20,
  },
  infoContent: {
    flex: 1,
  },
  infoLabel: {
    fontSize: 12,
    color: "#9CA3AF",
    fontWeight: "600",
    marginBottom: 4,
  },
  infoValue: {
    fontSize: 15,
    color: "#111827",
    fontWeight: "600",
  },
  actionCard: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#FFFFFF",
    borderRadius: 16,
    padding: 16,
    marginBottom: 12,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.06,
    shadowRadius: 8,
    elevation: 2,
    borderWidth: 1,
    borderColor: "#F3F4F6",
  },
  actionIconContainer: {
    width: 48,
    height: 48,
    borderRadius: 14,
    backgroundColor: "#EEF2FF",
    justifyContent: "center",
    alignItems: "center",
    marginRight: 12,
  },
  actionIcon: {
    fontSize: 24,
  },
  actionContent: {
    flex: 1,
  },
  actionTitle: {
    fontSize: 16,
    fontWeight: "700",
    color: "#111827",
    marginBottom: 4,
  },
  actionSubtitle: {
    fontSize: 13,
    color: "#6B7280",
    fontWeight: "500",
  },
  actionArrow: {
    fontSize: 28,
    color: "#D1D5DB",
    fontWeight: "300",
  },
  logoutCard: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#FFFFFF",
    borderRadius: 16,
    padding: 16,
    marginBottom: 12,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.06,
    shadowRadius: 8,
    elevation: 2,
    borderWidth: 1,
    borderColor: "#FEE2E2",
  },
  logoutIconBg: {
    backgroundColor: "#FEE2E2",
  },
  logoutText: {
    color: "#EF4444",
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
  modalInfo: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#F9FAFB",
    borderRadius: 16,
    padding: 16,
    marginBottom: 24,
  },
  modalInfoIcon: {
    fontSize: 28,
    marginRight: 12,
  },
  modalInfoText: {
    flex: 1,
    fontSize: 14,
    color: "#6B7280",
    fontWeight: "500",
    lineHeight: 20,
  },
  inputContainer: {
    marginBottom: 16,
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
    marginTop: 8,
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
});