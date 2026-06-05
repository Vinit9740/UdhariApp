import axios from 'axios';

// Your machine's local IP — phone must be on the same WiFi network
const API_URL = 'http://192.168.31.152:5000/api';

const api = axios.create({
  baseURL: API_URL,
  timeout: 10000,
});

// ============ CUSTOMERS ============

export const getCustomers = (search = '') => {
  const params = search ? { search } : {};
  return api.get('/customers', { params });
};

export const addCustomer = (data) => {
  return api.post('/customers', data);
};

export const getCustomerById = (id) => {
  return api.get(`/customers/${id}`);
};

export const updateCustomer = (id, data) => {
  return api.put(`/customers/${id}`, data);
};

export const deleteCustomer = (id) => {
  return api.delete(`/customers/${id}`);
};

// ============ TRANSACTIONS ============

export const addPurchase = (data) => {
  return api.post('/transactions/purchase', data);
};

export const addPayment = (data) => {
  return api.post('/transactions/payment', data);
};

// ============ DASHBOARD ============

export const getDashboard = () => {
  return api.get('/dashboard');
};

export default api;
