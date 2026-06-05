import React, { useState, useCallback } from 'react';
import {
  View, Text, FlatList, TouchableOpacity, StyleSheet,
  Alert, ActivityIndicator, Modal, TextInput, RefreshControl,
} from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import { getCustomerById, addPurchase, addPayment, deleteCustomer } from '../services/api';
import { useLanguage } from '../services/LanguageContext';

export default function CustomerDetailScreen({ route, navigation }) {
  const { customerId } = route.params;
  const { t } = useLanguage();
  const [customer, setCustomer] = useState(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [showPurchaseModal, setShowPurchaseModal] = useState(false);
  const [showPaymentModal, setShowPaymentModal] = useState(false);
  const [amount, setAmount] = useState('');
  const [note, setNote] = useState('');
  const [saving, setSaving] = useState(false);

  const fetchCustomer = async () => {
    try {
      const res = await getCustomerById(customerId);
      setCustomer(res.data);
    } catch (error) {
      Alert.alert(t.error, 'Failed to load customer');
    } finally { setLoading(false); setRefreshing(false); }
  };

  useFocusEffect(useCallback(() => { setLoading(true); fetchCustomer(); }, []));

  const handlePurchase = async () => {
    if (!amount || parseFloat(amount) <= 0) { Alert.alert(t.error, t.amountError); return; }
    setSaving(true);
    try {
      await addPurchase({ customerId, amount: parseFloat(amount), note: note.trim() || null });
      setShowPurchaseModal(false); setAmount(''); setNote('');
      fetchCustomer();
      Alert.alert(t.done, `₹${amount} ${t.creditAdded}`);
    } catch (e) { Alert.alert(t.error, t.failedSave); }
    finally { setSaving(false); }
  };

  const handlePayment = async () => {
    if (!amount || parseFloat(amount) <= 0) { Alert.alert(t.error, t.amountError); return; }
    setSaving(true);
    try {
      await addPayment({ customerId, amount: parseFloat(amount), note: note.trim() || null });
      setShowPaymentModal(false); setAmount(''); setNote('');
      fetchCustomer();
      Alert.alert(t.done, `₹${amount} ${t.paymentSaved}`);
    } catch (e) { Alert.alert(t.error, t.failedSave); }
    finally { setSaving(false); }
  };

  const handleDelete = () => {
    Alert.alert(t.deleteConfirmTitle, t.deleteConfirmMsg, [
      { text: t.cancel, style: 'cancel' },
      { text: t.delete, style: 'destructive', onPress: async () => {
        try { await deleteCustomer(customerId); navigation.goBack(); }
        catch (e) { Alert.alert(t.error, t.failedSave); }
      }},
    ]);
  };

  const formatDate = (dateStr) => {
    const d = new Date(dateStr);
    return `${d.getDate()}/${d.getMonth() + 1}/${d.getFullYear()}`;
  };

  const renderTransaction = ({ item }) => (
    <View style={styles.txnCard}>
      <View style={styles.txnLeft}>
        <Text style={[styles.txnType, { color: item.type === 'purchase' ? '#DC2626' : '#16A34A' }]}>
          {item.type === 'purchase' ? `🔴 ${t.creditGivenLabel}` : `🟢 ${t.paymentReceivedLabel}`}
        </Text>
        {item.note ? <Text style={styles.txnNote}>{item.note}</Text> : null}
        <Text style={styles.txnDate}>{formatDate(item.createdAt)}</Text>
      </View>
      <Text style={[styles.txnAmount, { color: item.type === 'purchase' ? '#DC2626' : '#16A34A' }]}>
        {item.type === 'purchase' ? '+' : '-'}₹{item.amount.toFixed(0)}
      </Text>
    </View>
  );

  const renderModal = (visible, setVisible, title, color, onSave) => (
    <Modal visible={visible} transparent animationType="slide">
      <View style={styles.modalOverlay}>
        <View style={styles.modalContent}>
          <Text style={[styles.modalTitle, { color }]}>{title}</Text>
          <Text style={styles.modalLabel}>{t.amount}</Text>
          <TextInput style={styles.modalInput} placeholder={t.amountPlaceholder}
            keyboardType="numeric" value={amount} onChangeText={setAmount} autoFocus />
          <Text style={styles.modalLabel}>{t.noteLabel}</Text>
          <TextInput style={styles.modalInput} placeholder={t.notePlaceholder}
            value={note} onChangeText={setNote} />
          <View style={styles.modalButtons}>
            <TouchableOpacity style={styles.cancelBtn}
              onPress={() => { setVisible(false); setAmount(''); setNote(''); }}>
              <Text style={styles.cancelBtnText}>{t.cancel}</Text>
            </TouchableOpacity>
            <TouchableOpacity style={[styles.confirmBtn, { backgroundColor: color }]}
              onPress={onSave} disabled={saving}>
              <Text style={styles.confirmBtnText}>{saving ? t.saving : t.save}</Text>
            </TouchableOpacity>
          </View>
        </View>
      </View>
    </Modal>
  );

  if (loading) return <View style={styles.center}><ActivityIndicator size="large" color="#2563EB" /></View>;
  if (!customer) return <View style={styles.center}><Text>Customer not found</Text></View>;

  return (
    <View style={styles.container}>
      {/* Customer Info */}
      <View style={styles.infoCard}>
        <Text style={styles.customerName}>{customer.name}</Text>
        <Text style={styles.customerPhone}>📞 {customer.phone}</Text>
        {customer.village ? <Text style={styles.customerVillage}>📍 {customer.village}</Text> : null}
        <View style={styles.balanceBox}>
          <Text style={styles.balanceLabel}>{t.pendingBalance}</Text>
          <Text style={[styles.balanceAmount, { color: customer.balance > 0 ? '#DC2626' : '#16A34A' }]}>
            ₹{customer.balance.toFixed(0)}
          </Text>
        </View>
      </View>

      {/* Action Buttons */}
      <View style={styles.actionRow}>
        <TouchableOpacity style={[styles.actionBtn, { backgroundColor: '#DC2626' }]}
          onPress={() => setShowPurchaseModal(true)}>
          <Text style={styles.actionBtnText}>{t.creditGiven}</Text>
          <Text style={styles.actionSubText}>{t.creditGivenSub}</Text>
        </TouchableOpacity>
        <TouchableOpacity style={[styles.actionBtn, { backgroundColor: '#16A34A' }]}
          onPress={() => setShowPaymentModal(true)}>
          <Text style={styles.actionBtnText}>{t.paymentReceived}</Text>
          <Text style={styles.actionSubText}>{t.paymentReceivedSub}</Text>
        </TouchableOpacity>
      </View>

      {/* Transaction History */}
      <Text style={styles.historyTitle}>{t.transactionHistory}</Text>
      {customer.transactions && customer.transactions.length > 0 ? (
        <FlatList data={customer.transactions} keyExtractor={(item) => item.id.toString()}
          renderItem={renderTransaction} contentContainerStyle={{ paddingBottom: 80 }}
          refreshControl={<RefreshControl refreshing={refreshing}
            onRefresh={() => { setRefreshing(true); fetchCustomer(); }} />} />
      ) : (
        <View style={styles.emptyTxn}><Text style={styles.emptyText}>{t.noTransactions}</Text></View>
      )}

      {/* Delete Button */}
      <TouchableOpacity style={styles.deleteBtn} onPress={handleDelete}>
        <Text style={styles.deleteBtnText}>{t.deleteCustomer}</Text>
      </TouchableOpacity>

      {/* Modals */}
      {renderModal(showPurchaseModal, setShowPurchaseModal, t.creditGiven, '#DC2626', handlePurchase)}
      {renderModal(showPaymentModal, setShowPaymentModal, t.paymentReceived, '#16A34A', handlePayment)}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F3F4F6' },
  center: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  infoCard: { backgroundColor: '#FFF', margin: 12, padding: 16, borderRadius: 12, borderWidth: 1, borderColor: '#E5E7EB' },
  customerName: { fontSize: 24, fontWeight: 'bold', color: '#111827' },
  customerPhone: { fontSize: 16, color: '#6B7280', marginTop: 4 },
  customerVillage: { fontSize: 16, color: '#6B7280', marginTop: 2 },
  balanceBox: { marginTop: 12, padding: 12, backgroundColor: '#F9FAFB', borderRadius: 8, alignItems: 'center' },
  balanceLabel: { fontSize: 14, color: '#6B7280' },
  balanceAmount: { fontSize: 32, fontWeight: 'bold', marginTop: 4 },
  actionRow: { flexDirection: 'row', paddingHorizontal: 12, gap: 8, marginBottom: 12 },
  actionBtn: { flex: 1, padding: 16, borderRadius: 12, alignItems: 'center' },
  actionBtnText: { color: '#FFF', fontSize: 15, fontWeight: 'bold', textAlign: 'center' },
  actionSubText: { color: '#FFF', fontSize: 12, marginTop: 4, opacity: 0.8, textAlign: 'center' },
  historyTitle: { fontSize: 18, fontWeight: 'bold', color: '#374151', paddingHorizontal: 12, marginBottom: 8 },
  txnCard: { backgroundColor: '#FFF', marginHorizontal: 12, marginBottom: 6, padding: 14, borderRadius: 8, flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', borderWidth: 1, borderColor: '#E5E7EB' },
  txnLeft: { flex: 1 },
  txnType: { fontSize: 15, fontWeight: '600' },
  txnNote: { fontSize: 13, color: '#6B7280', marginTop: 2 },
  txnDate: { fontSize: 12, color: '#9CA3AF', marginTop: 2 },
  txnAmount: { fontSize: 20, fontWeight: 'bold' },
  emptyTxn: { alignItems: 'center', padding: 30 },
  emptyText: { fontSize: 16, color: '#9CA3AF' },
  deleteBtn: { position: 'absolute', bottom: 20, left: 20, right: 20, backgroundColor: '#FEE2E2', padding: 14, borderRadius: 10, alignItems: 'center' },
  deleteBtnText: { color: '#DC2626', fontSize: 16, fontWeight: '600' },
  modalOverlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.5)', justifyContent: 'flex-end' },
  modalContent: { backgroundColor: '#FFF', padding: 24, borderTopLeftRadius: 20, borderTopRightRadius: 20 },
  modalTitle: { fontSize: 22, fontWeight: 'bold', marginBottom: 20 },
  modalLabel: { fontSize: 15, fontWeight: '600', color: '#374151', marginBottom: 6, marginTop: 10 },
  modalInput: { backgroundColor: '#F3F4F6', borderRadius: 10, padding: 16, fontSize: 18, borderWidth: 1, borderColor: '#D1D5DB' },
  modalButtons: { flexDirection: 'row', gap: 10, marginTop: 24 },
  cancelBtn: { flex: 1, padding: 16, borderRadius: 10, backgroundColor: '#F3F4F6', alignItems: 'center' },
  cancelBtnText: { fontSize: 16, fontWeight: '600', color: '#6B7280' },
  confirmBtn: { flex: 1, padding: 16, borderRadius: 10, alignItems: 'center' },
  confirmBtnText: { fontSize: 16, fontWeight: 'bold', color: '#FFF' },
});
