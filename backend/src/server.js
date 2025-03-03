const app = require('./app')

const port = 3000;

// Start the app and listen on the specified port
app.listen(port, () => {
    console.log(`Server running on port ${port}`);
});
