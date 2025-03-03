const config = require('./config/app');
const app = require('./app');

// Start the app and listen on the specified port
app.listen(config.port, () => {
    console.log(`Server running on port ${config.port}`);
});
