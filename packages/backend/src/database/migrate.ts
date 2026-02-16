import { migrate } from 'drizzle-orm/node-postgres/migrator';
import { db } from './index';
import { Client } from 'pg';

async function runMigrations() {
    console.log('Starting migrations...');

    try {
        // Connect directly with pg client to run the extension creation
        const client = new Client({
            host: process.env.DB_HOST || 'localhost',
            port: Number(process.env.DB_PORT) || 5432,
            database: process.env.DB_NAME || 'second_brain_os',
            user: process.env.DB_USER || 'postgres',
            password: process.env.DB_PASSWORD || '',
        });

        await client.connect();
        await client.query('CREATE EXTENSION IF NOT EXISTS vector;');
        await client.end();

        await migrate(db, { migrationsFolder: './drizzle' });

        console.log('Migrations completed successfully!');
        process.exit(0);
    } catch (error) {
        console.error('Migration failed:', error);
        process.exit(1);
    }
}

runMigrations();