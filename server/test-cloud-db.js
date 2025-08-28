const mysql = require('mysql2/promise');

async function testCloudConnection() {
    try {
        const config = {
            host: 'b5dshx0ejmftu0qmxxmi-mysql.services.clever-cloud.com',
            port: 3306,
            user: 'uds9xe2obrri6nna',
            password: 'LitXZnDpJjHLF80aUteZ',
            database: 'b5dshx0ejmftu0qmxxmi',
            ssl: { rejectUnauthorized: false },
            connectTimeout: 30000,
            acquireTimeout: 30000
        };

        console.log('Testing cloud database connection...');
        console.log('Config:', { ...config, password: '***' });

        const connection = await mysql.createConnection(config);
        console.log('✅ Cloud database connection successful!');
        
        const [rows] = await connection.execute('SELECT 1 as test');
        console.log('✅ Query test successful:', rows);
        
        await connection.end();
        console.log('✅ Connection closed gracefully');
        
    } catch (error) {
        console.error('❌ Cloud database connection failed:', error.message);
        console.error('Error code:', error.code);
    }
}

testCloudConnection();
