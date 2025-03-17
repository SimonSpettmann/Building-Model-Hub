const config = require("../src/config/app");

const SCHEME = `http`;
const HOST = `localhost`;
const PORT = `${config.port}`;

module.exports = {
    API_BASE_URL: `${SCHEME}://${HOST}:${PORT}`,
    API_PATH_ROOT: '/',
    API_PATH_NEO4J_EDGES: '/neo4j/edges',
    API_PATH_NEO4J_NODES: '/neo4j/nodes',
    API_PATH_FILES: '/files',
}
