const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

// Record a purchase (customer took items on credit)
const addPurchase = async (req, res) => {
  try {
    const { customerId, amount, note } = req.body;

    if (!customerId || !amount) {
      return res.status(400).json({ error: 'Customer ID and amount are required' });
    }

    if (amount <= 0) {
      return res.status(400).json({ error: 'Amount must be greater than 0' });
    }

    // Create transaction and update balance in a single transaction
    const result = await prisma.$transaction(async (tx) => {
      const transaction = await tx.transaction.create({
        data: {
          customerId: parseInt(customerId),
          type: 'purchase',
          amount: parseFloat(amount),
          note: note || null
        }
      });

      const customer = await tx.customer.update({
        where: { id: parseInt(customerId) },
        data: { balance: { increment: parseFloat(amount) } }
      });

      return { transaction, customer };
    });

    res.status(201).json(result);
  } catch (error) {
    console.error('Add purchase error:', error);
    res.status(500).json({ error: 'Server error' });
  }
};

// Record a payment (customer paid money)
const addPayment = async (req, res) => {
  try {
    const { customerId, amount, note } = req.body;

    if (!customerId || !amount) {
      return res.status(400).json({ error: 'Customer ID and amount are required' });
    }

    if (amount <= 0) {
      return res.status(400).json({ error: 'Amount must be greater than 0' });
    }

    // Create transaction and update balance in a single transaction
    const result = await prisma.$transaction(async (tx) => {
      const transaction = await tx.transaction.create({
        data: {
          customerId: parseInt(customerId),
          type: 'payment',
          amount: parseFloat(amount),
          note: note || null
        }
      });

      const customer = await tx.customer.update({
        where: { id: parseInt(customerId) },
        data: { balance: { decrement: parseFloat(amount) } }
      });

      return { transaction, customer };
    });

    res.status(201).json(result);
  } catch (error) {
    console.error('Add payment error:', error);
    res.status(500).json({ error: 'Server error' });
  }
};

// Get transactions for a customer
const getCustomerTransactions = async (req, res) => {
  try {
    const { customerId } = req.params;

    const transactions = await prisma.transaction.findMany({
      where: { customerId: parseInt(customerId) },
      orderBy: { createdAt: 'desc' }
    });

    res.json(transactions);
  } catch (error) {
    console.error('Get transactions error:', error);
    res.status(500).json({ error: 'Server error' });
  }
};

module.exports = {
  addPurchase,
  addPayment,
  getCustomerTransactions
};
