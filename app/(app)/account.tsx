// app/(app)/account.tsx
import { ScrollView, StyleSheet, Text, TouchableOpacity, View } from "react-native";

interface AccountSettings {
  email: string;
  phone: string;
  accountType: string;
}

export default function AccountScreen() {
  const userAccount: AccountSettings = {
    email: 'john.doe@example.com',
    phone: '+92 300 1234567',
    accountType: 'Premium',
  };

  const handleLogout = () => {
    console.log('Logout pressed');
    // TODO: Implement logout logic
  };

  const handleChangePassword = () => {
    console.log('Change password pressed');
  };

  const handleEditProfile = () => {
    console.log('Edit profile pressed');
  };

  const handleNotificationSettings = () => {
    console.log('Notification settings pressed');
  };

  return (
    <ScrollView style={styles.container} contentContainerStyle={{ paddingBottom: 30 }}>
      {/* Profile Card */}
      <View style={styles.profileCard}>
        <View style={styles.avatarContainer}>
          <Text style={styles.avatar}>JD</Text>
        </View>
        <Text style={styles.userName}>John Doe</Text>
        <Text style={styles.accountType}>{userAccount.accountType}</Text>
      </View>

      {/* Account Information */}
      <Text style={styles.sectionTitle}>Account Information</Text>
      
      <View style={styles.infoCard}>
        <View style={styles.infoRow}>
          <Text style={styles.infoLabel}>Email</Text>
          <Text style={styles.infoValue}>{userAccount.email}</Text>
        </View>
        <View style={[styles.infoRow, styles.borderTop]}>
          <Text style={styles.infoLabel}>Phone</Text>
          <Text style={styles.infoValue}>{userAccount.phone}</Text>
        </View>
      </View>

      {/* Settings Section */}
      <Text style={styles.sectionTitle}>Settings</Text>
      
      <TouchableOpacity style={styles.settingButton} onPress={handleEditProfile}>
        <Text style={styles.settingText}>Edit Profile</Text>
        <Text style={styles.arrow}>›</Text>
      </TouchableOpacity>

      <TouchableOpacity style={styles.settingButton} onPress={handleChangePassword}>
        <Text style={styles.settingText}>Change Password</Text>
        <Text style={styles.arrow}>›</Text>
      </TouchableOpacity>

      <TouchableOpacity style={styles.settingButton} onPress={handleNotificationSettings}>
        <Text style={styles.settingText}>Notifications</Text>
        <Text style={styles.arrow}>›</Text>
      </TouchableOpacity>

      {/* Danger Zone */}
      <Text style={styles.sectionTitle}>More</Text>

      <TouchableOpacity 
        style={[styles.settingButton, styles.dangerButton]} 
        onPress={handleLogout}
      >
        <Text style={[styles.settingText, styles.dangerText]}>Logout</Text>
        <Text style={[styles.arrow, styles.dangerText]}>›</Text>
      </TouchableOpacity>

      {/* App Version */}
      <View style={styles.versionContainer}>
        <Text style={styles.versionText}>ReTrade v1.0.0</Text>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#121212",
    paddingHorizontal: 16,
    paddingTop: 20,
  },
  profileCard: {
    backgroundColor: "#1E1E1E",
    borderRadius: 20,
    paddingVertical: 30,
    paddingHorizontal: 20,
    alignItems: 'center',
    marginBottom: 24,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.4,
    shadowRadius: 10,
    elevation: 8,
  },
  avatarContainer: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: '#4EFFA5',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 16,
  },
  avatar: {
    fontSize: 32,
    fontWeight: '700',
    color: '#121212',
  },
  userName: {
    fontSize: 24,
    fontWeight: '700',
    color: '#FFF',
    marginBottom: 4,
  },
  accountType: {
    fontSize: 14,
    color: '#4EFFA5',
    fontWeight: '600',
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: '#FFF',
    marginBottom: 12,
    marginTop: 12,
  },
  infoCard: {
    backgroundColor: '#242424',
    borderRadius: 12,
    marginBottom: 20,
    overflow: 'hidden',
  },
  infoRow: {
    paddingVertical: 12,
    paddingHorizontal: 16,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  borderTop: {
    borderTopWidth: 1,
    borderTopColor: '#333333',
  },
  infoLabel: {
    fontSize: 14,
    color: '#B0B0B0',
    fontWeight: '500',
  },
  infoValue: {
    fontSize: 14,
    color: '#FFF',
    fontWeight: '600',
  },
  settingButton: {
    backgroundColor: '#242424',
    borderRadius: 12,
    paddingVertical: 14,
    paddingHorizontal: 16,
    marginBottom: 10,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  settingText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#E5E5E5',
  },
  arrow: {
    fontSize: 20,
    color: '#888',
  },
  dangerButton: {
    backgroundColor: '#2a1a1a',
  },
  dangerText: {
    color: '#FF5C5C',
  },
  versionContainer: {
    alignItems: 'center',
    marginTop: 30,
    paddingVertical: 20,
  },
  versionText: {
    fontSize: 12,
    color: '#666',
    fontWeight: '500',
  },
});