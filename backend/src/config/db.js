import pg from 'pg';

const { Pool } = pg;

// TODO(security): Configure TLS/mTLS (ssl option) for production PostgreSQL connections.
export const pool = new Pool({
    connectionString: process.env.DATABASE_URL,
});

export const query = (text, params) => pool.query(text, params);

export default pool;
