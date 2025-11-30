import { useEffect, useState } from "react";
import {
  Alert,
  Modal,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import { addFunds, getUserProfile, withdrawFunds } from "../../api/api";

export default function AccountScreen() {
  const [user, setUser] = useState(null);
  const [walletBalance, setWalletBalance] = useState(0);

  const [amount, setAmount] = useState(""); 
  const [pin, setPin] = useState("1234");
  const [bankDetails, setBankDetails] = useState("My Bank");
  const [showAddModal, setShowAddModal] = useState(false);
  const [showWithdrawModal, setShowWithdrawModal] = useState(false);

  const token =
    "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJzdWIiOiJ1c2VyMkBleGFtcGxlLmNvbSIsInJvbGUiOiJJTlZFU1RPUiIsImV4cCI6MTc2NDUyNzI4MX0.EMmy9nh-PTHqQEcyiO2vd9Z0UKdZ7dg_jA2E8z4ZgM4";

  useEffect(() => {
    const fetchData = async () => {
      try {
        const userData = await getUserProfile(token);
        setUser(userData);
        setWalletBalance(userData.wallet_balance || 0);
      } catch (error) {
        console.log("Error fetching user:", error);
        Alert.alert("Error", "Failed to fetch user profile");
      }
    };
    fetchData();
  }, []);

  if (!user) {
    return (
      <View style={styles.loading}>
        <Text style={{ color: "#fff" }}>Loading...</Text>
      </View>
    );
  }

  const handleAddFunds = async () => {
    if (!amount || isNaN(amount)) {
      Alert.alert("Invalid Amount", "Please enter a valid number.");
      return;
    }
    try {
      const response = await addFunds(token, parseFloat(amount));
      Alert.alert("Success", `Added Rs. ${response.amount} to your wallet`);
      setWalletBalance(parseFloat(walletBalance) + parseFloat(response.amount));
      setShowAddModal(false);
      setAmount("");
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
      await withdrawFunds(token, parseFloat(amount), pin, bankDetails);
      Alert.alert(
        "Success",
        `Withdrawal request of Rs. ${amount} submitted`
      );
      setShowWithdrawModal(false);
      setAmount("");
    } catch (err) {
      console.log(err);
      Alert.alert("Error", err.response?.data?.detail || err.message);
    }
  };

  const handleLogout = () => {
    Alert.alert(
      "Logout",
      "Are you sure you want to logout?",
      [
        {
          text: "Cancel",
          style: "cancel",
        },
        {
          text: "Logout",
          style: "destructive",
          onPress: () => {
            console.log("User logged out");
          },
        },
      ],
      { cancelable: true }
    );
  };

  return (
    <ScrollView
      style={styles.container}
      contentContainerStyle={{ paddingBottom: 30 }}
    >
      <View style={styles.emptyHeader} />

      {/* ===== Profile Card (KEEP AVATAR AS BEFORE) ===== */}
      <View style={styles.profileCard}>
        <View style={styles.avatarContainer}>
          <Text style={styles.avatar}>
            {user.full_name
              ? user.full_name.substring(0, 2).toUpperCase()
              : "US"}
          </Text>
        </View>
        <Text style={styles.userName}>{user.full_name}</Text>
        <Text style={styles.accountType}>{user.role || "Investor"}</Text>
      </View>

      {/* Account Info */}
      <Text style={styles.sectionTitle}>Account Information</Text>
      <View style={styles.infoCard}>
        <View style={styles.infoRow}>
          <Text style={styles.infoLabel}>Email</Text>
          <Text style={styles.infoValue}>{user.email}</Text>
        </View>
        <View style={[styles.infoRow, styles.borderTop]}>
          <Text style={styles.infoLabel}>Wallet Balance</Text>
          <Text style={styles.infoValue}>Rs. {walletBalance}</Text>
        </View>
      </View>

      {/* Wallet Actions */}
      <Text style={styles.sectionTitle}>Wallet Actions</Text>

      <TouchableOpacity
        style={styles.settingButton}
        onPress={() => setShowAddModal(true)}
      >
        <Text style={styles.settingText}>Add Funds</Text>
        <Text style={styles.arrow}>›</Text>
      </TouchableOpacity>

      <TouchableOpacity
        style={styles.settingButton}
        onPress={() => setShowWithdrawModal(true)}
      >
        <Text style={styles.settingText}>Withdraw Funds</Text>
        <Text style={styles.arrow}>›</Text>
      </TouchableOpacity>

      <Text style={styles.sectionTitle}>More</Text>
      <TouchableOpacity
        style={[styles.settingButton, styles.dangerButton]}
        onPress={handleLogout}
      >
        <Text style={[styles.settingText, styles.dangerText]}>Logout</Text>
        <Text style={[styles.arrow, styles.dangerText]}>›</Text>
      </TouchableOpacity>

      {/* ===== Add Funds Modal ===== */}
      <Modal visible={showAddModal} transparent animationType="fade">
        <View style={styles.modalOverlay}>
          <View style={styles.modalContainer}>
            <Text style={styles.modalTitle}>Add Funds</Text>
            <TextInput
              placeholder="Enter amount"
              placeholderTextColor="#888"
              keyboardType="numeric"
              style={styles.modalInput}
              value={amount}
              onChangeText={setAmount}
            />
            <TouchableOpacity
              style={styles.modalButton}
              onPress={handleAddFunds}
            >
              <Text style={styles.modalButtonText}>Add</Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={[styles.modalButton, styles.cancelButton]}
              onPress={() => setShowAddModal(false)}
            >
              <Text style={styles.modalButtonText}>Cancel</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>

      {/* ===== Withdraw Modal ===== */}
      <Modal visible={showWithdrawModal} transparent animationType="fade">
        <View style={styles.modalOverlay}>
          <View style={styles.modalContainer}>
            <Text style={styles.modalTitle}>Withdraw Funds</Text>
            <TextInput
              placeholder="Enter amount"
              placeholderTextColor="#888"
              keyboardType="numeric"
              style={styles.modalInput}
              value={amount}
              onChangeText={setAmount}
            />
            <TextInput
              placeholder="Bank Details"
              placeholderTextColor="#888"
              style={styles.modalInput}
              value={bankDetails}
              onChangeText={setBankDetails}
            />
            <TextInput
              placeholder="Transaction PIN"
              placeholderTextColor="#888"
              keyboardType="numeric"
              style={styles.modalInput}
              value={pin}
              onChangeText={setPin}
              secureTextEntry
            />
            <TouchableOpacity
              style={styles.modalButton}
              onPress={handleWithdrawFunds}
            >
              <Text style={styles.modalButtonText}>Withdraw</Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={[styles.modalButton, styles.cancelButton]}
              onPress={() => setShowWithdrawModal(false)}
            >
              <Text style={styles.modalButtonText}>Cancel</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#121212", paddingHorizontal: 16 },
  emptyHeader: { height: 45 },
  loading: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: "#121212",
  },
  profileCard: {
    backgroundColor: "#1E1E1E",
    borderRadius: 20,
    paddingVertical: 30,
    paddingHorizontal: 20,
    alignItems: "center",
    marginBottom: 24,
  },
  avatarContainer: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: "#4EFFA5",
    justifyContent: "center",
    alignItems: "center",
    marginBottom: 16,
  },
  avatar: { fontSize: 32, fontWeight: "700", color: "#121212" },
  userName: { fontSize: 24, fontWeight: "700", color: "#FFF", marginBottom: 4 },
  accountType: { fontSize: 14, color: "#4EFFA5", fontWeight: "600" },
  sectionTitle: { fontSize: 18, fontWeight: "700", color: "#FFF", marginBottom: 12, marginTop: 12 },
  infoCard: {
    backgroundColor: "#242424",
    borderRadius: 12,
    marginBottom: 20,
    overflow: "hidden",
  },
  infoRow: {
    paddingVertical: 12,
    paddingHorizontal: 16,
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  borderTop: { borderTopWidth: 1, borderTopColor: "#333333" },
  infoLabel: { fontSize: 14, color: "#B0B0B0", fontWeight: "500" },
  infoValue: { fontSize: 14, color: "#FFF", fontWeight: "600" },
  settingButton: {
    backgroundColor: "#242424",
    borderRadius: 12,
    paddingVertical: 14,
    paddingHorizontal: 16,
    marginBottom: 10,
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  settingText: { fontSize: 16, fontWeight: "600", color: "#E5E5E5" },
  arrow: { fontSize: 20, color: "#888" },
  dangerButton: { backgroundColor: "#2a1a1a" },
  dangerText: { color: "#FF5C5C" },

  /* MODAL STYLES */
  modalOverlay: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.7)",
    justifyContent: "center",
    alignItems: "center",
  },
  modalContainer: {
    width: "85%",
    backgroundColor: "#1E1E1E",
    borderRadius: 16,
    padding: 20,
  },
  modalTitle: { fontSize: 20, fontWeight: "700", color: "#FFF", marginBottom: 12 },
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
});
