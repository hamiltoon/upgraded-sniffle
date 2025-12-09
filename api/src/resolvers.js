// GraphQL Resolvers for Cloudflare D1
import { getUserFromToken } from './auth.js';

// Helper function to generate unique ID
function generateId() {
  return Date.now().toString(36) + Math.random().toString(36).substring(2);
}

export function createResolvers(db, env) {
  return {
    // TODO: Add your type resolvers here
    // Example:
    // Item: {
    //   user: async (parent) => {
    //     if (!parent.user_id) return null;
    //     const result = await db
    //       .prepare('SELECT * FROM users WHERE id = ?')
    //       .bind(parent.user_id)
    //       .first();
    //     if (!result) return null;
    //     return {
    //       id: result.id,
    //       githubId: result.github_id,
    //       username: result.username,
    //       email: result.email,
    //       avatarUrl: result.avatar_url,
    //       name: result.name,
    //       createdAt: result.created_at,
    //       lastLogin: result.last_login,
    //     };
    //   },
    // },

    Query: {
      health: () => 'GraphQL API is running on Cloudflare Workers',

      me: async (_, __, context) => {
        const userId = await getUserFromToken(
          context.request.headers.get('Authorization'),
          env.JWT_SECRET
        );

        if (!userId) {
          return null;
        }

        const result = await db
          .prepare('SELECT * FROM users WHERE id = ?')
          .bind(userId)
          .first();

        if (!result) {
          return null;
        }

        return {
          id: result.id,
          githubId: result.github_id,
          username: result.username,
          email: result.email,
          avatarUrl: result.avatar_url,
          name: result.name,
          createdAt: result.created_at,
          lastLogin: result.last_login,
        };
      },

      // TODO: Add your query resolvers here
      // Example:
      // items: async (_, __, context) => {
      //   const userId = await getUserFromToken(
      //     context.request.headers.get('Authorization'),
      //     env.JWT_SECRET
      //   );
      //   if (!userId) throw new Error('Unauthorized');
      //
      //   const result = await db
      //     .prepare('SELECT * FROM items WHERE user_id = ? ORDER BY created_at DESC')
      //     .bind(userId)
      //     .all();
      //
      //   return result.results.map(row => ({
      //     id: row.id,
      //     name: row.name,
      //     description: row.description,
      //     userId: row.user_id,
      //     createdAt: row.created_at,
      //     updatedAt: row.updated_at,
      //   }));
      // },

      // item: async (_, { id }, context) => {
      //   const userId = await getUserFromToken(
      //     context.request.headers.get('Authorization'),
      //     env.JWT_SECRET
      //   );
      //   if (!userId) throw new Error('Unauthorized');
      //
      //   const result = await db
      //     .prepare('SELECT * FROM items WHERE id = ? AND user_id = ?')
      //     .bind(id, userId)
      //     .first();
      //
      //   if (!result) return null;
      //
      //   return {
      //     id: result.id,
      //     name: result.name,
      //     description: result.description,
      //     userId: result.user_id,
      //     createdAt: result.created_at,
      //     updatedAt: result.updated_at,
      //   };
      // },
    },

    Mutation: {
      // Keep authenticateGitHub from auth-resolvers.js - it will be merged

      // TODO: Add your mutation resolvers here
      // Example:
      // createItem: async (_, { input }, context) => {
      //   const userId = await getUserFromToken(
      //     context.request.headers.get('Authorization'),
      //     env.JWT_SECRET
      //   );
      //   if (!userId) {
      //     return { success: false, error: 'Unauthorized' };
      //   }
      //
      //   try {
      //     const id = generateId();
      //     const now = new Date().toISOString();
      //
      //     await db
      //       .prepare(
      //         'INSERT INTO items (id, name, description, user_id, created_at, updated_at) VALUES (?, ?, ?, ?, ?, ?)'
      //       )
      //       .bind(id, input.name, input.description || null, userId, now, now)
      //       .run();
      //
      //     const item = await db
      //       .prepare('SELECT * FROM items WHERE id = ?')
      //       .bind(id)
      //       .first();
      //
      //     return {
      //       success: true,
      //       id: item.id,
      //       item: {
      //         id: item.id,
      //         name: item.name,
      //         description: item.description,
      //         userId: item.user_id,
      //         createdAt: item.created_at,
      //         updatedAt: item.updated_at,
      //       },
      //     };
      //   } catch (error) {
      //     return { success: false, error: error.message };
      //   }
      // },

      // updateItem: async (_, { id, input }, context) => {
      //   const userId = await getUserFromToken(
      //     context.request.headers.get('Authorization'),
      //     env.JWT_SECRET
      //   );
      //   if (!userId) {
      //     return { success: false, error: 'Unauthorized' };
      //   }
      //
      //   try {
      //     const updates = [];
      //     const values = [];
      //
      //     if (input.name !== undefined) {
      //       updates.push('name = ?');
      //       values.push(input.name);
      //     }
      //     if (input.description !== undefined) {
      //       updates.push('description = ?');
      //       values.push(input.description);
      //     }
      //
      //     if (updates.length === 0) {
      //       return { success: false, error: 'No fields to update' };
      //     }
      //
      //     updates.push('updated_at = ?');
      //     values.push(new Date().toISOString());
      //     values.push(id, userId);
      //
      //     await db
      //       .prepare(
      //         `UPDATE items SET ${updates.join(', ')} WHERE id = ? AND user_id = ?`
      //       )
      //       .bind(...values)
      //       .run();
      //
      //     const item = await db
      //       .prepare('SELECT * FROM items WHERE id = ? AND user_id = ?')
      //       .bind(id, userId)
      //       .first();
      //
      //     if (!item) {
      //       return { success: false, error: 'Item not found' };
      //     }
      //
      //     return {
      //       success: true,
      //       id: item.id,
      //       item: {
      //         id: item.id,
      //         name: item.name,
      //         description: item.description,
      //         userId: item.user_id,
      //         createdAt: item.created_at,
      //         updatedAt: item.updated_at,
      //       },
      //     };
      //   } catch (error) {
      //     return { success: false, error: error.message };
      //   }
      // },

      // deleteItem: async (_, { id }, context) => {
      //   const userId = await getUserFromToken(
      //     context.request.headers.get('Authorization'),
      //     env.JWT_SECRET
      //   );
      //   if (!userId) {
      //     return { success: false, error: 'Unauthorized' };
      //   }
      //
      //   try {
      //     await db
      //       .prepare('DELETE FROM items WHERE id = ? AND user_id = ?')
      //       .bind(id, userId)
      //       .run();
      //
      //     return { success: true };
      //   } catch (error) {
      //     return { success: false, error: error.message };
      //   }
      // },
    },
  };
}
