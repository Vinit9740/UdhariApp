const express = require('express');
const cors = require('cors');
require('dotenv').config();

const customerRoutes = require('./routes/customers');
const transactionRoutes = require('./routes/transactions');

const app = express();
const PORT = process.env.PORT || 5000;

// Middleware
app.use(cors());
app.use(express.json());

// Routes
app.use('/api/customers', customerRoutes);
app.use('/api/transactions', transactionRoutes);

// Dashboard endpoint
const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

app.get('/api/dashboard', async (req, res) => {
  try {
    const customers = await prisma.customer.findMany();
    const totalPending = customers.reduce((sum, c) => sum + c.balance, 0);
    const totalCustomers = customers.length;

    // Today's purchases
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const todayPurchases = await prisma.transaction.aggregate({
      where: {
        type: 'purchase',
        createdAt: { gte: today }
      },
      _sum: { amount: true }
    });

    res.json({
      totalPending,
      totalCustomers,
      todayPurchases: todayPurchases._sum.amount || 0
    });
  } catch (error) {
    console.error('Dashboard error:', error);
    res.status(500).json({ error: 'Server error' });
  }
});

// Health check
app.get('/', (req, res) => {
  res.json({ message: 'Udhari App API is running' });
});

app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});
