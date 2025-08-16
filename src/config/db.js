import pkg from 'pg';
import dotenv from 'dotenv';
dotenv.config();

const { Pool } = pkg;

const {
  PGHOST = 'localhost',
  PGPORT = 5432,
  PGDATABASE = 'webhooks_db',
  PGUSER = 'postgres',
  PGPASSWORD = 'postgres',
  DATABASE_URL
} = process.env;

const pool = new Pool(
  DATABASE_URL
    ? { connectionString: DATABASE_URL, ssl: process.env.PGSSLMODE === 'require' ? { rejectUnauthorized: false } : false }
    : { host: PGHOST, port: PGPORT, database: PGDATABASE, user: PGUSER, password: PGPASSWORD }
);

export default pool;
