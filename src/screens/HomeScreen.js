import React, { useState, useCallback } from 'react';
import {
  View, Text, FlatList, TouchableOpacity, TextInput,
  StyleSheet, ActivityIndicator, RefreshControl,
} from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import { getCustomers, getDashboard } from '../services/api';
import { useLanguage } from '../services/LanguageContext';

const LANGUAGES = [
  { code: 'en', label: 'EN' },
  { code: 'hi', label: 'हि' },
  { code: 'kn', label: 'ಕ' },
];

export default function HomeScreen({ navigation }) {
  const { lang, setLang, t } = useLanguage();
  const [customers, setCustomers] = useState([]);
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [dashboard, setDashboard] = useState({ totalPending: 0, totalCustomers: 0, todayPurchases: 0 });

  const fetchData = async (searchText = '') => {
    try {
      const [custRes, dashRes] = await Promise.all([getCustomers(searchText), getDashboard()]);
      setCustomers(custRes.data);
      setDashboard(dashRes.data);
    } catch (error) {
      console.error('Error fetching data:', error);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useFocusEffect(useCallback(() => { setLoading(true); fetchData(search); }, []));

  const handleSearch = (text) => { setSearch(text); fetchData(text); };
  const onRefresh = () => { setRefreshing(true); fetchData(search); };

  const renderCustomer = ({ item }) => (
    <TouchableOpacity style={styles.customerCard}
      onPress={() => navigation.navigate('CustomerDetail', { customerId: item.id })}>
      <View style={styles.customerInfo}>
        <Text style={styles.customerName}>{item.name}</Text>
        <Text style={styles.customerPhone}>📞 {item.phone}</Text>
        {item.village ? <Text style={styles.customerVillage}>📍 {item.village}</Text> : null}
      </View>
      <View style={styles.balanceContainer}>
        <Text style={styles.balanceLabel}>{t.pending}</Text>
        <Text style={[styles.balanceAmount, { color: item.balance > 0 ? '#DC2626' : '#16A34A' }]}>
          ₹{item.balance.toFixed(0)}
        </Text>
      </View>
    </TouchableOpacity>
  );

  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color="#2563EB" />
        <Text style={styles.loadingText}>{t.loading}</Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      {/* Language Switcher */}
      <View style={styles.langRow}>
        {LANGUAGES.map((l) => (
          <TouchableOpacity key={l.code}
            style={[styles.langBtn, lang === l.code && styles.langBtnActive]}
            onPress={() => setLang(l.code)}>
            <Text style={[styles.langBtnText, lang === l.code && styles.langBtnTextActive]}>
              {l.label}
            </Text>
          </TouchableOpacity>
        ))}
      </View>

      {/* Dashboard Summary */}
      <View style={styles.dashboardContainer}>
        <View style={[styles.dashCard, { backgroundColor: '#FEE2E2' }]}>
          <Text style={styles.dashLabel}>{t.totalPending}</Text>
          <Text style={[styles.dashValue, { color: '#DC2626' }]}>₹{dashboard.totalPending.toFixed(0)}</Text>
        </View>
        <View style={[styles.dashCard, { backgroundColor: '#DBEAFE' }]}>
          <Text style={styles.dashLabel}>{t.customers}</Text>
          <Text style={[styles.dashValue, { color: '#2563EB' }]}>{dashboard.totalCustomers}</Text>
        </View>
        <View style={[styles.dashCard, { backgroundColor: '#FEF3C7' }]}>
          <Text style={styles.dashLabel}>{t.todaySales}</Text>
          <Text style={[styles.dashValue, { color: '#D97706' }]}>₹{dashboard.todayPurchases.toFixed(0)}</Text>
        </View>
      </View>

      {/* Search Bar */}
      <View style={styles.searchContainer}>
        <TextInput style={styles.searchInput}
          placeholder={`🔍 ${t.searchPlaceholder}`}
          placeholderTextColor="#9CA3AF"
          value={search} onChangeText={handleSearch} />
      </View>

      {/* Customer List */}
      {customers.length === 0 ? (
        <View style={styles.emptyContainer}>
          <Text style={styles.emptyText}>{t.noCustomers}</Text>
          <Text style={styles.emptySubtext}>{t.noCustomersSubtext}</Text>
        </View>
      ) : (
        <FlatList data={customers} keyExtractor={(item) => item.id.toString()}
          renderItem={renderCustomer} contentContainerStyle={styles.listContainer}
          refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />} />
      )}

      {/* Add Customer Button */}
      <TouchableOpacity style={styles.addButton} onPress={() => navigation.navigate('AddCustomer')}>
        <Text style={styles.addButtonText}>{t.addCustomer}</Text>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F3F4F6' },
  loadingContainer: { flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: '#F3F4F6' },
  loadingText: { marginTop: 10, fontSize: 16, color: '#6B7280' },
  // Language Switcher
  langRow: { flexDirection: 'row', justifyContent: 'flex-end', paddingHorizontal: 12, paddingTop: 8, gap: 6 },
  langBtn: { paddingHorizontal: 12, paddingVertical: 6, borderRadius: 20, borderWidth: 1, borderColor: '#D1D5DB', backgroundColor: '#FFF' },
  langBtnActive: { backgroundColor: '#2563EB', borderColor: '#2563EB' },
  langBtnText: { fontSize: 14, fontWeight: '600', color: '#6B7280' },
  langBtnTextActive: { color: '#FFF' },
  // Dashboard
  dashboardContainer: { flexDirection: 'row', padding: 12, gap: 8 },
  dashCard: { flex: 1, padding: 12, borderRadius: 10, alignItems: 'center' },
  dashLabel: { fontSize: 11, color: '#374151', fontWeight: '600', textAlign: 'center' },
  dashValue: { fontSize: 20, fontWeight: 'bold', marginTop: 4 },
  // Search
  searchContainer: { paddingHorizontal: 12, marginBottom: 8 },
  searchInput: { backgroundColor: '#FFF', borderRadius: 10, padding: 14, fontSize: 16, borderWidth: 1, borderColor: '#E5E7EB' },
  // List
  listContainer: { paddingHorizontal: 12, paddingBottom: 80 },
  customerCard: { backgroundColor: '#FFF', borderRadius: 10, padding: 16, marginBottom: 8, flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', borderWidth: 1, borderColor: '#E5E7EB' },
  customerInfo: { flex: 1 },
  customerName: { fontSize: 18, fontWeight: 'bold', color: '#111827' },
  customerPhone: { fontSize: 14, color: '#6B7280', marginTop: 2 },
  customerVillage: { fontSize: 14, color: '#6B7280', marginTop: 2 },
  balanceContainer: { alignItems: 'flex-end' },
  balanceLabel: { fontSize: 12, color: '#6B7280' },
  balanceAmount: { fontSize: 22, fontWeight: 'bold' },
  // Empty
  emptyContainer: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  emptyText: { fontSize: 20, color: '#6B7280', fontWeight: '600' },
  emptySubtext: { fontSize: 16, color: '#9CA3AF', marginTop: 8, textAlign: 'center', paddingHorizontal: 20 },
  // Add Button
  addButton: { position: 'absolute', bottom: 20, left: 20, right: 20, backgroundColor: '#2563EB', borderRadius: 12, padding: 16, alignItems: 'center' },
  addButtonText: { color: '#FFF', fontSize: 18, fontWeight: 'bold' },
});
