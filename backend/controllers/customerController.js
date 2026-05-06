const Customer = require('../model/customer');
const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');

// Register a new customer
exports.register = async (req, res) => {
    try {
        const { customerName, email, password } = req.body;

        const existing = await Customer.findOne({ email });
        if (existing) return res.status(409).json({ message: 'Email already registered' });

        const hashedPassword = await bcrypt.hash(password, 10);
        const newCustomer = new Customer({ customerName, email, password: hashedPassword });
        const savedCustomer = await newCustomer.save();

        res.status(201).json(savedCustomer);
    } catch (error) {
        res.status(500).json({ message: 'Error registering customer', error: error.message });
    }
};

// Login
exports.login = async (req, res) => {
    try {
        const { email, password } = req.body;

        const existingCustomer = await Customer.findOne({ email });
        if (!existingCustomer) return res.status(404).json({ message: 'User not found' });

        const isMatch = await bcrypt.compare(password, existingCustomer.password);
        if (!isMatch) return res.status(400).json({ message: 'Invalid credentials' });

        const token = jwt.sign(
            { id: existingCustomer._id },
            process.env.JWT_SECRET,
            { expiresIn: '1h' }
        );

        res.status(200).json({ message: 'Login successful', token });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// Get all customers
exports.getAll = async (req, res) => {
    try {
        const customers = await Customer.find({}, { password: 0 }); // exclude passwords
        res.status(200).json(customers);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// Update a customer
exports.update = async (req, res) => {
    try {
        const { customerName, email, password } = req.body;
        const updateData = { customerName, email };

        if (password) {
            updateData.password = await bcrypt.hash(password, 10);
        }

        const updated = await Customer.findByIdAndUpdate(req.params.id, updateData, { new: true, select: '-password' });
        if (!updated) return res.status(404).json({ message: 'Customer not found' });

        res.status(200).json(updated);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// Delete a customer
exports.remove = async (req, res) => {
    try {
        const deleted = await Customer.findByIdAndDelete(req.params.id);
        if (!deleted) return res.status(404).json({ message: 'Customer not found' });

        res.status(200).json({ message: 'Customer deleted successfully' });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};
