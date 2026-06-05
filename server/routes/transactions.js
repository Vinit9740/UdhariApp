const express = require('express');
const router = express.Router();
const {
  addPurchase,
  addPayment,
  getCustomerTransactions
} = require('../controllers/transactionController');

router.post('/purchase', addPurchase);
router.post('/payment', addPayment);
router.get('/customer/:customerId', getCustomerTransactions);

module.exports = router;
