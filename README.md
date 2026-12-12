# Todo GraphQL API ASSIGNMENT
## How to run the server
1. Install dependencies: `npm install`
2. Start the server: `node app.js`
3. The Graph endpoint is available at: `http://localhost:4000/`

## GraphQL API Documentation
This assignment uses Appllo Server 5. To view the interactive GraphQL API documentation and test the endpoints:
1. Open the browser and navigate to `http://localhost:4000/`
2. The Apollo Sandbox will load, providing full auto-generated documentation on the left panel.
3. Execute Queries and Mutations directly in the center panel.

Protected routes require a JWT Bearer Token. Include it in the HTTP Headers in Apollo Sandbox.

## Environment Variables
Ensure have a `.env` file in the root directory with the database and JWT secrets provided in the assignment instructions.

## Understand the Implementation
### 1. GraphQL Schema (`typedefs.js`)
- **Purpose**: The schema acts as the contract between the client and the server. I defined the `todo` type to mirror the structure of the `todoitems` database table. Optional fields (like `description`, `dueDate`) do not have the symble `!`, meaning they can be null, which  perfectly aligns with the database column definitions. The strings inside triple quotes (`"""`) are used to auto-generate interactive API documentation.

### 2. Resolvers & Authentication (`resolvers.js` & `app.js`)
- **No traditional Middleware**: Unlike REST APIs (Express) where we use `app.use()` middleware, GraphQL routes everything through a single endpoint. Therefore, authentication is handled in the `context` function inside `app.js`.
- **Context & Auth Files**: The `context` extracts the JWT, and calls `tokenService.js`, which in turn relies on `authdb.js` and `usersdb.js` to verify the user. Because this authentication layer was already perfectly built in previous assignments, these files do not need modification.
- **Resolver Auth Check**: Inside `resolver.js`, the `checkAuth(context)` function is called to ensure only logged-in users can access the Todo data.

### 3. Database Operations (`mariadb.js` and `resolvers.js`)
- **Database Connection**: The `mariadb.js` file creates a connection pool (`pool`) to the remote Azure MariaDB. It does not need modification because it acts purely as the infrastructure (highway) connecting to the database, relying on environment variables from the `.env` file. 
- **Data Manipulation**: Instead of an in-memory array, the resolvers use raw SQL queries (`SELECT`, `INSERT`, `UPDATE`, `DELETE`) via the pool to interact with the shared `todoitems` table. The `uuid` library generates the 36-character IDs required by the database.

### 4. Rate Limiting
- A rate limiter is implemented inside the Apollo Server `context` to monitor request frequency and prevent abuse, throwing a "Too many Requests" (HTTP 429) error if exceeded.