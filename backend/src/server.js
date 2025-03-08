const config = require('./config/app');
const neo4jService = require('./services/neo4jService');
const app = require('./app');
const System = require('./system');

async function startServer() {
    console.log("Initializing system...");
    await System.initialize();

    app.listen(config.port, () => {
        console.log(`Server running on port ${config.port}`);
    });
}

process.on('SIGINT', async () => {
    console.log('Server stopping...');

    console.log('Closing connection to Neo4j...');
    await neo4jService.close();

    process.exit(0);
});

startServer();
