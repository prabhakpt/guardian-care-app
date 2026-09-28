import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  TextInput,
  ActivityIndicator,
  Alert,
  FlatList,
} from 'react-native';
import { NativeStackScreenProps } from '@react-navigation/native-stack';

type Props = NativeStackScreenProps<any, 'ServiceBooking'>;

interface ServiceType {
  id: string;
  name: string;
  description: string;
  price: number;
  icon: string;
}

const SERVICES: ServiceType[] = [
  {
    id: '1',
    name: 'Medical Care',
    description: 'Professional medical assistance',
    price: 500,
    icon: '⚕️',
  },
  {
    id: '2',
    name: 'Personal Care',
    description: 'Daily living assistance',
    price: 300,
    icon: '🧴',
  },
  {
    id: '3',
    name: 'Companion Care',
    description: 'Social and emotional support',
    price: 200,
    icon: '👥',
  },
  {
    id: '4',
    name: 'Household Help',
    description: 'Cleaning and maintenance',
    price: 250,
    icon: '🏠',
  },
];

export default function ServiceBookingScreen({ navigation }: Props) {
  const [selectedService, setSelectedService] = useState<ServiceType | null>(null);
  const [date, setDate] = useState('');
  const [time, setTime] = useState('');
  const [notes, setNotes] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  const handleBooking = async () => {
    if (!selectedService || !date || !time) {
      Alert.alert('Error', 'Please fill in all required fields');
      return;
    }

    try {
      setIsLoading(true);
      // TODO: Call API to book service
      Alert.alert('Success', 'Service booked successfully!');
      setSelectedService(null);
      setDate('');
      setTime('');
      setNotes('');
    } catch (error: any) {
      Alert.alert('Error', error.message || 'Failed to book service');
    } finally {
      setIsLoading(false);
    }
  };

  const renderServiceCard = ({ item }: { item: ServiceType }) => (
    <TouchableOpacity
      style={[
        styles.serviceCard,
        selectedService?.id === item.id && styles.serviceCardSelected,
      ]}
      onPress={() => setSelectedService(item)}
    >
      <Text style={styles.serviceIcon}>{item.icon}</Text>
      <Text style={styles.serviceName}>{item.name}</Text>
      <Text style={styles.serviceDescription}>{item.description}</Text>
      <Text style={styles.servicePrice}>₹{item.price}/hour</Text>
    </TouchableOpacity>
  );

  return (
    <ScrollView style={styles.container}>
      <View style={styles.content}>
        <Text style={styles.title}>Book a Service</Text>
        <Text style={styles.subtitle}>Select a service type</Text>

        {/* Service Selection */}
        <FlatList
          data={SERVICES}
          renderItem={renderServiceCard}
          keyExtractor={(item) => item.id}
          scrollEnabled={false}
          numColumns={2}
          columnWrapperStyle={styles.serviceGrid}
          style={styles.serviceList}
        />

        {/* Booking Details */}
        {selectedService && (
          <View style={styles.bookingForm}>
            <Text style={styles.formTitle}>Booking Details</Text>

            <Text style={styles.label}>Date (YYYY-MM-DD)</Text>
            <TextInput
              style={styles.input}
              placeholder="2024-01-15"
              value={date}
              onChangeText={setDate}
              editable={!isLoading}
              placeholderTextColor="#999"
            />

            <Text style={styles.label}>Time (HH:MM)</Text>
            <TextInput
              style={styles.input}
              placeholder="09:00"
              value={time}
              onChangeText={setTime}
              editable={!isLoading}
              placeholderTextColor="#999"
            />

            <Text style={styles.label}>Notes (Optional)</Text>
            <TextInput
              style={[styles.input, styles.textarea]}
              placeholder="Any special instructions?"
              value={notes}
              onChangeText={setNotes}
              editable={!isLoading}
              multiline
              numberOfLines={4}
              placeholderTextColor="#999"
            />

            {/* Price Summary */}
            <View style={styles.priceSummary}>
              <View style={styles.priceRow}>
                <Text style={styles.priceLabel}>Service Rate:</Text>
                <Text style={styles.priceValue}>₹{selectedService.price}/hour</Text>
              </View>
              <View style={styles.priceRow}>
                <Text style={styles.priceLabel}>Estimated Total:</Text>
                <Text style={styles.priceValueTotal}>₹{selectedService.price}</Text>
              </View>
            </View>

            <TouchableOpacity
              style={[styles.bookButton, isLoading && styles.buttonDisabled]}
              onPress={handleBooking}
              disabled={isLoading}
            >
              {isLoading ? (
                <ActivityIndicator color="#fff" />
              ) : (
                <Text style={styles.bookButtonText}>Confirm Booking</Text>
              )}
            </TouchableOpacity>
          </View>
        )}
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f5f5',
  },
  content: {
    padding: 20,
    paddingTop: 20,
  },
  title: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 8,
  },
  subtitle: {
    fontSize: 14,
    color: '#666',
    marginBottom: 20,
  },
  serviceList: {
    marginBottom: 20,
  },
  serviceGrid: {
    justifyContent: 'space-between',
    marginBottom: 10,
  },
  serviceCard: {
    width: '48%',
    backgroundColor: '#fff',
    padding: 15,
    borderRadius: 12,
    alignItems: 'center',
    borderWidth: 2,
    borderColor: '#ddd',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  serviceCardSelected: {
    borderColor: '#007AFF',
    backgroundColor: '#f0f8ff',
  },
  serviceIcon: {
    fontSize: 32,
    marginBottom: 8,
  },
  serviceName: {
    fontSize: 14,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 4,
  },
  serviceDescription: {
    fontSize: 12,
    color: '#666',
    textAlign: 'center',
    marginBottom: 8,
  },
  servicePrice: {
    fontSize: 12,
    fontWeight: 'bold',
    color: '#007AFF',
  },
  bookingForm: {
    backgroundColor: '#fff',
    padding: 20,
    borderRadius: 12,
    marginBottom: 20,
  },
  formTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 15,
  },
  label: {
    fontSize: 14,
    fontWeight: '600',
    color: '#333',
    marginBottom: 8,
    marginTop: 12,
  },
  input: {
    borderWidth: 1,
    borderColor: '#ddd',
    padding: 12,
    borderRadius: 8,
    fontSize: 14,
    color: '#333',
  },
  textarea: {
    minHeight: 80,
    textAlignVertical: 'top',
  },
  priceSummary: {
    backgroundColor: '#f9f9f9',
    padding: 15,
    borderRadius: 8,
    marginTop: 15,
    marginBottom: 15,
  },
  priceRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 8,
  },
  priceLabel: {
    fontSize: 14,
    color: '#666',
  },
  priceValue: {
    fontSize: 14,
    fontWeight: '600',
    color: '#333',
  },
  priceValueTotal: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#007AFF',
  },
  bookButton: {
    backgroundColor: '#007AFF',
    padding: 16,
    borderRadius: 8,
    alignItems: 'center',
  },
  buttonDisabled: {
    opacity: 0.6,
  },
  bookButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: 'bold',
  },
});
