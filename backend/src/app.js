const express = require('express');
const cors = require('cors');

// Create an Express application
const app = express();

// Middleware configuration
app.use(cors());
app.use(express.json());

// Register routes
app.use('/', (req, res) => {
    res.json({ message: 'Hello, World!' });
});

// Export the configured app
module.exports = app;
