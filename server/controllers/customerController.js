const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

// Get all customers
const getAllCustomers = async (req, res) => {
  try {
    const { search } = req.query;
    let customers;

    if (search) {
      customers = await prisma.customer.findMany({
        where: {
          OR: [
            { name: { contains: search, mode: 'insensitive' } },
            { phone: { contains: search } }
          ]
        },
        orderBy: { createdAt: 'desc' }
      });
    } else {
      customers = await prisma.customer.findMany({
        orderBy: { createdAt: 'desc' }
      });
    }

    res.json(customers);
  } catch (error) {
    console.error('Get customers error:', error);
    res.status(500).json({ error: 'Server error' });
  }
};

// Add new customer
const addCustomer = async (req, res) => {
  try {
    const { name, phone, village } = req.body;

    if (!name || !phone) {
      return res.status(400).json({ error: 'Name and phone are required' });
    }

    const customer = await prisma.customer.create({
      data: { name, phone, village: village || null }
    });

    res.status(201).json(customer);
  } catch (error) {
    console.error('Add customer error:', error);
    res.status(500).json({ error: 'Server error' });
  }
};

// Get customer by ID with transactions
const getCustomerById = async (req, res) => {
  try {
    const { id } = req.params;

    const customer = await prisma.customer.findUnique({
      where: { id: parseInt(id) },
      include: {
        transactions: {
          orderBy: { createdAt: 'desc' }
        }
      }
    });

    if (!customer) {
      return res.status(404).json({ error: 'Customer not found' });
    }

    res.json(customer);
  } catch (error) {
    console.error('Get customer error:', error);
    res.status(500).json({ error: 'Server error' });
  }
};

// Update customer
const updateCustomer = async (req, res) => {
  try {
    const { id } = req.params;
    const { name, phone, village } = req.body;

    const customer = await prisma.customer.update({
      where: { id: parseInt(id) },
      data: { name, phone, village }
    });

    res.json(customer);
  } catch (error) {
    console.error('Update customer error:', error);
    res.status(500).json({ error: 'Server error' });
  }
};

// Delete customer
const deleteCustomer = async (req, res) => {
  try {
    const { id } = req.params;

    await prisma.customer.delete({
      where: { id: parseInt(id) }
    });

    res.json({ message: 'Customer deleted' });
  } catch (error) {
    console.error('Delete customer error:', error);
    res.status(500).json({ error: 'Server error' });
  }
};

module.exports = {
  getAllCustomers,
  addCustomer,
  getCustomerById,
  updateCustomer,
  deleteCustomer
};
