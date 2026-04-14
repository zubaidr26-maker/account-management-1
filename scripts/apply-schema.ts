import { Client } from 'pg';
import fs from 'fs';
import path from 'path';

async function testConnection(password: string) {
    const connStr = `postgresql://postgres.hgvrxwowgttppecrpclx:${password}@aws-1-ap-southeast-2.pooler.supabase.com:6543/postgres?pgbouncer=true`;
    const client = new Client({
        connectionString: connStr,
        ssl: { rejectUnauthorized: false }
    });
    try {
        await client.connect();
        await client.end();
        return true;
    } catch (e) {
        return false;
    }
}

async function applySqlFile(client: Client, filePath: string) {
    console.log(`Applying ${filePath}...`);
    const sql = fs.readFileSync(filePath, 'utf8');
    try {
        await client.query(sql);
        console.log(`Successfully applied ${filePath}`);
    } catch (error: any) {
        console.error(`Error applying ${filePath}:`, error.message);
    }
}

async function main() {
    console.log('Testing passwords...');
    const passwords = ["accounticrlKICS", "accounticr1KICS", "accounticrIKICS", "accounticriKICS"];
    let workingPassword = null;

    for (const pw of passwords) {
        console.log(`Trying password variation: ${pw.substring(0, 3)}...${pw.substring(pw.length-3)}`);
        if (await testConnection(pw)) {
            workingPassword = pw;
            console.log('Success! Found working password.');
            break;
        }
    }

    if (!workingPassword) {
        console.error('All password variations failed.');
        return;
    }

    const client = new Client({
        connectionString: `postgresql://postgres.hgvrxwowgttppecrpclx:${workingPassword}@aws-1-ap-southeast-2.pooler.supabase.com:5432/postgres`,
        ssl: { rejectUnauthorized: false }
    });

    try {
        await client.connect();
        console.log('Connected to Supabase PostgreSQL');

        const schemaPath = path.join(process.cwd(), 'supabase_schema.sql');
        const seedPath = path.join(process.cwd(), 'seed_data.sql');

        if (fs.existsSync(schemaPath)) {
            await applySqlFile(client, schemaPath);
        } else {
            console.error('Schema file not found at', schemaPath);
        }

        if (fs.existsSync(seedPath)) {
            await applySqlFile(client, seedPath);
        } else {
            console.warn('Seed data file not found at', seedPath);
        }

    } catch (error: any) {
        console.error('Connection error:', error.message);
    } finally {
        await client.end();
        console.log('Disconnected');
    }
}

main();
