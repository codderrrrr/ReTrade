import { Picker } from "@react-native-picker/picker";
import React, { useState } from "react";
import {
    Alert,
    KeyboardAvoidingView,
    Platform,
    ScrollView,
    StyleSheet,
    Text,
    TextInput,
    TouchableOpacity,
    View,
} from "react-native";

export default function SignupScreen() {
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [transactionPin, setTransactionPin] = useState("");
  const [role, setRole] = useState("INVESTOR"); // default role

  const BACK_END_URL = 'http://192.168.18.14:8000';

  const handleSignup = async () => {
    if (!fullName || !email || !password || !transactionPin) {
      Alert.alert("Error", "Please fill all fields");
      return;
    }
  
    const payload = {
      full_name: fullName,
      email: email,
      password: password,
      transaction_pin: transactionPin,
      role: role,
    };
  
    try {
      const response = await fetch(`${BACK_END_URL}/auth/signup`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(payload),
      });
  
      const data = await response.json();
  
      if (response.ok) {
        Alert.alert("Success", "Account created successfully!");
        // TODO: Navigate to login or main screen
      } else {
        // Handle backend errors
        if (data.detail) {
          // If detail is an array (validation errors)
          if (Array.isArray(data.detail)) {
            const messages = data.detail.map(
              (err) => `${err.loc[1] || "Field"}: ${err.msg}`
            );
            Alert.alert("Validation Error", messages.join("\n"));
          } else if (typeof data.detail === "string") {
            // If detail is a string (general backend message)
            Alert.alert("Error", data.detail);
          } else {
            Alert.alert("Error", "Signup failed");
          }
        } else {
          Alert.alert("Error", data.message || "Signup failed");
        }
      }
    } catch (error) {
      console.error(error);
      Alert.alert("Error", "Something went wrong");
    }
  };
  

  return (
    <KeyboardAvoidingView
      style={{ flex: 1 }}
      behavior={Platform.OS === "ios" ? "padding" : undefined}
    >
      <ScrollView contentContainerStyle={styles.container}>
        <Text style={styles.title}>Create Account</Text>

        <TextInput
          style={styles.input}
          placeholder="Full Name"
          value={fullName}
          onChangeText={setFullName}
        />

        <TextInput
          style={styles.input}
          placeholder="Email"
          keyboardType="email-address"
          autoCapitalize="none"
          value={email}
          onChangeText={setEmail}
        />

        <TextInput
          style={styles.input}
          placeholder="Password"
          secureTextEntry
          value={password}
          onChangeText={setPassword}
        />

        <TextInput
          style={styles.input}
          placeholder="Transaction PIN"
          secureTextEntry
          keyboardType="number-pad"
          value={transactionPin}
          onChangeText={setTransactionPin}
        />

        <View style={styles.pickerContainer}>
          <Picker
            selectedValue={role}
            onValueChange={(itemValue) => setRole(itemValue)}
          >
            <Picker.Item label="Investor" value="INVESTOR" />
            <Picker.Item label="Admin" value="ADMIN" />
            <Picker.Item label="Agent" value="AGENT" />
          </Picker>
        </View>

        <TouchableOpacity style={styles.button} onPress={handleSignup}>
          <Text style={styles.buttonText}>Sign Up</Text>
        </TouchableOpacity>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: {
    flexGrow: 1,
    justifyContent: "center",
    alignItems: "center",
    padding: 20,
    backgroundColor: "#f5f6fa",
  },
  title: {
    fontSize: 28,
    fontWeight: "bold",
    marginBottom: 30,
    color: "#2f3640",
  },
  input: {
    width: "100%",
    padding: 15,
    borderWidth: 1,
    borderColor: "#dcdde1",
    borderRadius: 10,
    marginBottom: 15,
    backgroundColor: "#fff",
  },
  pickerContainer: {
    width: "100%",
    borderWidth: 1,
    borderColor: "#dcdde1",
    borderRadius: 10,
    marginBottom: 15,
    backgroundColor: "#fff",
  },
  button: {
    width: "100%",
    padding: 15,
    backgroundColor: "#0097e6",
    borderRadius: 10,
    alignItems: "center",
    marginTop: 10,
  },
  buttonText: {
    color: "#fff",
    fontSize: 18,
    fontWeight: "bold",
  },
});
