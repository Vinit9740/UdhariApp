import React, { useState } from 'react';
import {
  View, Text, TextInput, TouchableOpacity, StyleSheet,
  Alert, KeyboardAvoidingView, Platform, ScrollView,
} from 'react-native';
import { addCustomer } from '../services/api';
import { useLanguage } from '../services/LanguageContext';

export default function AddCustomerScreen({ navigation }) {
  const { t } = useLanguage();
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [village, setVillage] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSave = async () => {
    if (!name.trim()) { Alert.alert(t.error, t.nameRequired); return; }
    if (!phone.trim()) { Alert.alert(t.error, t.phoneRequired); return; }
    setLoading(true);
    try {
      await addCustomer({ name: name.trim(), phone: phone.trim(), village: village.trim() || null });
      Alert.alert(t.done, t.customerAdded, [{ text: t.ok, onPress: () => navigation.goBack() }]);
    } catch (error) {
      Alert.alert(t.error, t.failedAdd);
    } finally { setLoading(false); }
  };

  return (
    <KeyboardAvoidingView style={styles.container} behavior={Platform.OS === 'ios' ? 'padding' : 'height'}>
      <ScrollView contentContainerStyle={styles.content}>
        <Text style={styles.heading}>{t.newCustomer}</Text>
        <Text style={styles.label}>{t.name} *</Text>
        <TextInput style={styles.input} placeholder={t.namePlaceholder} value={name} onChangeText={setName} autoFocus />
        <Text style={styles.label}>{t.phone} *</Text>
        <TextInput style={styles.input} placeholder={t.phonePlaceholder} value={phone} onChangeText={setPhone} keyboardType="phone-pad" />
        <Text style={styles.label}>{t.village}</Text>
        <TextInput style={styles.input} placeholder={t.villagePlaceholder} value={village} onChangeText={setVillage} />
        <TouchableOpacity style={[styles.saveBtn, loading && { backgroundColor: '#9CA3AF' }]} onPress={handleSave} disabled={loading}>
          <Text style={styles.saveBtnText}>{loading ? t.saving : t.saveCustomer}</Text>
        </TouchableOpacity>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F3F4F6' },
  content: { padding: 20 },
  heading: { fontSize: 24, fontWeight: 'bold', color: '#111827', marginBottom: 24 },
  label: { fontSize: 16, fontWeight: '600', color: '#374151', marginBottom: 6, marginTop: 12 },
  input: { backgroundColor: '#FFF', borderRadius: 10, padding: 16, fontSize: 18, borderWidth: 1, borderColor: '#D1D5DB' },
  saveBtn: { backgroundColor: '#16A34A', borderRadius: 12, padding: 18, alignItems: 'center', marginTop: 32 },
  saveBtnText: { color: '#FFF', fontSize: 20, fontWeight: 'bold' },
});
