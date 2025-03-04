module.exports = {
    protocol: 'bolt',
    url: 'database',
    port: '7687',
    username: process.env.DATABASE_USER,
    password: process.env.DATABASE_PASSWORD,
    database: 'neo4j',
};
