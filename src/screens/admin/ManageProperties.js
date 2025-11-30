import AsyncStorage from '@react-native-async-storage/async-storage';
import React, { useEffect, useState } from 'react';
import {
    ActivityIndicator,
    Alert,
    FlatList,
    Modal,
    Pressable,
    RefreshControl,
    StyleSheet,
    Text,
    View
} from 'react-native';
import BACK_END_URL from '../../APIEndpoint';

const ManageProperties = () => {
  const [properties, setProperties] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState(null);
  const [selectedProperty, setSelectedProperty] = useState(null);
  const [modalVisible, setModalVisible] = useState(false);
  const [updatingStatus, setUpdatingStatus] = useState(false);

  const fetchProperties = async () => {
    try {
      setError(null);

      const token = await AsyncStorage.getItem("access_token");
      if (!token) {
        Alert.alert("Error", "Token not found. Please login again.");
        setLoading(false);
        return;
      }

      const response = await fetch(`${BACK_END_URL}/admin/manage/properties`, {
        headers: { Authorization: `Bearer ${token}` },
      });

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      const data = await response.json();
      setProperties(data);
    } catch (err) {
      setError(err.message);
      console.error('Error fetching properties:', err);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  const updatePropertyStatus = async (propId, action) => {
    setUpdatingStatus(true);
    try {
        const token = await AsyncStorage.getItem("access_token");
      if (!token) {
        Alert.alert("Error", "Token not found. Please login again.");
        setLoading(false);
        return;
      }

      const response = await fetch(
        `${BACK_END_URL}/admin/manage/properties/${propId}/status?action=${action}`,
        {
          method: 'PUT',
          headers: {
            'Accept': 'application/json',
            'Authorization': `Bearer ${token}`,
          },
        }
      );

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.detail || 'Failed to update status');
      }

      const result = await response.json();
      
      Alert.alert('Success', `Property status updated!`);
      
      // Refresh the properties list
      fetchProperties();
      setModalVisible(false);
      
    } catch (err) {
      Alert.alert('Error', err.message);
      console.error('Error updating status:', err);
    } finally {
      setUpdatingStatus(false);
    }
  };

  useEffect(() => {
    fetchProperties();
  }, []);

  const onRefresh = () => {
    setRefreshing(true);
    fetchProperties();
  };

  const handlePropertyPress = (property) => {
    setSelectedProperty(property);
    setModalVisible(true);
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'PENDING':
        return '#FFA500';
      case 'APPROVED':
        return '#4CAF50';
      case 'DELISTED':
        return '#F44336';
      default:
        return '#757575';
    }
  };

  const getPropertyTypeIcon = (type) => {
    switch (type) {
      case 'HOUSE':
        return '🏠';
      case 'APARTMENT':
        return '🏢';
      case 'VILLA':
        return '🏛️';
      default:
        return '🏘️';
    }
  };

  const renderPropertyCard = ({ item }) => (
    <Pressable 
      style={styles.card}
      onPress={() => handlePropertyPress(item)}
      android_ripple={{ color: 'rgba(0, 122, 255, 0.1)' }}
    >
      <View style={styles.cardHeader}>
        <View style={styles.titleRow}>
          <Text style={styles.propertyIcon}>
            {getPropertyTypeIcon(item.property_type)}
          </Text>
          <View style={styles.titleContainer}>
            <Text style={styles.title} numberOfLines={1}>
              {item.title}
            </Text>
            <Text style={styles.address} numberOfLines={1}>
              📍 {item.address}
            </Text>
          </View>
        </View>
        <View style={[styles.statusBadge, { backgroundColor: getStatusColor(item.status) }]}>
          <Text style={styles.statusText}>{item.status}</Text>
        </View>
      </View>

      <Text style={styles.description} numberOfLines={2}>
        {item.description}
      </Text>

      <View style={styles.detailsGrid}>
        <View style={styles.detailItem}>
          <Text style={styles.detailLabel}>🛏️ Bedrooms</Text>
          <Text style={styles.detailValue}>{item.bedrooms}</Text>
        </View>
        <View style={styles.detailItem}>
          <Text style={styles.detailLabel}>🚿 Bathrooms</Text>
          <Text style={styles.detailValue}>{item.bathrooms}</Text>
        </View>
      </View>

      <View style={styles.financialSection}>
        <View style={styles.financialRow}>
          <Text style={styles.financialLabel}>Total Valuation</Text>
          <Text style={styles.financialValue}>${item.total_valuation}</Text>
        </View>
        <View style={styles.financialRow}>
          <Text style={styles.financialLabel}>Price per Share</Text>
          <Text style={styles.financialValue}>${item.price_per_share}</Text>
        </View>
        <View style={styles.financialRow}>
          <Text style={styles.financialLabel}>Available Shares</Text>
          <Text style={styles.shareValue}>
            {item.available_shares} / {item.total_shares}
          </Text>
        </View>
      </View>

      {item.agent && (
        <View style={styles.agentSection}>
          <Text style={styles.agentLabel}>Agent: {item.agent.full_name}</Text>
          <Text style={styles.agentRole}>({item.agent.role})</Text>
        </View>
      )}

      <View style={styles.footer}>
        <Text style={styles.footerText}>
          Rent: ${item.accumulated_rent}
        </Text>
        <Text style={styles.footerText}>
          Damages: ${item.total_damages}
        </Text>
      </View>
    </Pressable>
  );

  const renderStatusModal = () => (
    <Modal
      animationType="slide"
      transparent={true}
      visible={modalVisible}
      onRequestClose={() => setModalVisible(false)}
    >
      <View style={styles.modalOverlay}>
        <View style={styles.modalContent}>
          <View style={styles.modalHeader}>
            <Text style={styles.modalTitle}>Update Property Status</Text>
            <Pressable 
              onPress={() => setModalVisible(false)}
              style={styles.closeButton}
            >
              <Text style={styles.closeButtonText}>✕</Text>
            </Pressable>
          </View>

          {selectedProperty && (
            <>
              <View style={styles.propertyInfo}>
                <Text style={styles.propertyInfoTitle}>
                  {selectedProperty.title}
                </Text>
                <Text style={styles.propertyInfoAddress}>
                  {selectedProperty.address}
                </Text>
                <View style={[
                  styles.currentStatusBadge, 
                  { backgroundColor: getStatusColor(selectedProperty.status) }
                ]}>
                  <Text style={styles.currentStatusText}>
                    Current: {selectedProperty.status}
                  </Text>
                </View>
              </View>

              <Text style={styles.actionLabel}>Select Action:</Text>

              <View style={styles.actionButtons}>
                <Pressable
                  style={[styles.actionButton, styles.approveButton]}
                  onPress={() => updatePropertyStatus(selectedProperty.id, 'REACTIVATE')}
                  disabled={updatingStatus}
                >
                  {updatingStatus ? (
                    <ActivityIndicator color="#FFFFFF" />
                  ) : (
                    <>
                      <Text style={styles.actionButtonIcon}>✓</Text>
                      <Text style={styles.actionButtonText}>Approve</Text>
                    </>
                  )}
                </Pressable>

                <Pressable
                  style={[styles.actionButton, styles.rejectButton]}
                  onPress={() => updatePropertyStatus(selectedProperty.id, 'DELIST')}
                  disabled={updatingStatus}
                >
                  {updatingStatus ? (
                    <ActivityIndicator color="#FFFFFF" />
                  ) : (
                    <>
                      <Text style={styles.actionButtonIcon}>✕</Text>
                      <Text style={styles.actionButtonText}>Reject</Text>
                    </>
                  )}
                </Pressable>
              </View>
            </>
          )}
        </View>
      </View>
    </Modal>
  );

  if (loading) {
    return (
      <View style={styles.centerContainer}>
        <ActivityIndicator size="large" color="#007AFF" />
        <Text style={styles.loadingText}>Loading properties...</Text>
      </View>
    );
  }

  if (error) {
    return (
      <View style={styles.centerContainer}>
        <Text style={styles.errorIcon}>⚠️</Text>
        <Text style={styles.errorText}>Error: {error}</Text>
        <Pressable style={styles.retryButton} onPress={fetchProperties}>
          <Text style={styles.retryButtonText}>Retry</Text>
        </Pressable>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <FlatList
        data={properties}
        renderItem={renderPropertyCard}
        keyExtractor={(item) => item.id}
        contentContainerStyle={styles.listContainer}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={onRefresh}
            colors={['#007AFF']}
          />
        }
        ListEmptyComponent={
          <View style={styles.emptyContainer}>
            <Text style={styles.emptyIcon}>🏘️</Text>
            <Text style={styles.emptyText}>No properties found</Text>
          </View>
        }
      />

      {renderStatusModal()}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F5F5F5',
  },
  header: {
    backgroundColor: '#007AFF',
    padding: 20,
    paddingTop: 60,
    paddingBottom: 30,
  },
  headerTitle: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#FFFFFF',
    marginBottom: 5,
  },
  headerSubtitle: {
    fontSize: 16,
    color: '#E0E0E0',
  },
  listContainer: {
    padding: 16,
  },
  card: {
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    padding: 16,
    marginBottom: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  cardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 12,
  },
  titleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
    marginRight: 8,
  },
  propertyIcon: {
    fontSize: 32,
    marginRight: 12,
  },
  titleContainer: {
    flex: 1,
  },
  title: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 4,
  },
  address: {
    fontSize: 14,
    color: '#666',
  },
  statusBadge: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 12,
  },
  statusText: {
    color: '#FFFFFF',
    fontSize: 12,
    fontWeight: '600',
  },
  description: {
    fontSize: 14,
    color: '#666',
    marginBottom: 16,
    lineHeight: 20,
  },
  detailsGrid: {
    flexDirection: 'row',
    marginBottom: 16,
  },
  detailItem: {
    flex: 1,
    backgroundColor: '#F8F8F8',
    padding: 12,
    borderRadius: 8,
    marginRight: 8,
  },
  detailLabel: {
    fontSize: 12,
    color: '#666',
    marginBottom: 4,
  },
  detailValue: {
    fontSize: 16,
    fontWeight: '600',
    color: '#333',
  },
  financialSection: {
    backgroundColor: '#F0F8FF',
    padding: 12,
    borderRadius: 8,
    marginBottom: 12,
  },
  financialRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 8,
  },
  financialLabel: {
    fontSize: 14,
    color: '#666',
  },
  financialValue: {
    fontSize: 14,
    fontWeight: '600',
    color: '#007AFF',
  },
  shareValue: {
    fontSize: 14,
    fontWeight: '600',
    color: '#4CAF50',
  },
  agentSection: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingTop: 12,
    borderTopWidth: 1,
    borderTopColor: '#E0E0E0',
    marginBottom: 12,
  },
  agentLabel: {
    fontSize: 14,
    color: '#333',
    fontWeight: '500',
    marginRight: 6,
  },
  agentRole: {
    fontSize: 12,
    color: '#666',
  },
  footer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingTop: 12,
    borderTopWidth: 1,
    borderTopColor: '#E0E0E0',
  },
  footerText: {
    fontSize: 13,
    color: '#666',
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'flex-end',
  },
  modalContent: {
    backgroundColor: '#FFFFFF',
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    padding: 24,
    maxHeight: '70%',
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 20,
  },
  modalTitle: {
    fontSize: 22,
    fontWeight: 'bold',
    color: '#333',
  },
  closeButton: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: '#F0F0F0',
    justifyContent: 'center',
    alignItems: 'center',
  },
  closeButtonText: {
    fontSize: 20,
    color: '#666',
  },
  propertyInfo: {
    backgroundColor: '#F8F8F8',
    padding: 16,
    borderRadius: 12,
    marginBottom: 24,
  },
  propertyInfoTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 4,
  },
  propertyInfoAddress: {
    fontSize: 14,
    color: '#666',
    marginBottom: 12,
  },
  currentStatusBadge: {
    alignSelf: 'flex-start',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 12,
  },
  currentStatusText: {
    color: '#FFFFFF',
    fontSize: 12,
    fontWeight: '600',
  },
  actionLabel: {
    fontSize: 16,
    fontWeight: '600',
    color: '#333',
    marginBottom: 16,
  },
  actionButtons: {
    gap: 12,
  },
  actionButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 16,
    borderRadius: 12,
    gap: 8,
  },
  approveButton: {
    backgroundColor: '#4CAF50',
  },
  rejectButton: {
    backgroundColor: '#F44336',
  },
  pendingButton: {
    backgroundColor: '#FFA500',
  },
  actionButtonIcon: {
    fontSize: 20,
    color: '#FFFFFF',
  },
  actionButtonText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '600',
  },
  centerContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#F5F5F5',
    padding: 20,
  },
  loadingText: {
    marginTop: 12,
    fontSize: 16,
    color: '#666',
  },
  errorIcon: {
    fontSize: 64,
    marginBottom: 16,
  },
  errorText: {
    fontSize: 16,
    color: '#F44336',
    textAlign: 'center',
    marginBottom: 20,
  },
  retryButton: {
    backgroundColor: '#007AFF',
    paddingHorizontal: 24,
    paddingVertical: 12,
    borderRadius: 8,
  },
  retryButtonText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '600',
  },
  emptyContainer: {
    alignItems: 'center',
    paddingTop: 60,
  },
  emptyIcon: {
    fontSize: 64,
    marginBottom: 16,
  },
  emptyText: {
    fontSize: 18,
    color: '#999',
  },
});

export default ManageProperties;