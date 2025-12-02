import AsyncStorage from '@react-native-async-storage/async-storage';
import React, { useEffect, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  FlatList,
  Pressable,
  RefreshControl,
  StyleSheet,
  Text,
  View
} from 'react-native';

import BACK_END_URL from "../../APIEndpoint";

export default function UsersApprovals() {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const fetchPendingUsers = async () => {
    try {
      const token = await AsyncStorage.getItem('access_token');
      if (!token) return;

      const response = await fetch(`${BACK_END_URL}/admin/approvals/users`, {
        headers: { Authorization: `Bearer ${token}` },
      });

      const data = await response.json();
      if (response.ok) setUsers(data);
    } catch (err) {
      console.log(err);
      Alert.alert('Error', 'Failed to fetch users');
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => {
    fetchPendingUsers();
  }, []);

  const onRefresh = () => {
    setRefreshing(true);
    fetchPendingUsers();
  };

  const updateUserStatus = async (userId, newStatus) => {
    try {
      const token = await AsyncStorage.getItem("access_token");

      const response = await fetch(
        `${BACK_END_URL}/admin/approvals/users/${userId}`,
        {
          method: "PUT",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({ status: newStatus }),
        }
      );

      const data = await response.json();

      if (!response.ok) {
        Alert.alert("Error", data.detail || "Action failed");
        console.log(data);
        return;
      }

      Alert.alert("Success", `User ${newStatus.toLowerCase()} successfully`);
      setUsers((prev) => prev.filter((u) => u.id !== userId));
    } catch (error) {
      Alert.alert("Error", "Something went wrong");
    }
  };

  const approveUser = (id) => updateUserStatus(id, "ACTIVE");
  const rejectUser = (id) => updateUserStatus(id, "REJECTED");

  const getRoleColor = (role) => {
    const colors = {
      ADMIN: { bg: '#FEE2E2', text: '#991B1B' },
      INVESTOR: { bg: '#DBEAFE', text: '#1E40AF' },
      AGENT: { bg: '#D1FAE5', text: '#065F46' },
      USER: { bg: '#E0E7FF', text: '#3730A3' },
    };
    return colors[role] || colors.USER;
  };

  const getRoleIcon = (role) => {
    const icons = {
      ADMIN: '👑',
      INVESTOR: '💼',
      AGENT: '🏢',
      USER: '👤',
    };
    return icons[role] || '👤';
  };

  const renderUser = ({ item, index }) => {
    const roleColors = getRoleColor(item.role);
    
    return (
      <View style={[styles.card, { opacity: 1 }]}>
        {/* Header with Avatar */}
        <View style={styles.cardHeader}>
          <View style={styles.avatarContainer}>
            <View style={styles.avatar}>
              <Text style={styles.avatarText}>
                {item.full_name.charAt(0).toUpperCase()}
              </Text>
            </View>
            <View style={styles.headerInfo}>
              <Text style={styles.name}>{item.full_name}</Text>
              <Text style={styles.email}>{item.email}</Text>
            </View>
          </View>
          
          <View style={[styles.roleBadge, { backgroundColor: roleColors.bg }]}>
            <Text style={styles.roleIcon}>{getRoleIcon(item.role)}</Text>
            <Text style={[styles.roleText, { color: roleColors.text }]}>
              {item.role}
            </Text>
          </View>
        </View>

        {/* Info Grid */}
        <View style={styles.infoGrid}>
          <View style={styles.infoCard}>
            <Text style={styles.infoIcon}>💰</Text>
            <Text style={styles.infoLabel}>Wallet Balance</Text>
            <Text style={styles.infoValue}>Rs.{item.wallet_balance || "0.00"}</Text>
          </View>
          
          <View style={styles.infoCard}>
            <Text style={styles.infoIcon}>⏱️</Text>
            <Text style={styles.infoLabel}>Status</Text>
            <View style={styles.statusBadge}>
              <Text style={styles.statusText}>{item.status}</Text>
            </View>
          </View>
        </View>

        {/* Action Buttons */}
        <View style={styles.buttonRow}>
          <Pressable
            style={({ pressed }) => [
              styles.rejectBtn,
              pressed && styles.buttonPressed,
            ]}
            onPress={() => rejectUser(item.id)}
            android_ripple={{ color: 'rgba(255, 255, 255, 0.3)' }}
          >
            <Text style={styles.btnIcon}>✕</Text>
            <Text style={styles.btnText}>Reject</Text>
          </Pressable>

          <Pressable
            style={({ pressed }) => [
              styles.approveBtn,
              pressed && styles.buttonPressed,
            ]}
            onPress={() => approveUser(item.id)}
            android_ripple={{ color: 'rgba(255, 255, 255, 0.3)' }}
          >
            <Text style={styles.btnIcon}>✓</Text>
            <Text style={styles.btnText}>Approve</Text>
          </Pressable>
        </View>
      </View>
    );
  };

  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <View style={styles.loadingCard}>
          <ActivityIndicator size="large" color="#6366F1" />
          <Text style={styles.loadingText}>Loading approvals...</Text>
        </View>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      {/* List */}
      <FlatList
        data={users}
        keyExtractor={(item) => item.id}
        renderItem={renderUser}
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.listContent}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={onRefresh}
            colors={['#6366F1']}
            tintColor="#6366F1"
          />
        }
        ListEmptyComponent={
          <View style={styles.emptyContainer}>
            <Text style={styles.emptyIcon}>🎉</Text>
            <Text style={styles.emptyTitle}>All caught up!</Text>
            <Text style={styles.emptyText}>
              No pending user approvals at the moment
            </Text>
          </View>
        }
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F8FAFC',
  },

  header: {
    backgroundColor: '#6366F1',
    paddingTop: 60,
    paddingBottom: 24,
    paddingHorizontal: 20,
    borderBottomLeftRadius: 24,
    borderBottomRightRadius: 24,
    shadowColor: '#6366F1',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 8,
  },

  headerContent: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 16,
  },

  headerIcon: {
    fontSize: 40,
  },

  title: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#FFFFFF',
    marginBottom: 4,
  },

  subtitle: {
    fontSize: 15,
    color: '#E0E7FF',
  },

  listContent: {
    padding: 16,
    paddingTop: 20,
  },

  card: {
    backgroundColor: '#FFFFFF',
    borderRadius: 20,
    padding: 20,
    marginBottom: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 12,
    elevation: 4,
  },

  cardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 20,
  },

  avatarContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
    gap: 12,
  },

  avatar: {
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: '#6366F1',
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: '#6366F1',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.3,
    shadowRadius: 4,
    elevation: 3,
  },

  avatarText: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#FFFFFF',
  },

  headerInfo: {
    flex: 1,
  },

  name: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#1E293B',
    marginBottom: 4,
  },

  email: {
    fontSize: 14,
    color: '#64748B',
  },

  roleBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 8,
    paddingHorizontal: 12,
    borderRadius: 12,
    gap: 6,
  },

  roleIcon: {
    fontSize: 16,
  },

  roleText: {
    fontSize: 13,
    fontWeight: '700',
  },

  infoGrid: {
    flexDirection: 'row',
    gap: 12,
    marginBottom: 20,
  },

  infoCard: {
    flex: 1,
    backgroundColor: '#F8FAFC',
    padding: 16,
    borderRadius: 16,
    alignItems: 'center',
  },

  infoIcon: {
    fontSize: 24,
    marginBottom: 8,
  },

  infoLabel: {
    fontSize: 12,
    color: '#64748B',
    marginBottom: 6,
    fontWeight: '500',
  },

  infoValue: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#1E293B',
  },

  statusBadge: {
    backgroundColor: '#FEF3C7',
    paddingVertical: 6,
    paddingHorizontal: 12,
    borderRadius: 8,
    marginTop: 4,
  },

  statusText: {
    color: '#92400E',
    fontWeight: 'bold',
    fontSize: 12,
  },

  buttonRow: {
    flexDirection: 'row',
    gap: 12,
  },

  approveBtn: {
    backgroundColor: '#10B981',
    flex: 1,
    paddingVertical: 16,
    borderRadius: 14,
    alignItems: 'center',
    flexDirection: 'row',
    justifyContent: 'center',
    gap: 8,
    shadowColor: '#10B981',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 4,
  },

  rejectBtn: {
    backgroundColor: '#EF4444',
    flex: 1,
    paddingVertical: 16,
    borderRadius: 14,
    alignItems: 'center',
    flexDirection: 'row',
    justifyContent: 'center',
    gap: 8,
    shadowColor: '#EF4444',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 4,
  },

  buttonPressed: {
    opacity: 0.8,
    transform: [{ scale: 0.98 }],
  },

  btnIcon: {
    fontSize: 18,
    color: '#FFFFFF',
    fontWeight: 'bold',
  },

  btnText: {
    color: '#FFFFFF',
    fontWeight: 'bold',
    fontSize: 16,
  },

  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#F8FAFC',
  },

  loadingCard: {
    backgroundColor: '#FFFFFF',
    padding: 40,
    borderRadius: 20,
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.1,
    shadowRadius: 12,
    elevation: 5,
  },

  loadingText: {
    marginTop: 16,
    fontSize: 16,
    color: '#64748B',
    fontWeight: '500',
  },

  emptyContainer: {
    alignItems: 'center',
    paddingTop: 80,
    paddingHorizontal: 40,
  },

  emptyIcon: {
    fontSize: 80,
    marginBottom: 20,
  },

  emptyTitle: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#1E293B',
    marginBottom: 8,
  },

  emptyText: {
    fontSize: 16,
    color: '#64748B',
    textAlign: 'center',
    lineHeight: 24,
  },
});