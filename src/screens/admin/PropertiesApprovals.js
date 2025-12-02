import AsyncStorage from "@react-native-async-storage/async-storage";
import React, { useEffect, useState } from "react";
import {
  ActivityIndicator,
  Alert,
  Dimensions,
  FlatList,
  Modal,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";

import BACK_END_URL from "../../APIEndpoint";
const { width } = Dimensions.get("window");

export default function PropertiesApprovals() {
  const [properties, setProperties] = useState([]);
  const [loading, setLoading] = useState(true);
  const [modalVisible, setModalVisible] = useState(false);
  const [selectedProperty, setSelectedProperty] = useState(null);
  const [actionType, setActionType] = useState(null); // 'approve', 'reject', 'adjust'
  const [adminResponse, setAdminResponse] = useState("");
  const [rent, setRent] = useState("");
  const [damages, setDamages] = useState("");
  const [actionLoading, setActionLoading] = useState(false);

  const fetchPendingProperties = async () => {
    try {
      const token = await AsyncStorage.getItem("access_token");
      if (!token) {
        Alert.alert("Error", "Token not found. Please login again.");
        setLoading(false);
        return;
      }

      const res = await fetch(`${BACK_END_URL}/admin/approvals/properties`, {
        headers: { Authorization: `Bearer ${token}` },
      });

      const data = await res.json();
      if (res.ok) {
        setProperties(data);
      } else {
        Alert.alert("Error", data.detail || "Failed to fetch properties");
      }
    } catch (err) {
      console.error(err);
      Alert.alert("Error", "Unable to connect to server");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchPendingProperties();
  }, []);

  // Handle Approve/Reject
  const handleApprovalAction = async () => {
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

      const res = await fetch(
        `${BACK_END_URL}/admin/approvals/properties/${selectedProperty.id}`,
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
          `Property ${actionType === "approve" ? "approved" : "rejected"} successfully!`
        );

        setProperties((prev) =>
          prev.map((prop) =>
            prop.id === selectedProperty.id
              ? { ...prop, status: payload.status }
              : prop
          )
        );

        closeModal();
        fetchPendingProperties();
      } else {
        if (data.detail && Array.isArray(data.detail)) {
          const messages = data.detail.map((err) => `${err.loc[1]}: ${err.msg}`);
          Alert.alert("Validation Error", messages.join("\n"));
        } else if (data.detail && typeof data.detail === "string") {
          Alert.alert("Error", data.detail);
        } else {
          Alert.alert("Error", "Failed to update property status");
        }
      }
    } catch (err) {
      console.error(err);
      Alert.alert("Error", "Something went wrong");
    } finally {
      setActionLoading(false);
    }
  };

  // Handle Adjust Property
  const handleAdjustAction = async () => {
    if (!rent.trim() && !damages.trim()) {
      Alert.alert("Required", "Please enter Rent and/or Damages values");
      return;
    }
  
    setActionLoading(true);
  
    try {
      const token = await AsyncStorage.getItem("access_token");
      const requests = [];
  
      if (rent.trim() && adminResponse.trim()) {
        requests.push(
          fetch(`${BACK_END_URL}/admin/properties/${selectedProperty.id}/adjustment?type=RENT`, {
            method: "POST",
            headers: {
              Authorization: `Bearer ${token}`,
              "Content-Type": "application/json",
            },
            body: JSON.stringify({ amount: parseFloat(rent), description: adminResponse }),
          })
        );
      }
  
      if (damages.trim() && adminResponse.trim()) {
        requests.push(
          fetch(`${BACK_END_URL}/admin/properties/${selectedProperty.id}/adjustment?type=DAMAGE`, {
            method: "POST",
            headers: {
              Authorization: `Bearer ${token}`,
              "Content-Type": "application/json",
            },
            body: JSON.stringify({ amount: parseFloat(damages), description: adminResponse  }),
          })
        );
      }
  
      const responses = await Promise.all(requests);
      for (let res of responses) {
        const data = await res.json();
        console.log(data);
        if (!res.ok) {
          throw new Error(data.detail || "Failed to adjust property");
        }
      }
  
      Alert.alert("Success", "Property adjusted successfully!");
      closeModal();
      fetchPendingProperties();
    } catch (err) {
      console.error(err);
      Alert.alert("Error", err.message || "Something went wrong");
    } finally {
      setActionLoading(false);
    }
  };
  

  const openModal = (property, type) => {
    setSelectedProperty(property);
    setActionType(type);
    setAdminResponse("");
    setRent("");
    setDamages("");
    setModalVisible(true);
  };

  const closeModal = () => {
    setModalVisible(false);
    setSelectedProperty(null);
    setActionType(null);
    setAdminResponse("");
    setRent("");
    setDamages("");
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
      case "VILLA":
        return "🏰";
      case "CONDO":
        return "🏙️";
      default:
        return "🏘️";
    }
  };

  const renderCard = ({ item }) => (
    <View style={styles.card}>
      {/* Header Section */}
      <View style={styles.cardHeader}>
        <View style={styles.titleRow}>
          <Text style={styles.propertyIcon}>{getPropertyIcon(item.property_type)}</Text>
          <View style={{ flex: 1 }}>
            <Text style={styles.title} numberOfLines={1}>
              {item.title}
            </Text>
            <Text style={styles.propertyType}>{item.property_type}</Text>
          </View>
        </View>
        <View style={[styles.statusBadge, { backgroundColor: getStatusColor(item.status) }]}>
          <Text style={styles.statusText}>{item.status}</Text>
        </View>
      </View>

      {/* Description */}
      <Text style={styles.description} numberOfLines={2}>
        {item.description}
      </Text>

      {/* Location */}
      <View style={styles.locationRow}>
        <Text style={styles.locationIcon}>📍</Text>
        <Text style={styles.locationText} numberOfLines={1}>
          {item.address}
        </Text>
      </View>

      {/* Key Info Grid */}
      <View style={styles.infoGrid}>
        <View style={styles.infoBox}>
          <Text style={styles.infoLabel}>Bedrooms</Text>
          <Text style={styles.infoValue}>🛏️ {item.bedrooms}</Text>
        </View>
        <View style={styles.infoBox}>
          <Text style={styles.infoLabel}>Bathrooms</Text>
          <Text style={styles.infoValue}>🚿 {item.bathrooms}</Text>
        </View>
        <View style={styles.infoBox}>
          <Text style={styles.infoLabel}>Price/Share</Text>
          <Text style={styles.infoValue}>💰 Rs.{item.price_per_share}</Text>
        </View>
      </View>

      {/* Financial Info */}
      <View style={styles.financialSection}>
        <View style={styles.financialItem}>
          <Text style={styles.financialLabel}>Total Valuation</Text>
          <Text style={styles.financialValue}>Rs.{item.total_valuation}</Text>
        </View>
        <View style={styles.financialItem}>
          <Text style={styles.financialLabel}>Available Shares</Text>
          <Text style={styles.financialValue}>{item.available_shares}/{item.total_shares || "N/A"}</Text>
        </View>
        <View style={styles.financialItem}>
          <Text style={styles.financialLabel}>Accumulated Rent</Text>
          <Text style={styles.financialValue}>Rs.{item.accumulated_rent}</Text>
        </View>
        <View style={styles.financialItem}>
          <Text style={styles.financialLabel}>Total Damages</Text>
          <Text style={styles.financialValue}>Rs.{item.total_damages}</Text>
        </View>
      </View>

      {/* Agent Info */}
      <View style={styles.agentSection}>
        <Text style={styles.agentLabel}>Submitted by Agent:</Text>
        <Text style={styles.agentName}>👤 {item.agent?.full_name || "Unknown"}</Text>
      </View>

      {/* Action Buttons - Only show for PENDING */}
      {item.status === "PENDING" && (
        <View style={styles.actionButtons}>
          <TouchableOpacity
            style={[styles.actionBtn, styles.approveBtn]}
            onPress={() => openModal(item, "approve")}
          >
            <Text style={styles.actionBtnText}>✓ Approve</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={[styles.actionBtn, styles.rejectBtn]}
            onPress={() => openModal(item, "reject")}
          >
            <Text style={styles.actionBtnText}>✗ Reject</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={[styles.actionBtn, styles.adjustBtn]}
            onPress={() => openModal(item, "adjust")}
          >
            <Text style={styles.actionBtnText}>⚙️ Adjust</Text>
          </TouchableOpacity>
        </View>
      )}
    </View>
  );

  if (loading) {
    return (
      <View style={styles.centerContainer}>
        <ActivityIndicator size="large" color="#0066cc" />
        <Text style={styles.loadingText}>Loading properties...</Text>
      </View>
    );
  }

  if (properties.length === 0) {
    return (
      <View style={styles.centerContainer}>
        <Text style={styles.emptyIcon}>📭</Text>
        <Text style={styles.emptyTitle}>No Properties Found</Text>
        <Text style={styles.emptySubtitle}>
          There are no pending property approvals at the moment
        </Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <FlatList
        data={properties}
        keyExtractor={(item) => item.id}
        renderItem={renderCard}
        contentContainerStyle={styles.listContent}
        showsVerticalScrollIndicator={false}
      />

      {/* Modal */}
      <Modal
        visible={modalVisible}
        transparent
        animationType="slide"
        onRequestClose={closeModal}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <ScrollView showsVerticalScrollIndicator={false}>
              {selectedProperty && (
                <>
                  {actionType === "approve" || actionType === "reject" ? (
                    <>
                      <Text style={styles.modalTitle}>
                        {actionType === "approve" ? "Approve Property" : "Reject Property"}
                      </Text>

                      <View style={styles.modalPropertyInfo}>
                        <Text style={styles.modalPropertyTitle}>{selectedProperty.title}</Text>
                        <Text style={styles.modalPropertyAddress}>📍 {selectedProperty.address}</Text>
                      </View>

                      <Text style={styles.inputLabel}>
                        {actionType === "approve"
                          ? "Approval Message (Required)"
                          : "Rejection Reason (Required)"}
                      </Text>
                      <TextInput
                        style={styles.textArea}
                        placeholder={
                          actionType === "approve"
                            ? "Enter approval message for the agent..."
                            : "Provide reason for rejection..."
                        }
                        value={adminResponse}
                        onChangeText={setAdminResponse}
                        multiline
                        numberOfLines={4}
                        textAlignVertical="top"
                      />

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
                            actionType === "approve" ? styles.modalApproveBtn : styles.modalRejectBtn,
                            actionLoading && styles.modalBtnDisabled,
                          ]}
                          onPress={handleApprovalAction}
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
                  ) : (
                    // Adjust Modal
                    <>
                      <Text style={styles.modalTitle}>Adjust Property</Text>

                      <View style={styles.modalPropertyInfo}>
                        <Text style={styles.modalPropertyTitle}>{selectedProperty.title}</Text>
                        <Text style={styles.modalPropertyAddress}>📍 {selectedProperty.address}</Text>
                      </View>

                      <Text style={styles.inputLabel}>New Rent</Text>
                      <TextInput
                        style={styles.textArea}
                        placeholder="Enter new rent amount..."
                        value={rent}
                        onChangeText={setRent}
                        keyboardType="numeric"
                      />

                      <Text style={styles.inputLabel}>Damages</Text>
                      <TextInput
                        style={styles.textArea}
                        placeholder="Enter damages amount..."
                        value={damages}
                        onChangeText={setDamages}
                        keyboardType="numeric"
                      />

                      <TextInput
                        style={styles.textArea}
                        placeholder='Enter Decription of your Change...'
                        value={adminResponse}
                        onChangeText={setAdminResponse}
                        multiline
                        numberOfLines={4}
                        textAlignVertical="top"
                      />

                      <View style={styles.modalButtons}>
                        <TouchableOpacity
                          style={[styles.modalBtn, styles.modalCancelBtn]}
                          onPress={closeModal}
                          disabled={actionLoading}
                        >
                          <Text style={styles.modalCancelBtnText}>Cancel</Text>
                        </TouchableOpacity>
                        <TouchableOpacity
                          style={[styles.modalBtn, styles.adjustBtn, actionLoading && styles.modalBtnDisabled]}
                          onPress={handleAdjustAction}
                          disabled={actionLoading}
                        >
                          {actionLoading ? (
                            <ActivityIndicator color="#fff" size="small" />
                          ) : (
                            <Text style={styles.modalActionBtnText}>Adjust</Text>
                          )}
                        </TouchableOpacity>
                      </View>
                    </>
                  )}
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
  listContent: {
    padding: 16,
    paddingBottom: 32,
  },
  centerContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    padding: 20,
    backgroundColor: "#F5F7FA",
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
    alignItems: "flex-start",
    marginBottom: 12,
  },
  titleRow: {
    flexDirection: "row",
    alignItems: "center",
    flex: 1,
    marginRight: 12,
  },
  propertyIcon: {
    fontSize: 32,
    marginRight: 12,
  },
  title: {
    fontSize: 18,
    fontWeight: "bold",
    color: "#1a1a1a",
  },
  propertyType: {
    fontSize: 12,
    color: "#666",
    marginTop: 2,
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
  description: {
    fontSize: 14,
    color: "#555",
    lineHeight: 20,
    marginBottom: 12,
  },
  locationRow: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 16,
    backgroundColor: "#F8F9FA",
    padding: 10,
    borderRadius: 8,
  },
  locationIcon: {
    fontSize: 16,
    marginRight: 8,
  },
  locationText: {
    fontSize: 13,
    color: "#444",
    flex: 1,
  },
  infoGrid: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginBottom: 16,
  },
  infoBox: {
    flex: 1,
    backgroundColor: "#F8F9FA",
    padding: 12,
    borderRadius: 10,
    marginHorizontal: 4,
    alignItems: "center",
  },
  infoLabel: {
    fontSize: 11,
    color: "#666",
    marginBottom: 4,
  },
  infoValue: {
    fontSize: 14,
    fontWeight: "600",
    color: "#1a1a1a",
  },
  financialSection: {
    backgroundColor: "#E3F2FD",
    padding: 12,
    borderRadius: 10,
    marginBottom: 12,
  },
  financialItem: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginBottom: 6,
  },
  financialLabel: {
    fontSize: 13,
    color: "#1565C0",
    fontWeight: "500",
  },
  financialValue: {
    fontSize: 13,
    color: "#0D47A1",
    fontWeight: "bold",
  },
  agentSection: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#FFF3E0",
    padding: 10,
    borderRadius: 8,
    marginBottom: 16,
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
  actionButtons: {
    flexDirection: "row",
    justifyContent: "space-between",
  },
  actionBtn: {
    flex: 0.31,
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
  adjustBtn: {
    backgroundColor: "#0288D1", // blue for adjust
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
  modalPropertyInfo: {
    backgroundColor: "#F5F7FA",
    padding: 16,
    borderRadius: 12,
    marginBottom: 20,
  },
  modalPropertyTitle: {
    fontSize: 16,
    fontWeight: "600",
    color: "#1a1a1a",
    marginBottom: 6,
  },
  modalPropertyAddress: {
    fontSize: 13,
    color: "#666",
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