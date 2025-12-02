import { Ionicons } from '@expo/vector-icons';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { LinearGradient } from 'expo-linear-gradient';
import { useRouter } from 'expo-router';
import { jwtDecode } from "jwt-decode";
import React, { useState } from 'react';
import {
  Alert,
  Dimensions,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View
} from 'react-native';

const { width } = Dimensions.get('window');

export default function LoginScreen() {
  const router = useRouter();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [userType, setUserType] = useState('investor');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);

  const BACK_END_URL = 'http://192.168.18.14:8000';

  const handleLogin = async () => {
    if (!email || !password) {
      Alert.alert('Error', 'Please fill all fields');
      return;
    }

    setLoading(true);
    const formBody = new URLSearchParams({
      username: email,
      password: password,
    }).toString();

    try {
      const response = await fetch(`${BACK_END_URL}/auth/login`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/x-www-form-urlencoded',
        },
        body: formBody,
      });

      const data = await response.json();

      if (response.ok) {
        await AsyncStorage.setItem('access_token', data.access_token);
        await AsyncStorage.setItem('token_type', data.token_type);
        console.log('Login Response: ', data);

        let user = await fetch(`${BACK_END_URL}/users/me`, {
          method: 'GET',
          headers: {
            'Accept': 'application/json',
            Authorization: `Bearer ${data.access_token}`
          }
        });
        
        user = await user.json();

        if ((user.role === 'INVESTOR' && user.status !== 'ACTIVE') || (user.role === 'AGENT' && user.status !== 'ACTIVE')) {
          Alert.alert('Error', 'User not Active. Contact Admininstrator!');
          return;
        }

        const decoded = jwtDecode(data.access_token);
        const role = decoded.role;

        if (userType === 'admin' && role === 'ADMIN') {
          router.replace('/(admin)/UsersApprovals');
        }
        else if (userType === 'agent' && role === 'AGENT') {
          router.replace('/(agent)/ListProperties');
        }
        else if (userType === 'investor' && role === 'INVESTOR') {
          router.replace('/(investor)/HomeScreen');
        }
        else {
          Alert.alert('Error', 'Invalid Credentials!');
        }       
      } else {
        if (data.detail) {
          Alert.alert('Error', data.detail);
        } else {
          Alert.alert('Error', 'Login failed');
        }
      }
    } catch (error) {
      console.error(error);
      Alert.alert('Error', 'Something went wrong');
    } finally {
      setLoading(false);
    }
  };

  return (
    <LinearGradient
      colors={['#667eea', '#764ba2']}
      style={styles.container}
      start={{ x: 0, y: 0 }}
      end={{ x: 1, y: 1 }}
    >
      {/* Decorative circles */}
      <View style={styles.circle1} />
      <View style={styles.circle2} />

      <View style={styles.content}>
        {/* Logo/Icon Section */}
        <View style={styles.logoContainer}>
          <View style={styles.iconCircle}>
            <Ionicons name="home" size={50} color="#667eea" />
          </View>
          <Text style={styles.brandTitle}>EstateHub</Text>
          <Text style={styles.brandSubtitle}>Welcome Back!</Text>
        </View>

        {/* Form Card */}
        <View style={styles.formCard}>
          {/* Email Input */}
          <View style={styles.inputContainer}>
            <Ionicons name="mail-outline" size={20} color="#667eea" style={styles.inputIcon} />
            <TextInput
              style={styles.input}
              placeholder="Email Address"
              placeholderTextColor="#999"
              value={email}
              onChangeText={setEmail}
              keyboardType="email-address"
              autoCapitalize="none"
            />
          </View>

          {/* Password Input */}
          <View style={styles.inputContainer}>
            <Ionicons name="lock-closed-outline" size={20} color="#667eea" style={styles.inputIcon} />
            <TextInput
              style={styles.input}
              placeholder="Password"
              placeholderTextColor="#999"
              value={password}
              onChangeText={setPassword}
              secureTextEntry={!showPassword}
            />
            <TouchableOpacity onPress={() => setShowPassword(!showPassword)}>
              <Ionicons 
                name={showPassword ? "eye-off-outline" : "eye-outline"} 
                size={20} 
                color="#999" 
              />
            </TouchableOpacity>
          </View>

          {/* User Type Selection */}
          <Text style={styles.label}>Login as:</Text>
          <View style={styles.userTypeContainer}>
            {[
              { type: 'investor', icon: 'trending-up', label: 'Investor' },
              { type: 'agent', icon: 'briefcase', label: 'Agent' },
              { type: 'admin', icon: 'shield-checkmark', label: 'Admin' },
            ].map((item) => (
              <TouchableOpacity
                key={item.type}
                style={[
                  styles.userTypeCard,
                  userType === item.type && styles.userTypeCardSelected,
                ]}
                onPress={() => setUserType(item.type)}
              >
                <Ionicons 
                  name={item.icon} 
                  size={24} 
                  color={userType === item.type ? '#fff' : '#667eea'} 
                />
                <Text
                  style={[
                    styles.userTypeText,
                    userType === item.type && styles.userTypeTextSelected,
                  ]}
                >
                  {item.label}
                </Text>
              </TouchableOpacity>
            ))}
          </View>

          {/* Login Button */}
          <TouchableOpacity 
            style={[styles.loginButton, loading && styles.loginButtonDisabled]} 
            onPress={handleLogin}
            disabled={loading}
          >
            <LinearGradient
              colors={['#667eea', '#764ba2']}
              style={styles.gradientButton}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 0 }}
            >
              {loading ? (
                <Text style={styles.buttonText}>Logging in...</Text>
              ) : (
                <>
                  <Text style={styles.buttonText}>Login</Text>
                  <Ionicons name="arrow-forward" size={20} color="#fff" />
                </>
              )}
            </LinearGradient>
          </TouchableOpacity>
        </View>

        {/* Sign Up Link */}
        <TouchableOpacity 
          style={styles.signupContainer}
          onPress={() => router.push('/signup')}
        >
          <Text style={styles.signupText}>
            Don't have an account? <Text style={styles.signupLink}>Sign Up</Text>
          </Text>
        </TouchableOpacity>
      </View>
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  circle1: {
    position: 'absolute',
    width: 300,
    height: 300,
    borderRadius: 150,
    backgroundColor: 'rgba(255, 255, 255, 0.1)',
    top: -100,
    right: -100,
  },
  circle2: {
    position: 'absolute',
    width: 200,
    height: 200,
    borderRadius: 100,
    backgroundColor: 'rgba(255, 255, 255, 0.08)',
    bottom: 50,
    left: -50,
  },
  content: {
    flex: 1,
    justifyContent: 'center',
    paddingHorizontal: 20,
  },
  logoContainer: {
    alignItems: 'center',
    marginBottom: 40,
  },
  iconCircle: {
    width: 100,
    height: 100,
    borderRadius: 50,
    backgroundColor: '#fff',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 15,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.3,
    shadowRadius: 20,
    elevation: 10,
  },
  brandTitle: {
    fontSize: 32,
    fontWeight: 'bold',
    color: '#fff',
    marginBottom: 5,
  },
  brandSubtitle: {
    fontSize: 16,
    color: 'rgba(255, 255, 255, 0.9)',
    fontWeight: '300',
  },
  formCard: {
    backgroundColor: '#fff',
    borderRadius: 25,
    padding: 25,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.3,
    shadowRadius: 20,
    elevation: 10,
  },
  inputContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#f8f9fa',
    borderRadius: 15,
    paddingHorizontal: 15,
    marginBottom: 15,
    borderWidth: 1,
    borderColor: '#e9ecef',
  },
  inputIcon: {
    marginRight: 10,
  },
  input: {
    flex: 1,
    paddingVertical: 15,
    fontSize: 16,
    color: '#333',
  },
  label: {
    fontSize: 14,
    fontWeight: '600',
    color: '#333',
    marginTop: 10,
    marginBottom: 12,
  },
  userTypeContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 25,
  },
  userTypeCard: {
    flex: 1,
    alignItems: 'center',
    padding: 15,
    borderRadius: 12,
    backgroundColor: '#f8f9fa',
    marginHorizontal: 4,
    borderWidth: 2,
    borderColor: 'transparent',
  },
  userTypeCardSelected: {
    backgroundColor: '#667eea',
    borderColor: '#667eea',
  },
  userTypeText: {
    marginTop: 5,
    fontSize: 12,
    color: '#667eea',
    fontWeight: '600',
  },
  userTypeTextSelected: {
    color: '#fff',
  },
  loginButton: {
    borderRadius: 15,
    overflow: 'hidden',
    marginTop: 10,
  },
  loginButtonDisabled: {
    opacity: 0.6,
  },
  gradientButton: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    paddingVertical: 16,
  },
  buttonText: {
    color: '#fff',
    fontSize: 18,
    fontWeight: 'bold',
    marginRight: 8,
  },
  forgotPassword: {
    alignItems: 'center',
    marginTop: 15,
  },
  forgotPasswordText: {
    color: '#667eea',
    fontSize: 14,
    fontWeight: '600',
  },
  signupContainer: {
    alignItems: 'center',
    marginTop: 30,
  },
  signupText: {
    color: '#fff',
    fontSize: 16,
  },
  signupLink: {
    fontWeight: 'bold',
    textDecorationLine: 'underline',
  },
});