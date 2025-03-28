# Building Model Hub (iDesignVM)

## Project Description

The software was initially developed under the name *Building Model Hub* as part of this Bachelor's thesis and is planned to be renamed *iDesignVM* in consultation with the supervising department. The goal of the project is to develop a web-based platform for the efficient management, visualization, and processing of building data. The application allows for the display of IFC models or, alternatively, building plans (e.g., as PNG), the management and linking of associated files and problem cases, as well as an intuitive user interface via a modern web interface.

## Features

1. **(Upload View) Register Buildings**:   
   Users can register buildings, including metadata, problem statements, and associated files (graph structures, IFC models, floor plans). These data are stored and available for later retrieval and display in the application.

2. **(Dashboard View) Search for Buildings**:   
   Users can search for buildings based on their metadata and problem statements (*1). The search result is at the moment a list of buildings, each with a hit score (based on the match between the search query and the search result) and the corresponding metadata. The buildings or results are displayed sorted by the scores.

3. **(Building View) Display Buildings**:   
   Users can view detailed information about a building. This includes metadata and, if available, the building structure (visualized with [visNetwork](https://github.com/datastorm-open/visNetwork), *2), the IFC model (visualized with [xeokit-sdk](https://github.com/xeokit/xeokit-sdk)), and the floor plans.

## Known Issues & Future Work

- (\*1): The search function and scoring system are currently not implemented. The search result currently always returns a list of all buildings with random scores. The implementation of this function was not part of this Bachelor's thesis.

- (\*2): The parsing of `.dump` files is currently not implemented. The building structure is currently a sample graph. The implementation of this function was not part of this Bachelor's thesis.

## Tech-Stack

The platform uses a modular architecture, powered by Docker and Docker Compose. The individual components - reverse proxy (Nginx), frontend (Angular), backend (Node.js), and database (Neo4j) - run in separate Docker containers orchestrated by Docker Compose. This separation ensures a flexible and scalable infrastructure, with each container responsible for a specific task, allowing independent updates and scaling.

The Angular frontend communicates with Node.js backend via a REST API, which processes requests and stores metadata in the Neo4j graph database. Uploaded files (e.g., IFC models, graph structures, floor plans) are stored as binary data in the `./storage` directory. The communication between the client (e.g., web browser) and the platform is managed by Nginx, with the connection secured via HTTPS and SSL certificates, automatically renewed by Certbot.

For user authentication, the platform is based on passwordless methods like Passkeys and uses JWT (JSON Web Tokens) for stateless, token-based authentication, with session data stored in HttpOnly cookies.

The infrastructure is containerized with Docker, and Docker Compose orchestrates the components. The `docker-compose.yml` file is used for production, while `docker-compose.dev.yml` is used for development. Custom Dockerfiles configure each component's container environment, and `.env` files store configuration values like database access and API keys.

The application uses two subdomains: `app.*` for the frontend and `api.*` for the backend.

SSL certificates are managed by Certbot, specifically configured to work with the [DuckDNS service](https://www.duckdns.org/), ensuring automatic renewal and validation.

## Setup, Configuration, Access

### Setup and Configuration

1. Create an account at [DuckDNS](https://www.duckdns.org/)
2. Clone the repository
3. Run `./configure.sh`
4. Run `./start.sh`

### Access the application

- https://your-domain.duckdns.org

## Directory Structure

| File                    | Description                                                                            |
|--------------------------|---------------------------------------------------------------------------------------|
| `reverse-proxy/`          | Nginx configuration for the reverse proxy setup, including Dockerfile and environment variables |
| `certbot/`                | Setup for automated SSL certificate renewal via Let's Encrypt                        |
| `frontend/`               | Source code for the Angular application, including components, views, services, and styling |
| `backend/`                | Node.js backend with REST API, models, controllers, services, and routes             |
| `database/`               | Configuration files for the database                                                  |

## Example Data

The `examples/` directory contains prepared example projects with building data. Each subdirectory represents a building and contains at least one `building.json` file with the corresponding metadata (name, location). Additionally, there may be a subfolder `problem-description/` containing a structured problem description as `problem-description.json`. The `files/` directory can provide additional file-based information. For example, it may contain files with the `.ifc` extension representing a building model in IFC format. `.dump` files may also be included, representing exported graph structures. Additionally, the `files/floorplans/` subdirectory can contain a collection of image files (e.g., PNG or JPG) representing floor plans of the respective building.

The data can be automatically uploaded into the system using the [`examples.py`](./examples.py) script. This script expects a valid login cookie (`auth_token`), which can be extracted from an existing login using the browser's developer tools (Dev Tools). This is an HttpOnly cookie, which, for example, can be seen in Google Chrome under the "Application" tab in "Storage" > "Cookies" > corresponding domain. The script uploads all files and creates the associated building records.

## Tests

The backend includes automated tests, whereas the frontend does not.

### Backend Tests

The backend tests are conducted using **Supertest** and verify whether the API endpoints work as expected, whether CRUD operations (create, retrieve, update, delete) are correctly executed, and whether data integrity is maintained. The tests cover both atomic operations, such as creating, retrieving, updating, and deleting nodes and edges, as well as the core application functionality, such as managing problem statements, files, and buildings.

These tests are divided into the following files:

| File                                  | Description (Verify whether ...)                                                              |
|---------------------------------------|-----------------------------------------------------------------------------------------------|
| **`nodeRoutes.test.js`**              | Nodes in the Neo4j graph database can be correctly created, retrieved, and deleted.          |
| **`edgeRoutes.test.js`**              | Edges in the Neo4j graph database can be correctly created, retrieved, and deleted.          |
| **`problemDescriptionRoutes.test.js`**| Problem statements can be correctly created, retrieved, updated, and deleted.               |
| **`fileRoutes.test.js`**              | Files can be correctly uploaded, downloaded, and their metadata can be retrieved.            |
| **`buildingRoutes.test.js`**          | Buildings can be correctly created, retrieved, updated, and deleted. The linking of buildings with files and problem statements is tested.  |

These tests verify whether the API endpoints function as expected and whether the data is processed correctly.

## License

This project is licensed under the Creative Commons Attribution-NonCommercial-ShareAlike 4.0 International License (CC BY-NC-SA 4.0). Use is only permitted for non-commercial purposes. Modifications and redistribution are allowed under the same conditions, provided the original authorship is acknowledged. Further details can be found in the `LICENSE` file.

## Imprint

| Role       | Name                        | Email                                                                                  |
|------------|-----------------------------|---------------------------------------------------------------------------------------|
| Developer  | Simon Spettmann             | [simon.spettmann@edu.ruhr-uni-bochum.de](mailto:simon.spettmann@edu.ruhr-uni-bochum.de) |
| 1st Examiner | Daniel Napps, M. Sc.       | [daniel.napps@ruhr-uni-bochum.de](mailto:daniel.napps@ruhr-uni-bochum.de)               |
| 2nd Examiner | Prof. Dr.-Ing. Markus König | [markus.koenig@uv.ruhr-uni-bochum.de](mailto:markus.koenig@uv.ruhr-uni-bochum.de)       |
