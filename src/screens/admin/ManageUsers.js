import AsyncStorage from "@react-native-async-storage/async-storage";
import React, { useEffect, useState } from "react";
import {
  ActivityIndicator,
  Alert,
  FlatList,
  Modal,
  RefreshControl,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import BACK_END_URL from "../../APIEndpoint";

export default function ManageUsers() {
  const [users, setUsers] = useState([]);
  const [filteredUsers, setFilteredUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [roleFilter, setRoleFilter] = useState("ALL"); // ALL, INVESTOR, AGENT, ADMIN
  const [statusFilter, setStatusFilter] = useState("ALL"); // ALL, PENDING, ACTIVE, SUSPENDED

  // Modal states
  const [detailModalVisible, setDetailModalVisible] = useState(false);
  const [selectedUser, setSelectedUser] = useState(null);

  const fetchUsers = async () => {
    try {
      const token = await AsyncStorage.getItem("access_token");
      if (!token) {
        Alert.alert("Error", "Token not found. Please login again.");
        setLoading(false);
        return;
      }

      const res = await fetch(`${BACK_END_URL}/admin/manage/users`, {
        headers: { Authorization: `Bearer ${token}` },
      });

      const data = await res.json();

      if (res.ok) {
        setUsers(data);
        setFilteredUsers(data);
      } else {
        handleBackendError(data);
      }
    } catch (err) {
      console.error(err);
      Alert.alert("Error", "Unable to connect to server");
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => {
    fetchUsers();
  }, []);

  useEffect(() => {
    applyFilters();
  }, [searchQuery, roleFilter, statusFilter, users]);

  const applyFilters = () => {
    let filtered = [...users];

    // Search filter
    if (searchQuery.trim()) {
      filtered = filtered.filter(
        (user) =>
          user.full_name.toLowerCase().includes(searchQuery.toLowerCase()) ||
          user.email.toLowerCase().includes(searchQuery.toLowerCase())
      );
    }

    // Role filter
    if (roleFilter !== "ALL") {
      filtered = filtered.filter((user) => user.role === roleFilter);
    }

    // Status filter
    if (statusFilter !== "ALL") {
      filtered = filtered.filter((user) => user.status === statusFilter);
    }

    setFilteredUsers(filtered);
  };

  const onRefresh = () => {
    setRefreshing(true);
    fetchUsers();
  };

  const handleBackendError = (data) => {
    if (data.detail && Array.isArray(data.detail)) {
      const messages = data.detail.map((err) => `${err.loc[1]}: ${err.msg}`);
      Alert.alert("Validation Error", messages.join("\n"));
    } else if (data.detail && typeof data.detail === "string") {
      Alert.alert("Error", data.detail);
    } else if (data.message) {
      Alert.alert("Error", data.message);
    } else {
      Alert.alert("Error", "Operation failed");
    }
  };

  const openUserDetails = (user) => {
    setSelectedUser(user);
    setDetailModalVisible(true);
  };

  const closeUserDetails = () => {
    setDetailModalVisible(false);
    setSelectedUser(null);
  };

  const updateUserStatus = async (userId, action) => {
    try {
      const token = await AsyncStorage.getItem("access_token");
      if (!token) {
        Alert.alert("Error", "Token not found. Please login again.");
        return;
      }

      const res = await fetch(
        `${BACK_END_URL}/admin/manage/users/${userId}?action=${action}`,
        {
          method: "PUT",
          headers: { Authorization: `Bearer ${token}` },
        }
      );

      const data = await res.json();

      if (res.ok) {
        Alert.alert("Success", `User ${action}D successfully!`);
        
        // Update local state
        setUsers((prev) =>
          prev.map((user) =>
            user.id === userId
              ? { ...user, status: action.toUpperCase() }
              : user
          )
        );
        
        closeUserDetails();
        fetchUsers(); // Refresh the list
      } else {
        handleBackendError(data);
      }
    } catch (err) {
      console.error(err);
      Alert.alert("Error", "Unable to update user status");
    }
  };

  const getRoleIcon = (role) => {
    switch (role) {
      case "INVESTOR":
        return "💼";
      case "AGENT":
        return "🏢";
      case "ADMIN":
        return "👑";
      default:
        return "👤";
    }
  };

  const getRoleColor = (role) => {
    switch (role) {
      case "INVESTOR":
        return "#2196F3";
      case "AGENT":
        return "#FF9800";
      case "ADMIN":
        return "#9C27B0";
      default:
        return "#757575";
    }
  };

  const getStatusColor = (status) => {
    switch (status) {
      case "PENDING":
        return "#FFA726";
      case "ACTIVE":
        return "#66BB6A";
      case "BANNED":
        return "#EF5350";
      default:
        return "#9E9E9E";
    }
  };

  const formatDate = (dateString) => {
    const date = new Date(dateString);
    return date.toLocaleDateString("en-US", {
      month: "short",
      day: "numeric",
      year: "numeric",
    });
  };

  const getStats = () => {
    return {
      total: users.length,
      investors: users.filter((u) => u.role === "INVESTOR").length,
      agents: users.filter((u) => u.role === "AGENT").length,
      admins: users.filter((u) => u.role === "ADMIN").length,
      pending: users.filter((u) => u.status === "PENDING").length,
      active: users.filter((u) => u.status === "ACTIVE").length,
      suspended: users.filter((u) => u.status === "BANNED").length,
    };
  };

  const stats = getStats();

  const renderUserCard = ({ item }) => (
    <TouchableOpacity
      style={styles.userCard}
      onPress={() => openUserDetails(item)}
      activeOpacity={0.7}
    >
      {/* User Header */}
      <View style={styles.userHeader}>
        <View style={styles.userIconContainer}>
          <Text style={styles.userIcon}>{getRoleIcon(item.role)}</Text>
        </View>
        <View style={styles.userInfo}>
          <Text style={styles.userName}>{item.full_name}</Text>
          <Text style={styles.userEmail}>{item.email}</Text>
        </View>
        <View style={[styles.statusDot, { backgroundColor: getStatusColor(item.status) }]} />
      </View>

      {/* User Details */}
      <View style={styles.userDetails}>
        <View style={[styles.roleBadge, { backgroundColor: getRoleColor(item.role) + "20" }]}>
          <Text style={[styles.roleText, { color: getRoleColor(item.role) }]}>
            {item.role}
          </Text>
        </View>

        <View style={styles.walletContainer}>
          <Text style={styles.walletLabel}>Wallet Balance</Text>
          <Text style={styles.walletAmount}>Rs. {item.wallet_balance || "0.00"}</Text>
        </View>
      </View>

      <View style={styles.userFooter}>
        <Text style={styles.joinedText}>
          Joined: {formatDate(item.created_at)}
        </Text>
        <Text style={[styles.statusText, { color: getStatusColor(item.status) }]}>
          {item.status}
        </Text>
      </View>
    </TouchableOpacity>
  );

  if (loading) {
    return (
      <View style={styles.centerContainer}>
        <ActivityIndicator size="large" color="#0066cc" />
        <Text style={styles.loadingText}>Loading users...</Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      {/* Stats Overview */}
      <View style={styles.statsContainer}>
        <ScrollView horizontal showsHorizontalScrollIndicator={false}>
          <View style={styles.statCard}>
            <Text style={styles.statNumber}>{stats.total}</Text>
            <Text style={styles.statLabel}>Total Users</Text>
          </View>
          <View style={[styles.statCard, { backgroundColor: "#E3F2FD" }]}>
            <Text style={[styles.statNumber, { color: "#2196F3" }]}>{stats.investors}</Text>
            <Text style={styles.statLabel}>Investors</Text>
          </View>
          <View style={[styles.statCard, { backgroundColor: "#FFF3E0" }]}>
            <Text style={[styles.statNumber, { color: "#FF9800" }]}>{stats.agents}</Text>
            <Text style={styles.statLabel}>Agents</Text>
          </View>
          <View style={[styles.statCard, { backgroundColor: "#F3E5F5" }]}>
            <Text style={[styles.statNumber, { color: "#9C27B0" }]}>{stats.admins}</Text>
            <Text style={styles.statLabel}>Admins</Text>
          </View>
          <View style={[styles.statCard, { backgroundColor: "#FFF8E1" }]}>
            <Text style={[styles.statNumber, { color: "#FFA726" }]}>{stats.pending}</Text>
            <Text style={styles.statLabel}>Pending</Text>
          </View>
        </ScrollView>
      </View>

      {/* Search Bar */}
      <View style={styles.searchContainer}>
        <Text style={styles.searchIcon}>🔍</Text>
        <TextInput
          style={styles.searchInput}
          placeholder="Search by name or email..."
          value={searchQuery}
          onChangeText={setSearchQuery}
        />
        {searchQuery.length > 0 && (
          <TouchableOpacity onPress={() => setSearchQuery("")}>
            <Text style={styles.clearIcon}>✕</Text>
          </TouchableOpacity>
        )}
      </View>

      {/* Role Filter */}
      <View style={styles.filterSection}>
        <Text style={styles.filterTitle}>Filter by Role:</Text>
        <ScrollView horizontal showsHorizontalScrollIndicator={false}>
          {["ALL", "INVESTOR", "AGENT", "ADMIN"].map((role) => (
            <TouchableOpacity
              key={role}
              style={[
                styles.filterChip,
                roleFilter === role && styles.filterChipActive,
              ]}
              onPress={() => setRoleFilter(role)}
            >
              <Text
                style={[
                  styles.filterChipText,
                  roleFilter === role && styles.filterChipTextActive,
                ]}
              >
                {role === "ALL" ? "All Roles" : role}
              </Text>
            </TouchableOpacity>
          ))}
        </ScrollView>
      </View>

      {/* Status Filter */}
      <View style={styles.filterSection}>
        <Text style={styles.filterTitle}>Filter by Status:</Text>
        <ScrollView horizontal showsHorizontalScrollIndicator={false}>
          {["ALL", "PENDING", "ACTIVE", "BANNED"].map((status) => (
            <TouchableOpacity
              key={status}
              style={[
                styles.filterChip,
                statusFilter === status && styles.filterChipActive,
              ]}
              onPress={() => setStatusFilter(status)}
            >
              <Text
                style={[
                  styles.filterChipText,
                  statusFilter === status && styles.filterChipTextActive,
                ]}
              >
                {status === "ALL" ? "All Status" : status}
              </Text>
            </TouchableOpacity>
          ))}
        </ScrollView>
      </View>

      {/* Users List */}
      {filteredUsers.length === 0 ? (
        <View style={styles.centerContainer}>
          <Text style={styles.emptyIcon}>👥</Text>
          <Text style={styles.emptyTitle}>No Users Found</Text>
          <Text style={styles.emptySubtitle}>
            {searchQuery
              ? "Try adjusting your search or filters"
              : "No users match the selected filters"}
          </Text>
        </View>
      ) : (
        <>
          <Text style={styles.resultCount}>
            Showing {filteredUsers.length} of {users.length} users
          </Text>
          <FlatList
            data={filteredUsers}
            keyExtractor={(item) => item.id}
            renderItem={renderUserCard}
            contentContainerStyle={styles.listContent}
            showsVerticalScrollIndicator={false}
            refreshControl={
              <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
            }
          />
        </>
      )}

      {/* User Detail Modal */}
      <Modal
        visible={detailModalVisible}
        transparent
        animationType="slide"
        onRequestClose={closeUserDetails}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <ScrollView showsVerticalScrollIndicator={false}>
              {selectedUser && (
                <>
                  {/* Modal Header */}
                  <View style={styles.modalHeader}>
                    <Text style={styles.modalTitle}>User Details</Text>
                    <TouchableOpacity onPress={closeUserDetails}>
                      <Text style={styles.closeButton}>✕</Text>
                    </TouchableOpacity>
                  </View>

                  {/* User Avatar Section */}
                  <View style={styles.modalAvatarSection}>
                    <View style={styles.modalAvatar}>
                      <Text style={styles.modalAvatarIcon}>
                        {getRoleIcon(selectedUser.role)}
                      </Text>
                    </View>
                    <Text style={styles.modalUserName}>{selectedUser.full_name}</Text>
                    <Text style={styles.modalUserEmail}>{selectedUser.email}</Text>
                    <View
                      style={[
                        styles.modalRoleBadge,
                        { backgroundColor: getRoleColor(selectedUser.role) },
                      ]}
                    >
                      <Text style={styles.modalRoleText}>{selectedUser.role}</Text>
                    </View>
                  </View>

                  {/* User Info Grid */}
                  <View style={styles.modalInfoGrid}>
                    <View style={styles.modalInfoCard}>
                      <Text style={styles.modalInfoLabel}>Status</Text>
                      <View
                        style={[
                          styles.modalStatusBadge,
                          { backgroundColor: getStatusColor(selectedUser.status) },
                        ]}
                      >
                        <Text style={styles.modalStatusText}>{selectedUser.status}</Text>
                      </View>
                    </View>

                    <View style={styles.modalInfoCard}>
                      <Text style={styles.modalInfoLabel}>Wallet Balance</Text>
                      <Text style={styles.modalInfoValue}>
                        ${selectedUser.wallet_balance || "0.00"}
                      </Text>
                    </View>

                    <View style={styles.modalInfoCard}>
                      <Text style={styles.modalInfoLabel}>Joined</Text>
                      <Text style={styles.modalInfoValue}>
                        {formatDate(selectedUser.created_at)}
                      </Text>
                    </View>
                  </View>

                  {/* Action Buttons */}
                  <View style={styles.modalActions}>
                    <TouchableOpacity
                      style={[styles.modalActionBtn, styles.modalSuspendBtn]}
                      onPress={() => {
                        Alert.alert(
                          "Suspend User",
                          `Are you sure you want to suspend ${selectedUser.full_name}?`,
                          [
                            { text: "Cancel", style: "cancel" },
                            {
                              text: "Suspend",
                              style: "destructive",
                              onPress: () => updateUserStatus(selectedUser.id, "SUSPEND"),
                            },
                          ]
                        );
                      }}
                      disabled={selectedUser.status === "BANNED"}
                    >
                      <Text style={styles.modalActionBtnText}>
                        {selectedUser.status === "BANNED" ? "✓ Already Suspended" : "🚫 Suspend User"}
                      </Text>
                    </TouchableOpacity>

                    <TouchableOpacity
                      style={[
                        styles.modalActionBtn,
                        styles.modalActivateBtn,
                        selectedUser.status === "ACTIVE" && styles.modalBtnDisabled,
                      ]}
                      onPress={() => {
                        Alert.alert(
                          "Activate User",
                          `Activate ${selectedUser.full_name}?`,
                          [
                            { text: "Cancel", style: "cancel" },
                            {
                              text: "Activate",
                              onPress: () => updateUserStatus(selectedUser.id, "ACTIVATE"),
                            },
                          ]
                        );
                      }}
                      disabled={selectedUser.status === "ACTIVE"}
                    >
                      <Text style={styles.modalActionBtnText}>
                        {selectedUser.status === "ACTIVE" ? "✓ Already Active" : "✓ Activate User"}
                      </Text>
                    </TouchableOpacity>
                  </View>

                  <TouchableOpacity
                    style={styles.modalCloseBtn}
                    onPress={closeUserDetails}
                  >
                    <Text style={styles.modalCloseBtnText}>Close</Text>
                  </TouchableOpacity>
                </>
              )}
            </ScrollView>
          </View>
        </View>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#F5F7FA",
  },
  centerContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    padding: 20,
  },
  loadingText: {
    marginTop: 12,
    fontSize: 16,
    color: "#666",
  },
  emptyIcon: {
    fontSize: 64,
    marginBottom: 16,
  },
  emptyTitle: {
    fontSize: 20,
    fontWeight: "bold",
    color: "#333",
    marginBottom: 8,
  },
  emptySubtitle: {
    fontSize: 14,
    color: "#666",
    textAlign: "center",
  },
  statsContainer: {
    backgroundColor: "#fff",
    paddingVertical: 16,
    paddingHorizontal: 12,
    borderBottomWidth: 1,
    borderBottomColor: "#E0E0E0",
  },
  statCard: {
    backgroundColor: "#F5F7FA",
    padding: 16,
    borderRadius: 12,
    marginRight: 12,
    minWidth: 100,
    alignItems: "center",
  },
  statNumber: {
    fontSize: 28,
    fontWeight: "bold",
    color: "#333",
    marginBottom: 4,
  },
  statLabel: {
    fontSize: 12,
    color: "#666",
  },
  searchContainer: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#fff",
    margin: 16,
    paddingHorizontal: 16,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: "#E0E0E0",
  },
  searchIcon: {
    fontSize: 18,
    marginRight: 8,
  },
  searchInput: {
    flex: 1,
    paddingVertical: 12,
    fontSize: 15,
    color: "#333",
  },
  clearIcon: {
    fontSize: 20,
    color: "#999",
    padding: 8,
  },
  filterSection: {
    paddingHorizontal: 16,
    marginBottom: 12,
  },
  filterTitle: {
    fontSize: 13,
    fontWeight: "600",
    color: "#666",
    marginBottom: 8,
  },
  filterChip: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
    backgroundColor: "#E0E0E0",
    marginRight: 8,
  },
  filterChipActive: {
    backgroundColor: "#0066cc",
  },
  filterChipText: {
    fontSize: 13,
    fontWeight: "600",
    color: "#666",
  },
  filterChipTextActive: {
    color: "#fff",
  },
  resultCount: {
    fontSize: 13,
    color: "#666",
    marginHorizontal: 16,
    marginBottom: 12,
  },
  listContent: {
    padding: 16,
    paddingTop: 0,
    paddingBottom: 32,
  },
  userCard: {
    backgroundColor: "#fff",
    borderRadius: 16,
    padding: 16,
    marginBottom: 12,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 8,
    elevation: 3,
  },
  userHeader: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 12,
  },
  userIconContainer: {
    width: 50,
    height: 50,
    borderRadius: 25,
    backgroundColor: "#F5F7FA",
    justifyContent: "center",
    alignItems: "center",
    marginRight: 12,
  },
  userIcon: {
    fontSize: 24,
  },
  userInfo: {
    flex: 1,
  },
  userName: {
    fontSize: 16,
    fontWeight: "bold",
    color: "#1a1a1a",
    marginBottom: 4,
  },
  userEmail: {
    fontSize: 13,
    color: "#666",
  },
  statusDot: {
    width: 12,
    height: 12,
    borderRadius: 6,
  },
  userDetails: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 12,
  },
  roleBadge: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 12,
  },
  roleText: {
    fontSize: 12,
    fontWeight: "bold",
  },
  walletContainer: {
    alignItems: "flex-end",
  },
  walletLabel: {
    fontSize: 11,
    color: "#999",
    marginBottom: 2,
  },
  walletAmount: {
    fontSize: 16,
    fontWeight: "bold",
    color: "#2E7D32",
  },
  userFooter: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingTop: 12,
    borderTopWidth: 1,
    borderTopColor: "#F0F0F0",
  },
  joinedText: {
    fontSize: 12,
    color: "#999",
  },
  statusText: {
    fontSize: 12,
    fontWeight: "bold",
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: "rgba(0, 0, 0, 0.5)",
    justifyContent: "flex-end",
  },
  modalContent: {
    backgroundColor: "#fff",
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    padding: 24,
    maxHeight: "90%",
  },
  modalHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 20,
  },
  modalTitle: {
    fontSize: 22,
    fontWeight: "bold",
    color: "#1a1a1a",
  },
  closeButton: {
    fontSize: 28,
    color: "#666",
    fontWeight: "300",
  },
  modalAvatarSection: {
    alignItems: "center",
    marginBottom: 24,
  },
  modalAvatar: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: "#F5F7FA",
    justifyContent: "center",
    alignItems: "center",
    marginBottom: 12,
  },
  modalAvatarIcon: {
    fontSize: 40,
  },
  modalUserName: {
    fontSize: 20,
    fontWeight: "bold",
    color: "#1a1a1a",
    marginBottom: 6,
  },
  modalUserEmail: {
    fontSize: 14,
    color: "#666",
    marginBottom: 12,
  },
  modalRoleBadge: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
  },
  modalRoleText: {
    fontSize: 13,
    fontWeight: "bold",
    color: "#fff",
  },
  modalInfoGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    justifyContent: "space-between",
    marginBottom: 24,
  },
  modalInfoCard: {
    width: "48%",
    backgroundColor: "#F5F7FA",
    padding: 16,
    borderRadius: 12,
    marginBottom: 12,
  },
  modalInfoLabel: {
    fontSize: 12,
    color: "#999",
    marginBottom: 8,
  },
  modalInfoValue: {
    fontSize: 16,
    fontWeight: "bold",
    color: "#333",
  },
  modalInfoValueSmall: {
    fontSize: 12,
    fontWeight: "600",
    color: "#333",
  },
  modalStatusBadge: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 12,
    alignSelf: "flex-start",
  },
  modalStatusText: {
    fontSize: 12,
    fontWeight: "bold",
    color: "#fff",
  },
  modalActions: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginBottom: 16,
  },
  modalActionBtn: {
    flex: 0.48,
    paddingVertical: 14,
    borderRadius: 12,
    alignItems: "center",
  },
  modalSuspendBtn: {
    backgroundColor: "#F44336",
  },
  modalActivateBtn: {
    backgroundColor: "#4CAF50",
  },
  modalBtnDisabled: {
    backgroundColor: "#BDBDBD",
    opacity: 0.6,
  },
  modalActionBtnText: {
    color: "#fff",
    fontSize: 15,
    fontWeight: "bold",
  },
  modalCloseBtn: {
    backgroundColor: "#E0E0E0",
    paddingVertical: 16,
    borderRadius: 12,
    alignItems: "center",
  },
  modalCloseBtnText: {
    color: "#333",
    fontSize: 16,
    fontWeight: "600",
  },
});