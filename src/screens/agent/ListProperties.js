import { Ionicons } from "@expo/vector-icons";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { LinearGradient } from 'expo-linear-gradient';
import React, { useEffect, useState } from "react";
import { ActivityIndicator, Alert, Animated, FlatList, SafeAreaView, StyleSheet, Text, TextInput, TouchableOpacity, View } from "react-native";
import BACK_END_URL from "../../APIEndpoint";

export default function ListProperties() {
  const [listings, setListings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [appealMessage, setAppealMessage] = useState("");
  const [selectedProperty, setSelectedProperty] = useState(null);
  const [appealing, setAppealing] = useState(false);
  const [fadeAnim] = useState(new Animated.Value(0));

  const fetchListings = async () => {
    setLoading(true);
    try {
      const token = await AsyncStorage.getItem("access_token");
      if (!token) {
        Alert.alert("Error", "Token not found. Please login again.");
        setLoading(false);
        return;
      }

      const response = await fetch(`${BACK_END_URL}/agent/properties/mine`, {
        method: "GET",
        headers: {
          Authorization: `Bearer ${token}`,
          Accept: "application/json",
        },
      });

      const data = await response.json();
      setListings(data);                   
      Animated.timing(fadeAnim, {
        toValue: 1,
        duration: 600,
        useNativeDriver: true,
      }).start();
    } catch (error) {
      console.error("Error fetching listings:", error);
      Alert.alert("Error", "Failed to fetch listings.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchListings();
  }, []);

  const submitAppeal = async () => {
    if (!appealMessage || !selectedProperty) return;

    setAppealing(true);
    try {
      const token = await AsyncStorage.getItem("access_token");
      const response = await fetch(`${BACK_END_URL}/agent/appeals`, {
        method: "POST",
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          property_id: selectedProperty.id,
          message: appealMessage,
        }),
      });

      const data = await response.json();
      if (response.ok) {
        Alert.alert("Success", "Appeal submitted successfully!");
        setAppealMessage("");
        setSelectedProperty(null);
        fetchListings();
      } else {
        Alert.alert(
          "Error",
          data.detail ? data.detail[0].msg : "Failed to submit appeal"
        );
      }
    } catch (error) {
      console.error(error);
      Alert.alert("Error", "Something went wrong while submitting appeal.");
    } finally {
      setAppealing(false);
    }
  };

  const getStatusConfig = (status) => {
    switch (status) {
      case "APPROVED":
        return { colors: ["#10b981", "#059669"], icon: "checkmark-circle", bgColor: "#d1fae5" };
      case "PENDING":
        return { colors: ["#f59e0b", "#d97706"], icon: "time", bgColor: "#fef3c7" };
      case "REJECTED":
        return { colors: ["#ef4444", "#dc2626"], icon: "close-circle", bgColor: "#fee2e2" };
      default:
        return { colors: ["#6b7280", "#4b5563"], icon: "help-circle", bgColor: "#e5e7eb" };
    }
  };

  const getPropertyTypeIcon = (type) => {
    switch (type) {
      case 'HOUSE': return '🏠';
      case 'APARTMENT': return '🏢';
      case 'COMMERCIAL': return '🏛️';
      case 'LAND': return '🌱';
      default: return '🏘️';
    }
  };

  const formatCurrency = (amount) => {
    return `Rs ${parseFloat(amount || 0).toLocaleString('en-PK', {
      minimumFractionDigits: 0,
      maximumFractionDigits: 0
    })}`;
  };

  const formatDate = (dateString) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric'
    });
  };

  const renderItem = ({ item, index }) => {
    const statusConfig = getStatusConfig(item.status);

    return (
      <Animated.View 
        style={[
          styles.cardWrapper,
          { 
            opacity: fadeAnim,
            transform: [{
              translateY: fadeAnim.interpolate({
                inputRange: [0, 1],
                outputRange: [50, 0]
              })
            }]
          }
        ]}
      >
        <View style={styles.card}>
          {/* Property Header with Image */}
          <View style={styles.imageContainer}>
            <LinearGradient
              colors={['#6366f1', '#8b5cf6', '#a855f7']}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 1 }}
              style={styles.image}
            >
              <View style={styles.placeholderImage}>
                <Text style={styles.propertyEmoji}>{getPropertyTypeIcon(item.property_type)}</Text>
              </View>
            </LinearGradient>

            {/* Status Badge */}
            <LinearGradient
              colors={statusConfig.colors}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 0 }}
              style={styles.statusBadge}
            >
              <Ionicons name={statusConfig.icon} size={14} color="#fff" />
              <Text style={styles.statusText}>{item.status}</Text>
            </LinearGradient>
          </View>

          {/* Content */}
          <View style={styles.content}>
            {/* Title & Type */}
            <View style={styles.titleRow}>
              <Text style={styles.title} numberOfLines={2}>{item.title}</Text>
              <View style={styles.typeBadge}>
                <Text style={styles.typeText}>{item.property_type}</Text>
              </View>
            </View>

            {/* Description */}
            {item.description && (
              <Text style={styles.description} numberOfLines={2}>
                {item.description}
              </Text>
            )}

            {/* Location */}
            <View style={styles.locationRow}>
              <Ionicons name="location" size={16} color="#6366f1" />
              <Text style={styles.address} numberOfLines={1}>{item.address}</Text>
            </View>

            {/* Property Details Grid */}
            <View style={styles.detailsGrid}>
              <View style={styles.detailItem}>
                <Ionicons name="bed" size={20} color="#6366f1" />
                <Text style={styles.detailText}>{item.bedrooms}</Text>
                <Text style={styles.detailLabel}>Bedrooms</Text>
              </View>
              
              <View style={styles.dividerVertical} />
              
              <View style={styles.detailItem}>
                <Ionicons name="water" size={20} color="#6366f1" />
                <Text style={styles.detailText}>{item.bathrooms}</Text>
                <Text style={styles.detailLabel}>Bathrooms</Text>
              </View>
              
              <View style={styles.dividerVertical} />
              
              <View style={styles.detailItem}>
                <Ionicons name="pie-chart" size={20} color="#6366f1" />
                <Text style={styles.detailText}>{item.available_shares}/{item.total_shares}</Text>
                <Text style={styles.detailLabel}>Shares</Text>
              </View>
            </View>

            {/* Valuation Section */}
            <View style={styles.valuationCard}>
              <View style={styles.valuationRow}>
                <View style={styles.valuationItem}>
                  <Text style={styles.valuationLabel}>Total Valuation</Text>
                  <Text style={styles.valuationAmount}>{formatCurrency(item.total_valuation)}</Text>
                </View>
                
                <View style={styles.valuationDivider} />
                
                <View style={styles.valuationItem}>
                  <Text style={styles.valuationLabel}>Per Share</Text>
                  <Text style={styles.pricePerShare}>{formatCurrency(item.price_per_share)}</Text>
                </View>
              </View>
            </View>

            {/* Agent Info */}
            <View style={styles.agentCard}>
              <View style={styles.agentAvatar}>
                <Text style={styles.agentAvatarText}>
                  {item.agent?.full_name?.charAt(0).toUpperCase() || 'A'}
                </Text>
              </View>
              <View style={styles.agentInfo}>
                <Text style={styles.agentLabel}>Listed by</Text>
                <Text style={styles.agentName}>{item.agent?.full_name || 'Agent'}</Text>
                <Text style={styles.agentRole}>{item.agent?.role || 'N/A'}</Text>
              </View>
              <View style={styles.agentBadge}>
                <Ionicons name="shield-checkmark" size={16} color="#10b981" />
              </View>
            </View>

            {/* Dates */}
            <View style={styles.datesContainer}>
              <View style={styles.dateItem}>
                <Ionicons name="calendar-outline" size={14} color="#64748b" />
                <Text style={styles.dateText}>Listed: {formatDate(item.created_at)}</Text>
              </View>
              {item.updated_at !== item.created_at && (
                <View style={styles.dateItem}>
                  <Ionicons name="refresh-outline" size={14} color="#64748b" />
                  <Text style={styles.dateText}>Updated: {formatDate(item.updated_at)}</Text>
                </View>
              )}
            </View>

            {/* Appeal Section */}
            {(item.status === "PENDING" || item.status === "REJECTED") && (
              <View style={styles.appealSection}>
                <View style={styles.appealHeader}>
                  <Ionicons name="mail" size={18} color="#6366f1" />
                  <Text style={styles.appealTitle}>Submit Appeal</Text>
                </View>
                
                <TextInput
                  style={styles.input}
                  placeholder="Explain why this property should be approved..."
                  placeholderTextColor="#94a3b8"
                  multiline
                  numberOfLines={3}
                  value={selectedProperty?.id === item.id ? appealMessage : ""}
                  onChangeText={(text) => {
                    setSelectedProperty(item);
                    setAppealMessage(text);
                  }}
                />

                <TouchableOpacity
                  style={[
                    styles.submitButton,
                    (appealing && selectedProperty?.id === item.id) && styles.submitButtonDisabled
                  ]}
                  onPress={submitAppeal}
                  disabled={appealing && selectedProperty?.id === item.id}
                  activeOpacity={0.8}
                >
                  <LinearGradient
                    colors={['#6366f1', '#8b5cf6']}
                    start={{ x: 0, y: 0 }}
                    end={{ x: 1, y: 0 }}
                    style={styles.submitButtonGradient}
                  >
                    {appealing && selectedProperty?.id === item.id ? (
                      <>
                        <ActivityIndicator size="small" color="#fff" />
                        <Text style={styles.submitButtonText}>Submitting...</Text>
                      </>
                    ) : (
                      <>
                        <Ionicons name="send" size={16} color="#fff" />
                        <Text style={styles.submitButtonText}>Submit Appeal</Text>
                      </>
                    )}
                  </LinearGradient>
                </TouchableOpacity>
              </View>
            )}
          </View>
        </View>
      </Animated.View>
    );
  };

  if (loading) {
    return (
      <View style={styles.loaderContainer}>
        <ActivityIndicator size="large" color="#6366f1" />
        <Text style={styles.loaderText}>Loading your properties...</Text>
      </View>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      {/* Header */}
      <LinearGradient
        colors={['#6366f1', '#8b5cf6', '#a855f7']}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={styles.header}
      >
        <View style={styles.headerContent}>
          <View>
            <Text style={styles.headerTitle}>My Properties</Text>
            <Text style={styles.headerSubtitle}>{listings.length} Listings</Text>
          </View>
          <TouchableOpacity style={styles.refreshButton} onPress={fetchListings}>
            <Ionicons name="refresh" size={22} color="#fff" />
          </TouchableOpacity>
        </View>
      </LinearGradient>

      {/* Listings */}
      <FlatList
        data={listings}
        keyExtractor={item => item.id}
        renderItem={renderItem}
        contentContainerStyle={styles.listContent}
        showsVerticalScrollIndicator={false}
        ListEmptyComponent={
          <View style={styles.emptyContainer}>
            <Text style={styles.emptyEmoji}>🏠</Text>
            <Text style={styles.emptyText}>No properties yet</Text>
            <Text style={styles.emptySubtext}>Start by adding your first property</Text>
          </View>
        }
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#f8fafc",
  },
  header: {
    paddingTop: 20,
    paddingBottom: 24,
    paddingHorizontal: 20,
    borderBottomLeftRadius: 24,
    borderBottomRightRadius: 24,
    shadowColor: "#6366f1",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 8,
  },
  headerContent: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  headerTitle: {
    fontSize: 28,
    fontWeight: "800",
    color: "#fff",
    marginBottom: 4,
  },
  headerSubtitle: {
    fontSize: 14,
    color: "#e0e7ff",
    fontWeight: "500",
  },
  refreshButton: {
    backgroundColor: "rgba(255, 255, 255, 0.2)",
    padding: 12,
    borderRadius: 12,
  },
  listContent: {
    padding: 20,
    paddingBottom: 40,
  },
  cardWrapper: {
    marginBottom: 24,
  },
  card: {
    backgroundColor: "#fff",
    borderRadius: 24,
    overflow: "hidden",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.1,
    shadowRadius: 16,
    elevation: 5,
  },
  imageContainer: {
    position: "relative",
  },
  image: {
    width: "100%",
    height: 220,
  },
  placeholderImage: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
  },
  propertyEmoji: {
    fontSize: 80,
  },
  statusBadge: {
    position: "absolute",
    top: 16,
    right: 16,
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 20,
    gap: 6,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.2,
    shadowRadius: 4,
    elevation: 3,
  },
  statusText: {
    color: "#fff",
    fontSize: 12,
    fontWeight: "700",
    textTransform: "uppercase",
    letterSpacing: 0.5,
  },
  content: {
    padding: 20,
  },
  titleRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-start",
    marginBottom: 12,
    gap: 12,
  },
  title: {
    flex: 1,
    fontSize: 22,
    fontWeight: "800",
    color: "#0f172a",
    lineHeight: 28,
  },
  typeBadge: {
    backgroundColor: "#ede9fe",
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 8,
  },
  typeText: {
    color: "#6366f1",
    fontSize: 11,
    fontWeight: "700",
    textTransform: "uppercase",
    letterSpacing: 0.5,
  },
  description: {
    fontSize: 14,
    color: "#64748b",
    lineHeight: 20,
    marginBottom: 12,
  },
  locationRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    marginBottom: 20,
  },
  address: {
    fontSize: 14,
    color: "#475569",
    flex: 1,
    fontWeight: "500",
  },
  detailsGrid: {
    flexDirection: "row",
    justifyContent: "space-around",
    backgroundColor: "#f8fafc",
    borderRadius: 16,
    padding: 18,
    marginBottom: 16,
    borderWidth: 1,
    borderColor: "#e2e8f0",
  },
  detailItem: {
    alignItems: "center",
    gap: 6,
  },
  detailText: {
    fontSize: 18,
    fontWeight: "700",
    color: "#0f172a",
  },
  detailLabel: {
    fontSize: 11,
    color: "#64748b",
    fontWeight: "600",
    textTransform: "uppercase",
    letterSpacing: 0.5,
  },
  dividerVertical: {
    width: 1,
    backgroundColor: "#e2e8f0",
  },
  valuationCard: {
    backgroundColor: "#ecfdf5",
    borderRadius: 16,
    padding: 16,
    marginBottom: 16,
    borderWidth: 2,
    borderColor: "#a7f3d0",
  },
  valuationRow: {
    flexDirection: "row",
    alignItems: "center",
  },
  valuationItem: {
    flex: 1,
  },
  valuationLabel: {
    fontSize: 11,
    color: "#059669",
    fontWeight: "600",
    marginBottom: 6,
    textTransform: "uppercase",
    letterSpacing: 0.5,
  },
  valuationAmount: {
    fontSize: 22,
    fontWeight: "800",
    color: "#047857",
  },
  valuationDivider: {
    width: 2,
    height: 40,
    backgroundColor: "#a7f3d0",
    marginHorizontal: 16,
  },
  pricePerShare: {
    fontSize: 18,
    fontWeight: "700",
    color: "#059669",
  },
  agentCard: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#f8fafc",
    padding: 14,
    borderRadius: 14,
    marginBottom: 16,
    borderWidth: 1,
    borderColor: "#e2e8f0",
  },
  agentAvatar: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: "#6366f1",
    justifyContent: "center",
    alignItems: "center",
    marginRight: 12,
  },
  agentAvatarText: {
    fontSize: 20,
    fontWeight: "700",
    color: "#fff",
  },
  agentInfo: {
    flex: 1,
  },
  agentLabel: {
    fontSize: 10,
    color: "#64748b",
    fontWeight: "600",
    textTransform: "uppercase",
    letterSpacing: 0.5,
    marginBottom: 2,
  },
  agentName: {
    fontSize: 15,
    fontWeight: "700",
    color: "#0f172a",
    marginBottom: 2,
  },
  agentRole: {
    fontSize: 12,
    color: "#6366f1",
    fontWeight: "600",
  },
  agentBadge: {
    backgroundColor: "#d1fae5",
    padding: 8,
    borderRadius: 8,
  },
  datesContainer: {
    flexDirection: "row",
    gap: 16,
    marginBottom: 16,
  },
  dateItem: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
  },
  dateText: {
    fontSize: 12,
    color: "#64748b",
    fontWeight: "500",
  },
  appealSection: {
    backgroundColor: "#faf5ff",
    padding: 16,
    borderRadius: 16,
    borderWidth: 2,
    borderColor: "#e9d5ff",
    marginTop: 8,
  },
  appealHeader: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    marginBottom: 12,
  },
  appealTitle: {
    fontSize: 15,
    fontWeight: "700",
    color: "#6366f1",
  },
  input: {
    backgroundColor: "#fff",
    borderRadius: 12,
    padding: 14,
    fontSize: 14,
    color: "#0f172a",
    borderWidth: 1,
    borderColor: "#e2e8f0",
    marginBottom: 12,
    minHeight: 90,
    textAlignVertical: "top",
  },
  submitButton: {
    borderRadius: 12,
    overflow: "hidden",
    shadowColor: "#6366f1",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.3,
    shadowRadius: 4,
    elevation: 3,
  },
  submitButtonDisabled: {
    opacity: 0.6,
  },
  submitButtonGradient: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    paddingVertical: 14,
    paddingHorizontal: 20,
  },
  submitButtonText: {
    color: "#fff",
    fontSize: 15,
    fontWeight: "700",
  },
  loaderContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: "#f8fafc",
  },
  loaderText: {
    marginTop: 16,
    fontSize: 16,
    color: "#64748b",
    fontWeight: "500",
  },
  emptyContainer: {
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: 100,
  },
  emptyEmoji: {
    fontSize: 64,
    marginBottom: 16,
  },
  emptyText: {
    fontSize: 20,
    fontWeight: "700",
    color: "#0f172a",
    marginBottom: 8,
  },
  emptySubtext: {
    fontSize: 14,
    color: "#64748b",
  },
});