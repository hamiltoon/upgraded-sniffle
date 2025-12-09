---
description: Create a database migration for schema changes
---

Help the user create and run a database migration:

1. Ask the user what database changes they need:
   - Adding a new table
   - Adding columns to existing table
   - Creating indexes
   - Altering constraints

2. Create a migration file named with timestamp:
   - `api/migrations/[timestamp]_[description].sql`
   - Include both UP and DOWN migrations if possible

3. Generate the migration SQL:
   - Use IF NOT EXISTS for safety
   - Include appropriate indexes
   - Add comments explaining changes

4. Show how to run the migration:
   ```bash
   # Local database
   cd api
   npx wrangler d1 execute DB_NAME --local --file=./migrations/[filename].sql

   # Production database
   npx wrangler d1 execute DB_NAME --remote --file=./migrations/[filename].sql
   ```

5. Update `api/schema.sql` to reflect the current state

6. Remind the user to:
   - Test locally first
   - Backup production data if needed
   - Update GraphQL schema and resolvers if needed
