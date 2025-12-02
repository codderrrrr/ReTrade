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

export default function PropertiesAppeals() {
  const [appeals, setAppeals] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [filter, setFilter] = useState("ALL"); // ALL, PENDING, APPROVED, REJECTED

  // Modal states
  const [modalVisible, setModalVisible] = useState(false);
  const [selectedAppeal, setSelectedAppeal] = useState(null);
  const [actionType, setActionType] = useState(null); // 'approve' or 'reject'
  const [adminResponse, setAdminResponse] = useState("");
  const [actionLoading, setActionLoading] = useState(false);

  const fetchAppeals = async () => {
    try {
      const token = await AsyncStorage.getItem("access_token");
      if (!token) {
        Alert.alert("Error", "Token not found. Please login again.");
        setLoading(false);
        return;
      }

      const res = await fetch(`${BACK_END_URL}/admin/appeals`, {
        headers: { Authorization: `Bearer ${token}` },
      });

      const data = await res.json();
      
      if (res.ok) {
        setAppeals(data);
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
    fetchAppeals();
  }, []);

  const onRefresh = () => {
    setRefreshing(true);
    fetchAppeals();
  };

  const handleAppealAction = async () => {
    if (!adminResponse.trim()) {
      Alert.alert("Required", "Please provide a response message");
      return;
    }

    setActionLoading(true);

    try {
      const token = await AsyncStorage.getItem("access_token");
      const payload = {
        status: actionType === "approve" ? "APPROVED" : "REJECTED",
        admin_response: adminResponse,
      };

      // Assuming the endpoint is PUT /admin/appeals/{appeal_id}
      const res = await fetch(
        `${BACK_END_URL}/admin/appeals/${selectedAppeal.id}`,
        {
          method: "PUT",
          headers: {
            Authorization: `Bearer ${token}`,
            "Content-Type": "application/json",
          },
          body: JSON.stringify(payload),
        }
      );

      const data = await res.json();

      if (res.ok) {
        Alert.alert(
          "Success",
          `Appeal ${actionType === "approve" ? "approved" : "rejected"} successfully!`
        );
        
        // Update local state
        setAppeals((prev) =>
          prev.map((appeal) =>
            appeal.id === selectedAppeal.id
              ? { ...appeal, status: payload.status, admin_response: adminResponse }
              : appeal
          )
        );
        
        closeModal();
      } else {
        handleBackendError(data);
      }
    } catch (err) {
      console.error(err);
      Alert.alert("Error", "Something went wrong");
    } finally {
      setActionLoading(false);
    }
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

  const openModal = (appeal, type) => {
    setSelectedAppeal(appeal);
    setActionType(type);
    setAdminResponse("");
    setModalVisible(true);
  };

  const closeModal = () => {
    setModalVisible(false);
    setSelectedAppeal(null);
    setActionType(null);
    setAdminResponse("");
  };

  const getStatusColor = (status) => {
    switch (status) {
      case "PENDING":
        return "#FFA726";
      case "APPROVED":
        return "#66BB6A";
      case "REJECTED":
        return "#EF5350";
      default:
        return "#9E9E9E";
    }
  };

  const getPropertyIcon = (type) => {
    switch (type) {
      case "HOUSE":
        return "🏠";
      case "APARTMENT":
        return "🏢";
      case "COMMERCIAL":
        return '🏛️';
      case "LAND":
        return '🌱';
      default:
        return "🏘️";
    }
  };

  const formatDate = (dateString) => {
    const date = new Date(dateString);
    return date.toLocaleDateString("en-US", {
      month: "short",
      day: "numeric",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  const getFilteredAppeals = () => {
    if (filter === "ALL") return appeals;
    return appeals.filter((appeal) => appeal.status === filter);
  };

  const renderAppealCard = ({ item }) => (
    <View style={styles.card}>
      {/* Header */}
      <View style={styles.cardHeader}>
        <View style={styles.appealIdSection}>
          <Text style={styles.appealIdLabel}>Appeal #</Text>
          <Text style={styles.appealId} numberOfLines={1}>
            {item.id.substring(0, 8)}
          </Text>
        </View>
        <View style={[styles.statusBadge, { backgroundColor: getStatusColor(item.status) }]}>
          <Text style={styles.statusText}>{item.status}</Text>
        </View>
      </View>

      {/* Property Info */}
      <View style={styles.propertySection}>
        <Text style={styles.sectionTitle}>Property Details:</Text>
        <View style={styles.propertyHeader}>
          <Text style={styles.propertyIcon}>{getPropertyIcon(item.property.property_type)}</Text>
          <View style={{ flex: 1 }}>
            <Text style={styles.propertyTitle} numberOfLines={1}>
              {item.property.title}
            </Text>
            <Text style={styles.propertyType}>{item.property.property_type}</Text>
            <Text style={styles.propertyAddress} numberOfLines={1}>
              📍 {item.property.address}
            </Text>
          </View>
        </View>
        
        <View style={styles.propertyStats}>
          <View style={styles.statItem}>
            <Text style={styles.statLabel}>Property Status</Text>
            <Text style={[styles.statValue, { color: getStatusColor(item.property.status) }]}>
              {item.property.status}
            </Text>
          </View>
          <View style={styles.statItem}>
            <Text style={styles.statLabel}>Valuation</Text>
            <Text style={styles.statValue}>Rs.{item.property.total_valuation}</Text>
          </View>
        </View>
      </View>

      {/* Agent Info */}
      <View style={styles.agentSection}>
        <Text style={styles.agentLabel}>Appeal by Agent:</Text>
        <Text style={styles.agentName}>👤 {item.agent?.full_name || "Unknown"}</Text>
      </View>

      {/* Appeal Message */}
      <View style={styles.messageSection}>
        <Text style={styles.sectionTitle}>Appeal Message:</Text>
        <View style={styles.messageBox}>
          <Text style={styles.messageText}>{item.message}</Text>
        </View>
      </View>

      {/* Admin Response (if exists) */}
      {item.admin_response && (
        <View style={styles.responseSection}>
          <Text style={styles.sectionTitle}>Admin Response:</Text>
          <View style={styles.responseBox}>
            <Text style={styles.responseText}>{item.admin_response}</Text>
          </View>
        </View>
      )}

      {/* Timestamp */}
      <Text style={styles.timestamp}>
        🕒 Submitted: {formatDate(item.created_at)}
      </Text>

      {/* Action Buttons - Only for PENDING */}
      {item.status === "PENDING" && (
        <View style={styles.actionButtons}>
          <TouchableOpacity
            style={[styles.actionBtn, styles.approveBtn]}
            onPress={() => openModal(item, "approve")}
          >
            <Text style={styles.actionBtnText}>✓ Approve Appeal</Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={[styles.actionBtn, styles.rejectBtn]}
            onPress={() => openModal(item, "reject")}
          >
            <Text style={styles.actionBtnText}>✗ Reject Appeal</Text>
          </TouchableOpacity>
        </View>
      )}
    </View>
  );

  if (loading) {
    return (
      <View style={styles.centerContainer}>
        <ActivityIndicator size="large" color="#0066cc" />
        <Text style={styles.loadingText}>Loading appeals...</Text>
      </View>
    );
  }

  const filteredAppeals = getFilteredAppeals();

  return (
    <View style={styles.container}>
      {/* Filter Tabs */}
      <View style={styles.filterContainer}>
        <ScrollView horizontal showsHorizontalScrollIndicator={false}>
          {["ALL", "PENDING", "APPROVED", "REJECTED"].map((status) => (
            <TouchableOpacity
              key={status}
              style={[
                styles.filterTab,
                filter === status && styles.filterTabActive,
              ]}
              onPress={() => setFilter(status)}
            >
              <Text
                style={[
                  styles.filterTabText,
                  filter === status && styles.filterTabTextActive,
                ]}
              >
                {status}
                {status === "ALL" && ` (${appeals.length})`}
                {status !== "ALL" &&
                  ` (${appeals.filter((a) => a.status === status).length})`}
              </Text>
            </TouchableOpacity>
          ))}
        </ScrollView>
      </View>

      {/* Appeals List */}
      {filteredAppeals.length === 0 ? (
        <View style={styles.centerContainer}>
          <Text style={styles.emptyIcon}>📭</Text>
          <Text style={styles.emptyTitle}>No Appeals Found</Text>
          <Text style={styles.emptySubtitle}>
            There are no {filter.toLowerCase()} appeals at the moment
          </Text>
        </View>
      ) : (
        <FlatList
          data={filteredAppeals}
          keyExtractor={(item) => item.id}
          renderItem={renderAppealCard}
          contentContainerStyle={styles.listContent}
          showsVerticalScrollIndicator={false}
          refreshControl={
            <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
          }
        />
      )}

      {/* Response Modal */}
      <Modal
        visible={modalVisible}
        transparent
        animationType="slide"
        onRequestClose={closeModal}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <ScrollView showsVerticalScrollIndicator={false}>
              <Text style={styles.modalTitle}>
                {actionType === "approve" ? "✓ Approve Appeal" : "✗ Reject Appeal"}
              </Text>

              {selectedAppeal && (
                <>
                  {/* Appeal Summary */}
                  <View style={styles.modalAppealInfo}>
                    <Text style={styles.modalAppealTitle}>
                      Appeal for: {selectedAppeal.property.title}
                    </Text>
                    <Text style={styles.modalAppealAgent}>
                      By: {selectedAppeal.agent?.full_name}
                    </Text>
                    <View style={styles.modalMessagePreview}>
                      <Text style={styles.modalMessageLabel}>Agent's Message:</Text>
                      <Text style={styles.modalMessageText} numberOfLines={3}>
                        {selectedAppeal.message}
                      </Text>
                    </View>
                  </View>

                  {/* Admin Response Input */}
                  <Text style={styles.inputLabel}>
                    {actionType === "approve"
                      ? "Approval Response (Required)"
                      : "Rejection Reason (Required)"}
                  </Text>
                  <TextInput
                    style={styles.textArea}
                    placeholder={
                      actionType === "approve"
                        ? "Explain why you're approving this appeal..."
                        : "Explain why you're rejecting this appeal..."
                    }
                    value={adminResponse}
                    onChangeText={setAdminResponse}
                    multiline
                    numberOfLines={4}
                    textAlignVertical="top"
                  />

                  {/* Buttons */}
                  <View style={styles.modalButtons}>
                    <TouchableOpacity
                      style={[styles.modalBtn, styles.modalCancelBtn]}
                      onPress={closeModal}
                      disabled={actionLoading}
                    >
                      <Text style={styles.modalCancelBtnText}>Cancel</Text>
                    </TouchableOpacity>
                    <TouchableOpacity
                      style={[
                        styles.modalBtn,
                        actionType === "approve"
                          ? styles.modalApproveBtn
                          : styles.modalRejectBtn,
                        actionLoading && styles.modalBtnDisabled,
                      ]}
                      onPress={handleAppealAction}
                      disabled={actionLoading}
                    >
                      {actionLoading ? (
                        <ActivityIndicator color="#fff" size="small" />
                      ) : (
                        <Text style={styles.modalActionBtnText}>
                          {actionType === "approve" ? "Approve" : "Reject"}
                        </Text>
                      )}
                    </TouchableOpacity>
                  </View>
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
  filterContainer: {
    backgroundColor: "#fff",
    paddingVertical: 12,
    paddingHorizontal: 16,
    borderBottomWidth: 1,
    borderBottomColor: "#E0E0E0",
  },
  filterTab: {
    paddingHorizontal: 20,
    paddingVertical: 10,
    borderRadius: 20,
    backgroundColor: "#F5F7FA",
    marginRight: 10,
  },
  filterTabActive: {
    backgroundColor: "#0066cc",
  },
  filterTabText: {
    fontSize: 14,
    fontWeight: "600",
    color: "#666",
  },
  filterTabTextActive: {
    color: "#fff",
  },
  listContent: {
    padding: 16,
    paddingBottom: 32,
  },
  card: {
    backgroundColor: "#fff",
    borderRadius: 16,
    padding: 16,
    marginBottom: 16,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.1,
    shadowRadius: 12,
    elevation: 5,
  },
  cardHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 16,
    paddingBottom: 12,
    borderBottomWidth: 1,
    borderBottomColor: "#F0F0F0",
  },
  appealIdSection: {
    flex: 1,
  },
  appealIdLabel: {
    fontSize: 11,
    color: "#999",
    marginBottom: 4,
  },
  appealId: {
    fontSize: 14,
    fontWeight: "600",
    color: "#333",
  },
  statusBadge: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 20,
  },
  statusText: {
    color: "#fff",
    fontSize: 11,
    fontWeight: "bold",
  },
  sectionTitle: {
    fontSize: 13,
    fontWeight: "600",
    color: "#666",
    marginBottom: 8,
  },
  propertySection: {
    backgroundColor: "#F8F9FA",
    padding: 12,
    borderRadius: 12,
    marginBottom: 12,
  },
  propertyHeader: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 12,
  },
  propertyIcon: {
    fontSize: 28,
    marginRight: 12,
  },
  propertyTitle: {
    fontSize: 16,
    fontWeight: "bold",
    color: "#1a1a1a",
    marginBottom: 2,
  },
  propertyType: {
    fontSize: 11,
    color: "#666",
    marginBottom: 4,
  },
  propertyAddress: {
    fontSize: 12,
    color: "#555",
  },
  propertyStats: {
    flexDirection: "row",
    justifyContent: "space-between",
  },
  statItem: {
    flex: 1,
  },
  statLabel: {
    fontSize: 11,
    color: "#999",
    marginBottom: 4,
  },
  statValue: {
    fontSize: 14,
    fontWeight: "600",
    color: "#333",
  },
  agentSection: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#FFF3E0",
    padding: 10,
    borderRadius: 8,
    marginBottom: 12,
  },
  agentLabel: {
    fontSize: 12,
    color: "#E65100",
    marginRight: 8,
  },
  agentName: {
    fontSize: 13,
    fontWeight: "600",
    color: "#BF360C",
  },
  messageSection: {
    marginBottom: 12,
  },
  messageBox: {
    backgroundColor: "#E3F2FD",
    padding: 12,
    borderRadius: 10,
    borderLeftWidth: 4,
    borderLeftColor: "#2196F3",
  },
  messageText: {
    fontSize: 14,
    color: "#1565C0",
    lineHeight: 20,
  },
  responseSection: {
    marginBottom: 12,
  },
  responseBox: {
    backgroundColor: "#E8F5E9",
    padding: 12,
    borderRadius: 10,
    borderLeftWidth: 4,
    borderLeftColor: "#4CAF50",
  },
  responseText: {
    fontSize: 14,
    color: "#2E7D32",
    lineHeight: 20,
  },
  timestamp: {
    fontSize: 12,
    color: "#999",
    marginBottom: 16,
  },
  actionButtons: {
    flexDirection: "row",
    justifyContent: "space-between",
  },
  actionBtn: {
    flex: 0.48,
    paddingVertical: 14,
    borderRadius: 12,
    alignItems: "center",
  },
  approveBtn: {
    backgroundColor: "#4CAF50",
  },
  rejectBtn: {
    backgroundColor: "#F44336",
  },
  actionBtnText: {
    color: "#fff",
    fontSize: 15,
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
    maxHeight: "80%",
  },
  modalTitle: {
    fontSize: 22,
    fontWeight: "bold",
    color: "#1a1a1a",
    marginBottom: 16,
  },
  modalAppealInfo: {
    backgroundColor: "#F5F7FA",
    padding: 16,
    borderRadius: 12,
    marginBottom: 20,
  },
  modalAppealTitle: {
    fontSize: 16,
    fontWeight: "600",
    color: "#1a1a1a",
    marginBottom: 6,
  },
  modalAppealAgent: {
    fontSize: 13,
    color: "#666",
    marginBottom: 12,
  },
  modalMessagePreview: {
    backgroundColor: "#E3F2FD",
    padding: 10,
    borderRadius: 8,
  },
  modalMessageLabel: {
    fontSize: 11,
    color: "#1565C0",
    fontWeight: "600",
    marginBottom: 4,
  },
  modalMessageText: {
    fontSize: 13,
    color: "#0D47A1",
  },
  inputLabel: {
    fontSize: 14,
    fontWeight: "600",
    color: "#333",
    marginBottom: 8,
  },
  textArea: {
    backgroundColor: "#F8F9FA",
    borderWidth: 1,
    borderColor: "#E0E0E0",
    borderRadius: 12,
    padding: 12,
    fontSize: 14,
    minHeight: 100,
    marginBottom: 20,
  },
  modalButtons: {
    flexDirection: "row",
    justifyContent: "space-between",
  },
  modalBtn: {
    flex: 0.48,
    paddingVertical: 16,
    borderRadius: 12,
    alignItems: "center",
  },
  modalCancelBtn: {
    backgroundColor: "#E0E0E0",
  },
  modalApproveBtn: {
    backgroundColor: "#4CAF50",
  },
  modalRejectBtn: {
    backgroundColor: "#F44336",
  },
  modalBtnDisabled: {
    opacity: 0.6,
  },
  modalCancelBtnText: {
    color: "#333",
    fontSize: 16,
    fontWeight: "600",
  },
  modalActionBtnText: {
    color: "#fff",
    fontSize: 16,
    fontWeight: "bold",
  },
});