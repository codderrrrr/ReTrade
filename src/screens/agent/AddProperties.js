import AsyncStorage from '@react-native-async-storage/async-storage';
import React, { useState } from 'react';
import {
    ActivityIndicator,
    Alert,
    KeyboardAvoidingView,
    Platform,
    Pressable,
    ScrollView,
    StyleSheet,
    Text,
    TextInput,
    View,
} from 'react-native';

import BACK_END_URL from '../../APIEndpoint';

export default function AddProperties() {
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    address: '',
    property_type: 'HOUSE',
    bedrooms: '',
    bathrooms: '',
    total_valuation: '',
    total_shares: '',
    price_per_share: '',
    available_shares: '',
  });

  const propertyTypes = [
    { value: 'HOUSE', icon: '🏠', label: 'House' },
    { value: 'APARTMENT', icon: '🏢', label: 'Apartment' },
    { value: 'COMMERCIAL', icon: '🏛️', label: 'Commercial' },
    { value: 'LAND', icon: '🌱', label: 'Land' },
  ];

  const updateField = (field, value) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
  };

  const validateForm = () => {
    const required = [
      'title',
      'description',
      'address',
      'bedrooms',
      'bathrooms',
      'total_valuation',
      'total_shares',
      'price_per_share',
      'available_shares',
    ];

    for (let field of required) {
      if (!formData[field] || formData[field].toString().trim() === '') {
        Alert.alert('Validation Error', `Please fill in ${field.replace('_', ' ')}`);
        return false;
      }
    }

    // Validate numbers
    const numFields = [
      'bedrooms',
      'bathrooms',
      'total_valuation',
      'total_shares',
      'price_per_share',
      'available_shares',
    ];

    for (let field of numFields) {
      const value = parseFloat(formData[field]);
      if (isNaN(value) || value < 0) {
        Alert.alert('Validation Error', `${field.replace('_', ' ')} must be a valid number`);
        return false;
      }
    }

    return true;
  };

  const handleSubmit = async () => {
    if (!validateForm()) return;

    setLoading(true);
    try {
      const token = await AsyncStorage.getItem('access_token');
      console.log(token);
      if (!token) {
        Alert.alert('Error', 'Token not found. Please login again.');
        setLoading(false);
        return;
      }

      const payload = {
        title: formData.title,
        description: formData.description,
        address: formData.address,
        property_type: formData.property_type,
        bedrooms: parseInt(formData.bedrooms),
        bathrooms: parseInt(formData.bathrooms),
        total_valuation: parseFloat(formData.total_valuation),
        total_shares: parseInt(formData.total_shares),
        price_per_share: parseFloat(formData.price_per_share),
        available_shares: parseInt(formData.available_shares),
      };

      if (formData.available_shares > formData.total_shares) {
        Alert.alert('Error', 'Available Shares should be less than total Shares!');
        return;
      }

      const response = await fetch(`${BACK_END_URL}/agent/properties`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(payload),
      });

      const data = await response.json();

      if (!response.ok) {
        Alert.alert('Error', data.detail || 'Failed to list property');
        console.log('Error:', data);
        return;
      }

      Alert.alert('Success', 'Property listed successfully! Awaiting admin approval.', [
        {
          text: 'OK',
          onPress: () => {
            // Reset form
            setFormData({
              title: '',
              description: '',
              address: '',
              property_type: 'HOUSE',
              bedrooms: '',
              bathrooms: '',
              total_valuation: '',
              total_shares: '',
              price_per_share: '',
              available_shares: '',
            });
          },
        },
      ]);
    } catch (error) {
      Alert.alert('Error', 'Something went wrong. Please try again.');
      console.error('Submit error:', error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <KeyboardAvoidingView
      style={styles.container}
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
    >
      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}
      >
        {/* Header */}
        <View style={styles.header}>
          <Text style={styles.headerIcon}>🏡</Text>
          <Text style={styles.headerTitle}>List New Property</Text>
          <Text style={styles.headerSubtitle}>
            Fill in the details to list your property
          </Text>
        </View>

        {/* Form */}
        <View style={styles.form}>
          {/* Property Title */}
          <View style={styles.inputGroup}>
            <Text style={styles.label}>Property Title *</Text>
            <TextInput
              style={styles.input}
              placeholder="e.g., Luxury Beach Villa"
              placeholderTextColor="#94A3B8"
              value={formData.title}
              onChangeText={(text) => updateField('title', text)}
            />
          </View>

          {/* Description */}
          <View style={styles.inputGroup}>
            <Text style={styles.label}>Description *</Text>
            <TextInput
              style={[styles.input, styles.textArea]}
              placeholder="Describe your property..."
              placeholderTextColor="#94A3B8"
              value={formData.description}
              onChangeText={(text) => updateField('description', text)}
              multiline
              numberOfLines={4}
              textAlignVertical="top"
            />
          </View>

          {/* Address */}
          <View style={styles.inputGroup}>
            <Text style={styles.label}>Address *</Text>
            <TextInput
              style={styles.input}
              placeholder="Full property address"
              placeholderTextColor="#94A3B8"
              value={formData.address}
              onChangeText={(text) => updateField('address', text)}
            />
          </View>

          {/* Property Type */}
          <View style={styles.inputGroup}>
            <Text style={styles.label}>Property Type *</Text>
            <View style={styles.typeGrid}>
              {propertyTypes.map((type) => (
                <Pressable
                  key={type.value}
                  style={[
                    styles.typeButton,
                    formData.property_type === type.value && styles.typeButtonActive,
                  ]}
                  onPress={() => updateField('property_type', type.value)}
                >
                  <Text style={styles.typeIcon}>{type.icon}</Text>
                  <Text
                    style={[
                      styles.typeLabel,
                      formData.property_type === type.value && styles.typeLabelActive,
                    ]}
                  >
                    {type.label}
                  </Text>
                </Pressable>
              ))}
            </View>
          </View>

          {/* Bedrooms & Bathrooms */}
          <View style={styles.row}>
            <View style={[styles.inputGroup, styles.halfWidth]}>
              <Text style={styles.label}>🛏️ Bedrooms *</Text>
              <TextInput
                style={styles.input}
                placeholder="0"
                placeholderTextColor="#94A3B8"
                value={formData.bedrooms}
                onChangeText={(text) => updateField('bedrooms', text)}
                keyboardType="numeric"
              />
            </View>

            <View style={[styles.inputGroup, styles.halfWidth]}>
              <Text style={styles.label}>🚿 Bathrooms *</Text>
              <TextInput
                style={styles.input}
                placeholder="0"
                placeholderTextColor="#94A3B8"
                value={formData.bathrooms}
                onChangeText={(text) => updateField('bathrooms', text)}
                keyboardType="numeric"
              />
            </View>
          </View>

          {/* Financial Section Header */}
          <View style={styles.sectionHeader}>
            <View style={styles.sectionDivider} />
            <Text style={styles.sectionTitle}>💰 Financial Details</Text>
            <View style={styles.sectionDivider} />
          </View>

          {/* Total Valuation */}
          <View style={styles.inputGroup}>
            <Text style={styles.label}>Total Valuation *</Text>
            <View style={styles.inputWithPrefix}>
              <Text style={styles.inputPrefix}>Rs.</Text>
              <TextInput
                style={[styles.input, styles.inputWithPrefixField]}
                placeholder="0.00"
                placeholderTextColor="#94A3B8"
                value={formData.total_valuation}
                onChangeText={(text) => updateField('total_valuation', text)}
                keyboardType="decimal-pad"
              />
            </View>
          </View>

          {/* Shares Section */}
          <View style={styles.row}>
            <View style={[styles.inputGroup, styles.halfWidth]}>
              <Text style={styles.label}>Total Shares *</Text>
              <TextInput
                style={styles.input}
                placeholder="0"
                placeholderTextColor="#94A3B8"
                value={formData.total_shares}
                onChangeText={(text) => updateField('total_shares', text)}
                keyboardType="numeric"
              />
            </View>

            <View style={[styles.inputGroup, styles.halfWidth]}>
              <Text style={styles.label}>Available Shares *</Text>
              <TextInput
                style={styles.input}
                placeholder="0"
                placeholderTextColor="#94A3B8"
                value={formData.available_shares}
                onChangeText={(text) => updateField('available_shares', text)}
                keyboardType="numeric"
              />
            </View>
          </View>

          {/* Price per Share */}
          <View style={styles.inputGroup}>
            <Text style={styles.label}>Price per Share *</Text>
            <View style={styles.inputWithPrefix}>
              <Text style={styles.inputPrefix}>Rs.</Text>
              <TextInput
                style={[styles.input, styles.inputWithPrefixField]}
                placeholder="0.00"
                placeholderTextColor="#94A3B8"
                value={formData.price_per_share}
                onChangeText={(text) => updateField('price_per_share', text)}
                keyboardType="decimal-pad"
              />
            </View>
          </View>

          {/* Submit Button */}
          <Pressable
            style={({ pressed }) => [
              styles.submitButton,
              pressed && styles.submitButtonPressed,
              loading && styles.submitButtonDisabled,
            ]}
            onPress={handleSubmit}
            disabled={loading}
          >
            {loading ? (
              <ActivityIndicator color="#FFFFFF" />
            ) : (
              <>
                <Text style={styles.submitButtonIcon}>✓</Text>
                <Text style={styles.submitButtonText}>List Property</Text>
              </>
            )}
          </Pressable>

          <Text style={styles.helperText}>
            * All fields are required. Your property will be reviewed by admin.
          </Text>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F8FAFC',
  },

  scrollContent: {
    paddingBottom: 40,
  },

  header: {
    backgroundColor: '#8B5CF6',
    paddingTop: 10,
    paddingBottom: 40,
    paddingHorizontal: 24,
    borderBottomLeftRadius: 32,
    borderBottomRightRadius: 32,
    alignItems: 'center',
    shadowColor: '#8B5CF6',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.3,
    shadowRadius: 16,
    elevation: 10,
  },

  headerIcon: {
    fontSize: 46
  },

  headerTitle: {
    fontSize: 32,
    fontWeight: 'bold',
    color: '#FFFFFF',
  },

  headerSubtitle: {
    fontSize: 16,
    color: '#E9D5FF',
    textAlign: 'center',
  },

  form: {
    padding: 20
  },

  inputGroup: {
    marginBottom: 20,
  },

  label: {
    fontSize: 15,
    fontWeight: '600',
    color: '#334155',
    marginBottom: 10,
  },

  input: {
    backgroundColor: '#FFFFFF',
    borderRadius: 14,
    padding: 16,
    fontSize: 16,
    color: '#1E293B',
    borderWidth: 2,
    borderColor: '#E2E8F0',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 2,
    elevation: 1,
  },

  textArea: {
    minHeight: 120,
    paddingTop: 16,
  },

  inputWithPrefix: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    borderRadius: 14,
    borderWidth: 2,
    borderColor: '#E2E8F0',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 2,
    elevation: 1,
  },

  inputPrefix: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#64748B',
    paddingLeft: 16,
  },

  inputWithPrefixField: {
    flex: 1,
    borderWidth: 0,
    shadowOpacity: 0,
    elevation: 0,
  },

  typeGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 12,
  },

  typeButton: {
    flex: 1,
    minWidth: '47%',
    backgroundColor: '#FFFFFF',
    borderRadius: 14,
    padding: 16,
    alignItems: 'center',
    borderWidth: 2,
    borderColor: '#E2E8F0',
  },

  typeButtonActive: {
    backgroundColor: '#F3E8FF',
    borderColor: '#8B5CF6',
  },

  typeIcon: {
    fontSize: 32,
    marginBottom: 8,
  },

  typeLabel: {
    fontSize: 14,
    fontWeight: '600',
    color: '#64748B',
  },

  typeLabelActive: {
    color: '#8B5CF6',
  },

  row: {
    flexDirection: 'row',
    gap: 12,
  },

  halfWidth: {
    flex: 1,
  },

  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginVertical: 24,
  },

  sectionDivider: {
    flex: 1,
    height: 1,
    backgroundColor: '#E2E8F0',
  },

  sectionTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#475569',
    paddingHorizontal: 12,
  },

  submitButton: {
    backgroundColor: '#8B5CF6',
    borderRadius: 16,
    paddingVertical: 18,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 10,
    marginTop: 24,
    shadowColor: '#8B5CF6',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.4,
    shadowRadius: 12,
    elevation: 6,
  },

  submitButtonPressed: {
    opacity: 0.8,
    transform: [{ scale: 0.98 }],
  },

  submitButtonDisabled: {
    backgroundColor: '#CBD5E1',
    shadowOpacity: 0.1,
  },

  submitButtonIcon: {
    fontSize: 24,
    color: '#FFFFFF',
  },

  submitButtonText: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#FFFFFF',
  },

  helperText: {
    fontSize: 13,
    color: '#64748B',
    textAlign: 'center',
    marginTop: 16,
    lineHeight: 20,
  },
});