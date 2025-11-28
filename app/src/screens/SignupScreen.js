import React, { useState } from 'react';
import { Alert, Button, TextInput, View } from 'react-native';
import { signup } from '../api/auth';

export default function SignupScreen() {
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [transactionPin, setTransactionPin] = useState('');

  const handleSignup = async () => {
    try {
      const data = {
        full_name: fullName,
        email,
        password,
        transaction_pin: transactionPin,
        role: "INVESTOR"
      };
      const result = await signup(data);
      console.log(result);
      Alert.alert("Success", `User created with ID: ${result.id}`);
    } catch (error) {
      Alert.alert("Error", JSON.stringify(error));
    }
  };

  return (
    <View style={{ padding: 20 }}>
      <TextInput placeholder="Full Name" value={fullName} onChangeText={setFullName} />
      <TextInput placeholder="Email" value={email} onChangeText={setEmail} />
      <TextInput placeholder="Password" value={password} onChangeText={setPassword} secureTextEntry />
      <TextInput placeholder="Transaction Pin" value={transactionPin} onChangeText={setTransactionPin} secureTextEntry />
      <Button title="Sign Up" onPress={handleSignup} />
    </View>
  );
}
