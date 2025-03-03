const express = require('express');
const cors = require('cors');

const routes = require('./routes')

// Create an Express application
const app = express();

// Middleware configuration
app.use(cors());
app.use(express.json());

// Register routes
app.use(routes);

// Export the configured app
module.exports = app;
