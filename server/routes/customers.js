const express = require('express');
const router = express.Router();
const {
  getAllCustomers,
  addCustomer,
  getCustomerById,
  updateCustomer,
  deleteCustomer
} = require('../controllers/customerController');

router.get('/', getAllCustomers);
router.post('/', addCustomer);
router.get('/:id', getCustomerById);
router.put('/:id', updateCustomer);
router.delete('/:id', deleteCustomer);

module.exports = router;
