const mysql = require('mysql2/promise');
const logger = require('../utils/logger');

const dotenv = require('dotenv');

dotenv.config({
    path: './config.env',
    debug: true
});

let pool = null;

function createPool() {
    if(!pool){
        pool = mysql.createPool({
            host: process.env.DB_HOST,
            port: process.env.DB_PORT || 3306,
            user: process.env.DB_USER,
            password: process.env.DB_PASSWORD,
            database: process.env.DB_NAME,
            connectionLimit: parseInt(process.env.DB_CONNECTION_LIMIT) || 10,
            waitForConnections: true,
            queueLimit: 0,
            enableKeepAlive: true,
            keepAliveInitialDelay: 0
        })

        logger.info('Database pool created successfully.');
    }
    return pool;
}


async function testConnection(){
    try{
        const dpPool = createPool();
        const connection = await dpPool.getConnection();
        connection.release();
        return true;
    } catch(err){
        logger.info('Database connection failed', {error: err.message});
        throw err;
    }
}

function getPool() {
    return createPool()
}

module.exports = {
    getPool,
    testConnection
}