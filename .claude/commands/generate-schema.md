---
description: Generate GraphQL schema and resolvers from user requirements
---

Help the user generate a GraphQL schema based on their requirements:

1. Ask the user to describe their data model (e.g., "I need a Task with title, description, and status")

2. Generate the following:
   - GraphQL type definition in `api/src/schema.graphql`
   - Input types for creating and updating
   - Response type for mutations
   - Add queries to the Query type
   - Add mutations to the Mutation type

3. Generate resolver implementations in `api/src/resolvers.js`:
   - Query resolvers for fetching data
   - Mutation resolvers for create/update/delete operations
   - Include authentication checks
   - Include error handling

4. Generate database schema in `api/schema.sql`:
   - CREATE TABLE statement
   - Appropriate indexes
   - Foreign key to users table

5. Remind the user to run database migrations:
   ```bash
   cd api
   npx wrangler d1 execute DB_NAME --local --file=./schema.sql
   ```

Show the user the complete code and ask if they want to generate the corresponding frontend API functions.
