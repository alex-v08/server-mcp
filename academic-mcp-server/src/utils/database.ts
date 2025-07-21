import { Pool } from 'pg';
import { DatabaseConfig, DatabasePools, QueryResult } from '../types/database.js';
import { logger } from './logger.js';
import { getOrCreateTunnel } from './ssh-tunnel.js';

let pools: DatabasePools | null = null;

// Initialize database connections
export async function initializeDatabases(): Promise<DatabasePools> {
  if (pools) {
    return pools;
  }

  try {
    // Ensure SSH tunnel is active first
    await getOrCreateTunnel();
    // Main database configuration
    const mainConfig: DatabaseConfig = {
      host: process.env.POSTGRES_DB_HOST || 'localhost',
      port: parseInt(process.env.POSTGRES_DB_PORT || '5432'),
      database: process.env.POSTGRES_DB_NAME || 'authdb',
      username: process.env.POSTGRES_DB_USER || 'postgres',
      password: process.env.POSTGRES_DB_PASSWORD || 'postgres',
      ssl: false,
      max_connections: 10,
      connection_timeout: 30000
    };

    // SIU database configuration
    const siuConfig: DatabaseConfig = {
      host: process.env.POSTGRES_DB_SIU_HOST || 'localhost',
      port: parseInt(process.env.POSTGRES_DB_SIU_PORT || '5432'),
      database: process.env.POSTGRES_DB_SIU_NAME || 'guarani_0321',
      username: process.env.POSTGRES_DB_SIU_USER || 'postgres',
      password: process.env.POSTGRES_DB_SIU_PASSWORD || 'p0st228gres',
      schema: process.env.POSTGRES_DB_SIU_SCHEMA || 'negocio',
      ssl: false,
      max_connections: 10,
      connection_timeout: 30000
    };

    // Create connection pools
    const mainPool = new Pool({
      host: mainConfig.host,
      port: mainConfig.port,
      database: mainConfig.database,
      user: mainConfig.username,
      password: mainConfig.password,
      max: mainConfig.max_connections,
      connectionTimeoutMillis: mainConfig.connection_timeout,
      idleTimeoutMillis: 600000,
      ssl: mainConfig.ssl ? { rejectUnauthorized: false } : false
    });

    const siuPool = new Pool({
      host: siuConfig.host,
      port: siuConfig.port,
      database: siuConfig.database,
      user: siuConfig.username,
      password: siuConfig.password,
      max: siuConfig.max_connections,
      connectionTimeoutMillis: siuConfig.connection_timeout,
      idleTimeoutMillis: 600000,
      ssl: siuConfig.ssl ? { rejectUnauthorized: false } : false,
      options: siuConfig.schema ? `-c search_path=${siuConfig.schema}` : undefined
    });

    // Test connections
    await mainPool.query('SELECT 1');
    await siuPool.query('SELECT 1');

    pools = {
      main: mainPool,
      siu: siuPool
    };

    logger.info('Database connections initialized successfully');
    return pools;

  } catch (error) {
    logger.error('Failed to initialize database connections:', error);
    throw new Error('Database initialization failed');
  }
}

// Get database pools
export async function getDatabasePools(): Promise<DatabasePools> {
  if (!pools) {
    return await initializeDatabases();
  }
  return pools;
}

// Execute query on main database
export async function queryMain<T = any>(
  query: string, 
  params: any[] = []
): Promise<QueryResult<T>> {
  const db = await getDatabasePools();
  
  try {
    logger.debug('Executing main DB query:', { query, params });
    const result = await db.main.query(query, params);
    
    return {
      rows: result.rows,
      rowCount: result.rowCount || 0,
      command: result.command,
      fields: result.fields
    };
  } catch (error) {
    logger.error('Main DB query failed:', { query, params, error });
    throw error;
  }
}

// Execute query on SIU database
export async function querySIU<T = any>(
  query: string, 
  params: any[] = []
): Promise<QueryResult<T>> {
  const db = await getDatabasePools();
  
  try {
    logger.debug('Executing SIU DB query:', { query, params });
    const result = await db.siu.query(query, params);
    
    return {
      rows: result.rows,
      rowCount: result.rowCount || 0,
      command: result.command,
      fields: result.fields
    };
  } catch (error) {
    logger.error('SIU DB query failed:', { query, params, error });
    throw error;
  }
}

// Transaction support for SIU database
export async function withSIUTransaction<T>(
  callback: (client: any) => Promise<T>
): Promise<T> {
  const db = await getDatabasePools();
  const client = await db.siu.connect();
  
  try {
    await client.query('BEGIN');
    logger.debug('SIU transaction started');
    
    const result = await callback(client);
    
    await client.query('COMMIT');
    logger.debug('SIU transaction committed');
    
    return result;
  } catch (error) {
    await client.query('ROLLBACK');
    logger.error('SIU transaction rolled back:', error);
    throw error;
  } finally {
    client.release();
  }
}

// Close database connections
export async function closeDatabases(): Promise<void> {
  if (pools) {
    try {
      await Promise.all([
        pools.main.end(),
        pools.siu.end()
      ]);
      
      pools = null;
      logger.info('Database connections closed');
    } catch (error) {
      logger.error('Error closing database connections:', error);
    }
  }
}

// Health check for databases
export async function checkDatabaseHealth(): Promise<{main: boolean, siu: boolean}> {
  try {
    const db = await getDatabasePools();
    
    const [mainResult, siuResult] = await Promise.allSettled([
      db.main.query('SELECT 1 as health'),
      db.siu.query('SELECT 1 as health')
    ]);

    return {
      main: mainResult.status === 'fulfilled',
      siu: siuResult.status === 'fulfilled'
    };
  } catch (error) {
    logger.error('Database health check failed:', error);
    return { main: false, siu: false };
  }
}