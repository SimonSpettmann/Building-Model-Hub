const express = require('express');
const cors = require('cors');

const routes = require('./routes')

// Create an Express application
const app = express();

// Middleware configuration
app.use(cors({
    origin: [`https://app.${process.env.SERVICE_DOMAIN}`],
    credentials: true
}));
app.use(express.json());

// Register routes
app.use(routes);

// Export the configured app
module.exports = app;
