import { pool } from './databases/mariadb.js'
import { GraphQLError } from 'graphql'
import { v4 as uuidv4 } from 'uuid'

const checkAuth = (context) => {
    if (!context.user) {
        throw new GraphQLError('Unauthorized', {
            extensions: { code: 'UNAUTHENTICATED', http: { status: 401 } },
        });
    }
};

export const resolvers = {
    Query: {
        todos: async (_, { state }, context) => {
            checkAuth(context);
            let query = 'SELECT * FROM todoitems';
            let params = [];
            if (state) {
                query += 'WHERE state = ?';
                params.push(state);
            }
            const rows = await pool.query(query, params);
            return rows;
        },
        todo: async (_, { id }, context) => {
            checkAuth(context);
            const rows = await pool.query('SELECT * FROM todoitems WHERE id = ?', [id]);
            return rows[0] || null;
        }
    },

    Mutation: {
        createTodo: async (_, { title, description, state, dueDate }, context) => {
            checkAuth(context);
            const id = uuidv4();
            const now = new Date();
            const finalState = state || 'todo';

            await pool.query(
                'INSERT INTO todoitems (id, title, description, state, dueDate, createdAt, updatedAt) Values (?, ?, ?, ?, ?, ?, ?)',
                [id, title, description || null, finalState, dueDate || null, now, now]
            );

            return { id, title, description, state: finalState, dueDate, createdAt: now, updatedAt: now };
        },

        updateTodo: async (_, { id, title, description, state }, context) => {
            checkAuth(context);
            const existing = await pool.query('SELECT * FROM todoitems WHERE id = ?', [id]);
            if (!existing[0]) throw new GraphQLError('Todo not found');

            const now = new Date();
            const updatedTitle = title !== undefined ? title : existing[0].title;
            const updatedDesc = description !== undefined ? description : existing[0].description;
            const updatedState = state !== undefined ? state : existing[0].state;

            await pool.query(
                'UPDATE todoitems SET title = ?, description = ?, state = ?, updatedAt = ? WHERE id = ?',
                [updatedTitle, updatedDesc, updatedState, now, id]
            );

            return { ...existing[0], title: updatedTitle, description: updatedDesc, state: updatedState, updatedAt: now };
        },

        deleteTodo: async (_, { id }, context) => {
            checkAuth(context);
            const result = await pool.query('DELETE FROM todoitems WHERE id = ?', [id]);
            return result.affectedRows > 0;
        }
    }
};