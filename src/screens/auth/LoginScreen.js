import AsyncStorage from '@react-native-async-storage/async-storage';
import { useRouter } from 'expo-router';
import { jwtDecode } from "jwt-decode";
import React, { useState } from 'react';
import {
  Alert,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';

export default function LoginScreen() {
  const router = useRouter();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [userType, setUserType] = useState('investor'); // default

  const BACK_END_URL = 'http://192.168.18.14:8000';

  const handleLogin = async () => {
    if (!email || !password) {
      Alert.alert('Error', 'Please fill all fields');
      return;
    }

    // Prepare form-urlencoded body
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
        // Save token if needed: data.access_token
        await AsyncStorage.setItem('access_token', data.access_token);
        await AsyncStorage.setItem('token_type', data.token_type);
        console.log('Login Response: ', data);

        const decoded = jwtDecode(data.access_token);
        const role = decoded.role;

        // Navigate based on user type
        if (userType === 'admin' && role === 'ADMIN') {
          router.replace('/(admin)/UsersApprovals');
        }
        else if (userType === 'agent' && role === 'AGENT') {
          router.replace('/(agent)/ListProperties');
        }
        else if (userType === 'investor' && role === 'INVESTOR') {
    
        }
        else {
          Alert.alert('Error', 'Invalid Credentials!');
        }       
      } else {
        // Handle backend errors
        if (data.detail) {
          Alert.alert('Error', data.detail);
        } else {
          Alert.alert('Error', 'Login failed');
        }
      }
    } catch (error) {
      console.error(error);
      Alert.alert('Error', 'Something went wrong');
    }
  };

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Welcome Back!</Text>

      <TextInput
        style={styles.input}
        placeholder="Email"
        value={email}
        onChangeText={setEmail}
        keyboardType="email-address"
        autoCapitalize="none"
      />

      <TextInput
        style={styles.input}
        placeholder="Password"
        value={password}
        onChangeText={setPassword}
        secureTextEntry
      />

      <Text style={styles.label}>Login as:</Text>
      <View style={styles.radioGroup}>
        {['admin', 'investor', 'agent'].map((type) => (
          <TouchableOpacity
            key={type}
            style={styles.radioButton}
            onPress={() => setUserType(type)}
          >
            <View
              style={[styles.radio, userType === type && styles.radioSelected]}
            />
            <Text style={styles.radioText}>
              {type.charAt(0).toUpperCase() + type.slice(1)}
            </Text>
          </TouchableOpacity>
        ))}
      </View>

      <TouchableOpacity style={styles.button} onPress={handleLogin}>
        <Text style={styles.buttonText}>Login</Text>
      </TouchableOpacity>

      <TouchableOpacity onPress={() => router.push('/signup')}>
        <Text style={styles.linkText}>Don't have an account? Sign Up</Text>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'center',
    padding: 20,
    backgroundColor: '#f5f5f5',
  },
  title: {
    fontSize: 28,
    fontWeight: 'bold',
    marginBottom: 30,
    textAlign: 'center',
    color: '#333',
  },
  input: {
    backgroundColor: '#fff',
    padding: 15,
    borderRadius: 8,
    marginBottom: 15,
    fontSize: 16,
    borderWidth: 1,
    borderColor: '#ddd',
  },
  label: {
    fontSize: 16,
    fontWeight: '600',
    marginTop: 10,
    marginBottom: 10,
    color: '#333',
  },
  radioGroup: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    marginBottom: 20,
  },
  radioButton: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  radio: {
    width: 20,
    height: 20,
    borderRadius: 10,
    borderWidth: 2,
    borderColor: '#0066cc',
    marginRight: 8,
  },
  radioSelected: {
    backgroundColor: '#0066cc',
  },
  radioText: {
    fontSize: 14,
    color: '#333',
  },
  button: {
    backgroundColor: '#0066cc',
    padding: 15,
    borderRadius: 8,
    alignItems: 'center',
    marginTop: 10,
  },
  buttonText: {
    color: '#fff',
    fontSize: 18,
    fontWeight: 'bold',
  },
  linkText: {
    color: '#0066cc',
    textAlign: 'center',
    marginTop: 20,
    fontSize: 16,
  },
});
