const { Client } = require('pg');

const DB_HOST = process.env.DB_HOST || 'postgres';
const DB_PORT = parseInt(process.env.DB_PORT || '5432');
const DB_USERNAME = process.env.DB_USERNAME || 'postgres';
const DB_PASSWORD = process.env.DB_PASSWORD || 'postgres';
const DB_DATABASE = process.env.DB_DATABASE || 'test18_db';

async function waitForPostgres() {
  const client = new Client({
    host: DB_HOST,
    port: DB_PORT,
    user: DB_USERNAME,
    password: DB_PASSWORD,
    database: DB_DATABASE,
    connectionTimeoutMillis: 2000,
  });

  while (true) {
    try {
      await client.connect();
      await client.query('SELECT 1');
      await client.end();
      console.log('PostgreSQL is ready!');
      process.exit(0);
    } catch (error) {
      console.log('PostgreSQL is unavailable - sleeping');
      await new Promise(resolve => setTimeout(resolve, 1000));
    }
  }
}

waitForPostgres();

