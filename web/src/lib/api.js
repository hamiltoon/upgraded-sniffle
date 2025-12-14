import { API_URL } from './auth';
import { auth } from './auth';

/**
 * Generic GraphQL fetch utility
 * @param {string} query - GraphQL query or mutation
 * @param {object} variables - Variables for the query
 * @returns {Promise<any>} - Response data
 */
export async function fetchGraphQL(query, variables = {}) {
  const headers = {
    'Content-Type': 'application/json',
  };

  const token = auth.getToken();
  if (token) {
    headers['Authorization'] = `Bearer ${token}`;
  }

  const response = await fetch(API_URL, {
    method: 'POST',
    headers,
    body: JSON.stringify({ query, variables }),
  });

  const result = await response.json();

  if (result.errors) {
    throw new Error(result.errors[0].message);
  }

  return result.data;
}

/**
 * API utility object with helper methods
 */
export const api = {
  /**
   * Execute a GraphQL query
   */
  query: async (query, variables = {}) => {
    return await fetchGraphQL(query, variables);
  },

  /**
   * Execute a GraphQL mutation
   */
  mutate: async (mutation, variables = {}) => {
    return await fetchGraphQL(mutation, variables);
  },
};

// TODO: Add your API functions here
// Example:
// export async function loadYourData() {
//   const query = `
//     query {
//       yourData {
//         id
//         field1
//         field2
//       }
//     }
//   `;
//   return await fetchGraphQL(query);
// }

// Example with variables:
// export async function createItem(input) {
//   const mutation = `
//     mutation CreateItem($input: ItemInput!) {
//       createItem(input: $input) {
//         id
//         name
//       }
//     }
//   `;
//   return await fetchGraphQL(mutation, { input });
// }
