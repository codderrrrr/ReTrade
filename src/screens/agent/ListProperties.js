import { Ionicons } from "@expo/vector-icons";
import AsyncStorage from "@react-native-async-storage/async-storage";
import React, { useEffect, useState } from "react";
import {
    ActivityIndicator,
    Alert,
    FlatList,
    Image,
    SafeAreaView,
    StyleSheet,
    Text,
    TextInput,
    TouchableOpacity,
    View,
} from "react-native";
import BACK_END_URL from "../../APIEndpoint";

export default function ListProperties() {
  const [listings, setListings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [appealMessage, setAppealMessage] = useState("");
  const [selectedProperty, setSelectedProperty] = useState(null);
  const [appealing, setAppealing] = useState(false);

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
        Alert.alert("Success", "Appeal submitted!");
        setAppealMessage("");
        setSelectedProperty(null);
        fetchListings(); // Refresh listings after appeal submission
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

  const renderItem = ({ item }) => (
    <View style={styles.card}>
      {item.image_url && <Image source={{ uri: item.image_url }} style={styles.image} />}
      <View style={styles.content}>
        <Text style={styles.title}>{item.title}</Text>
        <Text style={styles.address}>📍 {item.address}</Text>
        <Text style={styles.type}>🏠 {item.property_type}</Text>
        <View style={styles.row}>
          <Text style={styles.detail}>🛏 {item.bedrooms} Beds</Text>
          <Text style={styles.detail}>🛁 {item.bathrooms} Baths</Text>
        </View>
        <Text style={styles.valuation}>💰 Valuation: {item.total_valuation}</Text>
        <Text style={styles.shares}>📊 Shares: {item.available_shares}/{item.total_shares}</Text>

        <View style={[styles.badge, item.status === "PENDING" ? styles.pending : styles.approved]}>
          <Text style={styles.badgeText}>{item.status}</Text>
        </View>

        {/* Appeal Section */}
        {(item.status === "PENDING" || item.status === "REJECTED") && (
          <>
            <TextInput
              placeholder="Write your appeal message..."
              style={styles.input}
              value={selectedProperty?.id === item.id ? appealMessage : ""}
              onChangeText={(text) => {
                setSelectedProperty(item);
                setAppealMessage(text);
              }}
            />
            <TouchableOpacity
              style={styles.button}
              onPress={submitAppeal}
              disabled={appealing || selectedProperty?.id !== item.id || !appealMessage}
            >
              <Text style={styles.buttonText}>{appealing ? "Submitting..." : "Submit Appeal"}</Text>
            </TouchableOpacity>
          </>
        )}
      </View>
    </View>
  );

  if (loading) {
    return (
      <View style={styles.loader}>
        <ActivityIndicator size="large" color="#007AFF" />
      </View>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.headerContainer}>
        <Text style={styles.header}>📋 My Listings</Text>
        <TouchableOpacity style={styles.refreshButton} onPress={fetchListings}>
          <Ionicons name="refresh" size={24} color="#fff" />
        </TouchableOpacity>
      </View>

      <FlatList
        data={listings}
        keyExtractor={(item) => item.id}
        renderItem={renderItem}
        contentContainerStyle={{ paddingBottom: 20 }}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#F0F4F8", paddingHorizontal: 16 },
  headerContainer: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginVertical: 16,
  },
  header: { fontSize: 26, fontWeight: "bold", color: "#111827" },
  refreshButton: {
    backgroundColor: "#007AFF",
    padding: 10,
    borderRadius: 8,
  },
  card: { backgroundColor: "#fff", borderRadius: 16, marginBottom: 20, shadowColor: "#000", shadowOpacity: 0.1, shadowRadius: 8, shadowOffset: { width: 0, height: 4 }, elevation: 4, overflow: "hidden" },
  image: { width: "100%", height: 180 },
  content: { padding: 16 },
  title: { fontSize: 20, fontWeight: "700", color: "#1F2937" },
  address: { fontSize: 14, color: "#6B7280", marginVertical: 4 },
  type: { fontSize: 14, fontWeight: "600", color: "#2563EB", marginBottom: 8 },
  row: { flexDirection: "row", justifyContent: "space-between", marginVertical: 4 },
  detail: { fontSize: 14, color: "#374151" },
  valuation: { fontSize: 14, fontWeight: "600", marginTop: 8, color: "#059669" },
  shares: { fontSize: 14, color: "#374151", marginTop: 4 },
  badge: { marginTop: 12, alignSelf: "flex-start", paddingHorizontal: 12, paddingVertical: 6, borderRadius: 12 },
  pending: { backgroundColor: "#FBBF24" },
  approved: { backgroundColor: "#34D399" },
  badgeText: { color: "#fff", fontWeight: "bold" },
  input: { borderWidth: 1, borderColor: "#ddd", borderRadius: 8, padding: 10, marginTop: 10 },
  button: { backgroundColor: "#007AFF", padding: 12, borderRadius: 8, alignItems: "center", marginTop: 8 },
  buttonText: { color: "#fff", fontWeight: "bold" },
  loader: { flex: 1, justifyContent: "center", alignItems: "center" },
});
