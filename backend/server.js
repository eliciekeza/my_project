const express = require('express');
const cors = require('cors');
const mongoose = require('mongoose');
require('dotenv').config();

const customerRoutes = require('./routes/customerRoutes');

const app = express();

app.use(cors());
app.use(express.json());

app.use('/api/customers', customerRoutes);

mongoose
    .connect(process.env.MONGO_URL)
    .then(() => {
        console.log('Connected to MongoDB');
    })
    .catch((error) => {
        console.error('Error connecting to MongoDB:', error);
    });

app.listen(3000, () => {
    console.log('Server is running on port 3000');
});
