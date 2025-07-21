# Capítulo 10: Mejores Prácticas y Patrones

## Patrones de Diseño para Servidores MCP

### 1. Patrón Repository

```typescript
// src/patterns/repository-pattern.ts

// Interfaz genérica del repositorio
interface Repository<T> {
  findById(id: string): Promise<T | null>;
  findAll(filters?: Record<string, any>): Promise<T[]>;
  create(entity: Omit<T, 'id'>): Promise<T>;
  update(id: string, updates: Partial<T>): Promise<T>;
  delete(id: string): Promise<boolean>;
}

// Implementación base
export abstract class BaseRepository<T extends { id: string }> implements Repository<T> {
  protected cache = new Map<string, T>();
  protected cacheTimeout = 300000; // 5 minutos
  
  abstract findById(id: string): Promise<T | null>;
  abstract findAll(filters?: Record<string, any>): Promise<T[]>;
  abstract create(entity: Omit<T, 'id'>): Promise<T>;
  abstract update(id: string, updates: Partial<T>): Promise<T>;
  abstract delete(id: string): Promise<boolean>;
  
  protected getCacheKey(id: string): string {
    return `${this.constructor.name}:${id}`;
  }
  
  protected setCache(entity: T): void {
    const key = this.getCacheKey(entity.id);
    this.cache.set(key, entity);
    
    // Auto-limpiar cache después del timeout
    setTimeout(() => {
      this.cache.delete(key);
    }, this.cacheTimeout);
  }
  
  protected getCache(id: string): T | null {
    const key = this.getCacheKey(id);
    return this.cache.get(key) || null;
  }
}

// Repositorio específico para recursos
interface ResourceEntity {
  id: string;
  uri: string;
  name: string;
  content: string;
  metadata: Record<string, any>;
  createdAt: Date;
  updatedAt: Date;
}

export class ResourceRepository extends BaseRepository<ResourceEntity> {
  constructor(private dataSource: any) {
    super();
  }
  
  async findById(id: string): Promise<ResourceEntity | null> {
    // Verificar cache primero
    const cached = this.getCache(id);
    if (cached) return cached;
    
    // Buscar en fuente de datos
    const entity = await this.dataSource.findResource(id);
    if (entity) {
      this.setCache(entity);
    }
    
    return entity;
  }
  
  async findByUri(uri: string): Promise<ResourceEntity | null> {
    return await this.dataSource.findResourceByUri(uri);
  }
  
  async findAll(filters?: Record<string, any>): Promise<ResourceEntity[]> {
    return await this.dataSource.findResources(filters);
  }
  
  async create(resource: Omit<ResourceEntity, 'id'>): Promise<ResourceEntity> {
    const entity = await this.dataSource.createResource({
      ...resource,
      id: this.generateId(),
      createdAt: new Date(),
      updatedAt: new Date(),
    });
    
    this.setCache(entity);
    return entity;
  }
  
  async update(id: string, updates: Partial<ResourceEntity>): Promise<ResourceEntity> {
    const entity = await this.dataSource.updateResource(id, {
      ...updates,
      updatedAt: new Date(),
    });
    
    this.setCache(entity);
    return entity;
  }
  
  async delete(id: string): Promise<boolean> {
    const result = await this.dataSource.deleteResource(id);
    if (result) {
      const key = this.getCacheKey(id);
      this.cache.delete(key);
    }
    return result;
  }
  
  private generateId(): string {
    return `res_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
  }
}
```

### 2. Patrón Command

```typescript
// src/patterns/command-pattern.ts

// Interfaz base para comandos
interface Command {
  execute(): Promise<any>;
  undo?(): Promise<any>;
  validate?(): Promise<boolean>;
}

// Contexto del comando
interface CommandContext {
  user?: string;
  timestamp: Date;
  metadata?: Record<string, any>;
}

// Manejador de comandos
export class CommandHandler {
  private history: Array<{ command: Command; context: CommandContext; result?: any }> = [];
  private maxHistorySize = 100;
  
  async execute<T>(command: Command, context: Partial<CommandContext> = {}): Promise<T> {
    const fullContext: CommandContext = {
      timestamp: new Date(),
      ...context,
    };
    
    // Validar comando si tiene validación
    if (command.validate) {
      const isValid = await command.validate();
      if (!isValid) {
        throw new Error('Comando inválido');
      }
    }
    
    try {
      const result = await command.execute();
      
      // Guardar en historial
      this.history.push({ command, context: fullContext, result });
      
      // Mantener historial dentro del límite
      if (this.history.length > this.maxHistorySize) {
        this.history = this.history.slice(-this.maxHistorySize);
      }
      
      return result;
    } catch (error) {
      this.history.push({ command, context: fullContext });
      throw error;
    }
  }
  
  async undo(): Promise<any> {
    const lastEntry = this.history.pop();
    if (!lastEntry || !lastEntry.command.undo) {
      throw new Error('No hay comandos para deshacer o el comando no soporta undo');
    }
    
    return await lastEntry.command.undo();
  }
  
  getHistory(): Array<{ context: CommandContext; result?: any }> {
    return this.history.map(entry => ({
      context: entry.context,
      result: entry.result,
    }));
  }
}

// Comandos específicos
export class CreateResourceCommand implements Command {
  constructor(
    private repository: ResourceRepository,
    private resourceData: Omit<ResourceEntity, 'id'>
  ) {}
  
  async validate(): Promise<boolean> {
    // Validar que no existe un recurso con el mismo URI
    const existing = await this.repository.findByUri(this.resourceData.uri);
    return !existing;
  }
  
  async execute(): Promise<ResourceEntity> {
    return await this.repository.create(this.resourceData);
  }
  
  async undo(): Promise<boolean> {
    // Buscar el recurso creado y eliminarlo
    const resource = await this.repository.findByUri(this.resourceData.uri);
    if (resource) {
      return await this.repository.delete(resource.id);
    }
    return false;
  }
}

export class UpdateResourceCommand implements Command {
  private originalResource: ResourceEntity | null = null;
  
  constructor(
    private repository: ResourceRepository,
    private resourceId: string,
    private updates: Partial<ResourceEntity>
  ) {}
  
  async validate(): Promise<boolean> {
    this.originalResource = await this.repository.findById(this.resourceId);
    return !!this.originalResource;
  }
  
  async execute(): Promise<ResourceEntity> {
    return await this.repository.update(this.resourceId, this.updates);
  }
  
  async undo(): Promise<ResourceEntity> {
    if (!this.originalResource) {
      throw new Error('No se puede deshacer: recurso original no encontrado');
    }
    
    return await this.repository.update(this.resourceId, this.originalResource);
  }
}
```

### 3. Patrón Strategy para Herramientas

```typescript
// src/patterns/strategy-pattern.ts

// Interfaz para estrategias de ejecución
interface ExecutionStrategy {
  canHandle(toolName: string, params: any): boolean;
  execute(toolName: string, params: any): Promise<any>;
  getPriority(): number;
}

// Manager de estrategias
export class ToolExecutionManager {
  private strategies: ExecutionStrategy[] = [];
  
  registerStrategy(strategy: ExecutionStrategy): void {
    this.strategies.push(strategy);
    // Ordenar por prioridad (mayor prioridad primero)
    this.strategies.sort((a, b) => b.getPriority() - a.getPriority());
  }
  
  async executeTool(toolName: string, params: any): Promise<any> {
    for (const strategy of this.strategies) {
      if (strategy.canHandle(toolName, params)) {
        return await strategy.execute(toolName, params);
      }
    }
    
    throw new Error(`No se encontró estrategia para la herramienta: ${toolName}`);
  }
}

// Estrategia para herramientas de cálculo
export class CalculationStrategy implements ExecutionStrategy {
  canHandle(toolName: string): boolean {
    return ['calculate', 'math', 'convert'].includes(toolName);
  }
  
  getPriority(): number {
    return 10;
  }
  
  async execute(toolName: string, params: any): Promise<any> {
    switch (toolName) {
      case 'calculate':
        return this.performCalculation(params);
      case 'convert':
        return this.performConversion(params);
      default:
        throw new Error(`Operación no soportada: ${toolName}`);
    }
  }
  
  private async performCalculation(params: any): Promise<any> {
    // Implementación de cálculo segura
    const { expression } = params;
    
    // Validar expresión (solo operaciones básicas)
    if (!/^[0-9+\-*/().\s]+$/.test(expression)) {
      throw new Error('Expresión inválida');
    }
    
    try {
      // Usar una librería de evaluación segura
      const result = this.safeEval(expression);
      return { result, expression };
    } catch (error) {
      throw new Error(`Error en cálculo: ${error.message}`);
    }
  }
  
  private safeEval(expression: string): number {
    // Implementación de evaluación segura
    // En la práctica, usar una librería como 'math-expression-evaluator'
    return Function('"use strict"; return (' + expression + ')')();
  }
  
  private async performConversion(params: any): Promise<any> {
    const { value, from, to } = params;
    // Implementar conversiones de unidades
    return { value, from, to, result: value }; // Simplificado
  }
}

// Estrategia para herramientas de archivos
export class FileStrategy implements ExecutionStrategy {
  constructor(private allowedPaths: string[]) {}
  
  canHandle(toolName: string): boolean {
    return ['read_file', 'write_file', 'list_files'].includes(toolName);
  }
  
  getPriority(): number {
    return 5;
  }
  
  async execute(toolName: string, params: any): Promise<any> {
    // Validar permisos de archivo
    if (!this.validatePath(params.path)) {
      throw new Error('Acceso denegado a la ruta');
    }
    
    switch (toolName) {
      case 'read_file':
        return this.readFile(params);
      case 'write_file':
        return this.writeFile(params);
      case 'list_files':
        return this.listFiles(params);
      default:
        throw new Error(`Operación no soportada: ${toolName}`);
    }
  }
  
  private validatePath(filePath: string): boolean {
    const path = require('path');
    const normalizedPath = path.resolve(filePath);
    
    return this.allowedPaths.some(allowedPath =>
      normalizedPath.startsWith(path.resolve(allowedPath))
    );
  }
  
  private async readFile(params: any): Promise<any> {
    const fs = require('fs/promises');
    const content = await fs.readFile(params.path, 'utf8');
    return { content, path: params.path };
  }
  
  private async writeFile(params: any): Promise<any> {
    const fs = require('fs/promises');
    await fs.writeFile(params.path, params.content, 'utf8');
    return { success: true, path: params.path };
  }
  
  private async listFiles(params: any): Promise<any> {
    const fs = require('fs/promises');
    const files = await fs.readdir(params.path);
    return { files, path: params.path };
  }
}
```

## Optimización de Rendimiento

### 1. Pool de Conexiones

```typescript
// src/performance/connection-pool.ts

interface PoolConfig {
  min: number;
  max: number;
  acquireTimeoutMs: number;
  idleTimeoutMs: number;
  createTimeoutMs: number;
}

export class ConnectionPool<T> {
  private available: T[] = [];
  private inUse = new Set<T>();
  private creating = 0;
  private waiting: Array<{
    resolve: (connection: T) => void;
    reject: (error: Error) => void;
    timeout: NodeJS.Timeout;
  }> = [];
  
  constructor(
    private config: PoolConfig,
    private factory: () => Promise<T>,
    private destroyer: (connection: T) => Promise<void>
  ) {
    this.initialize();
  }
  
  private async initialize(): Promise<void> {
    // Crear conexiones mínimas
    for (let i = 0; i < this.config.min; i++) {
      try {
        const connection = await this.createConnection();
        this.available.push(connection);
      } catch (error) {
        console.error('Error creating initial connection:', error);
      }
    }
  }
  
  async acquire(): Promise<T> {
    // Verificar conexiones disponibles
    if (this.available.length > 0) {
      const connection = this.available.pop()!;
      this.inUse.add(connection);
      return connection;
    }
    
    // Crear nueva conexión si es posible
    if (this.getTotalConnections() < this.config.max) {
      try {
        const connection = await this.createConnection();
        this.inUse.add(connection);
        return connection;
      } catch (error) {
        // Si falla la creación, continuar con la cola de espera
      }
    }
    
    // Esperar por una conexión disponible
    return new Promise((resolve, reject) => {
      const timeout = setTimeout(() => {
        const index = this.waiting.findIndex(w => w.resolve === resolve);
        if (index >= 0) {
          this.waiting.splice(index, 1);
        }
        reject(new Error('Timeout acquiring connection'));
      }, this.config.acquireTimeoutMs);
      
      this.waiting.push({ resolve, reject, timeout });
    });
  }
  
  async release(connection: T): Promise<void> {
    this.inUse.delete(connection);
    
    // Si hay solicitudes esperando, satisfacer la primera
    if (this.waiting.length > 0) {
      const waiter = this.waiting.shift()!;
      clearTimeout(waiter.timeout);
      this.inUse.add(connection);
      waiter.resolve(connection);
      return;
    }
    
    // Agregar a conexiones disponibles
    this.available.push(connection);
    
    // Limpiar conexiones excedentes
    await this.cleanupExcessConnections();
  }
  
  async destroy(connection: T): Promise<void> {
    this.inUse.delete(connection);
    await this.destroyer(connection);
  }
  
  private async createConnection(): Promise<T> {
    this.creating++;
    try {
      const connection = await Promise.race([
        this.factory(),
        this.createTimeout(),
      ]);
      return connection;
    } finally {
      this.creating--;
    }
  }
  
  private createTimeout(): Promise<never> {
    return new Promise((_, reject) => {
      setTimeout(() => {
        reject(new Error('Connection creation timeout'));
      }, this.config.createTimeoutMs);
    });
  }
  
  private getTotalConnections(): number {
    return this.available.length + this.inUse.size + this.creating;
  }
  
  private async cleanupExcessConnections(): Promise<void> {
    while (this.available.length > this.config.min) {
      const connection = this.available.pop()!;
      await this.destroyer(connection);
    }
  }
  
  async close(): Promise<void> {
    // Limpiar cola de espera
    this.waiting.forEach(waiter => {
      clearTimeout(waiter.timeout);
      waiter.reject(new Error('Pool is closing'));
    });
    this.waiting = [];
    
    // Cerrar todas las conexiones disponibles
    await Promise.all(
      this.available.map(connection => this.destroyer(connection))
    );
    this.available = [];
    
    // Nota: Las conexiones en uso se deben cerrar cuando se liberen
  }
}

// Uso del pool con bases de datos
import { Pool as PgPool } from 'pg';

export class DatabaseConnectionManager {
  private pool: ConnectionPool<PgPool>;
  
  constructor(connectionString: string) {
    this.pool = new ConnectionPool(
      {
        min: 2,
        max: 10,
        acquireTimeoutMs: 30000,
        idleTimeoutMs: 300000,
        createTimeoutMs: 10000,
      },
      () => this.createConnection(connectionString),
      (connection) => this.destroyConnection(connection)
    );
  }
  
  private async createConnection(connectionString: string): Promise<PgPool> {
    return new PgPool({ connectionString });
  }
  
  private async destroyConnection(connection: PgPool): Promise<void> {
    await connection.end();
  }
  
  async withConnection<T>(operation: (connection: PgPool) => Promise<T>): Promise<T> {
    const connection = await this.pool.acquire();
    try {
      return await operation(connection);
    } finally {
      await this.pool.release(connection);
    }
  }
}
```

### 2. Sistema de Cache Inteligente

```typescript
// src/performance/intelligent-cache.ts

interface CacheEntry<T> {
  value: T;
  timestamp: number;
  accessCount: number;
  lastAccess: number;
  size: number;
  ttl?: number;
}

interface CacheStats {
  hits: number;
  misses: number;
  evictions: number;
  totalSize: number;
  entryCount: number;
}

export class IntelligentCache<T> {
  private cache = new Map<string, CacheEntry<T>>();
  private stats: CacheStats = {
    hits: 0,
    misses: 0,
    evictions: 0,
    totalSize: 0,
    entryCount: 0,
  };
  
  constructor(
    private maxSize: number = 100 * 1024 * 1024, // 100MB
    private maxEntries: number = 10000,
    private defaultTtl: number = 3600000 // 1 hora
  ) {
    // Limpiar cache periódicamente
    setInterval(() => this.cleanup(), 60000); // Cada minuto
  }
  
  set(key: string, value: T, ttl?: number): void {
    const size = this.calculateSize(value);
    const now = Date.now();
    
    // Evitar almacenar elementos muy grandes
    if (size > this.maxSize * 0.1) {
      return;
    }
    
    // Hacer espacio si es necesario
    this.makeSpace(size);
    
    const entry: CacheEntry<T> = {
      value,
      timestamp: now,
      accessCount: 1,
      lastAccess: now,
      size,
      ttl: ttl || this.defaultTtl,
    };
    
    // Remover entrada existente si existe
    if (this.cache.has(key)) {
      const oldEntry = this.cache.get(key)!;
      this.stats.totalSize -= oldEntry.size;
      this.stats.entryCount--;
    }
    
    this.cache.set(key, entry);
    this.stats.totalSize += size;
    this.stats.entryCount++;
  }
  
  get(key: string): T | undefined {
    const entry = this.cache.get(key);
    
    if (!entry) {
      this.stats.misses++;
      return undefined;
    }
    
    // Verificar TTL
    if (this.isExpired(entry)) {
      this.delete(key);
      this.stats.misses++;
      return undefined;
    }
    
    // Actualizar estadísticas de acceso
    entry.accessCount++;
    entry.lastAccess = Date.now();
    
    this.stats.hits++;
    return entry.value;
  }
  
  has(key: string): boolean {
    const entry = this.cache.get(key);
    return entry !== undefined && !this.isExpired(entry);
  }
  
  delete(key: string): boolean {
    const entry = this.cache.get(key);
    if (entry) {
      this.cache.delete(key);
      this.stats.totalSize -= entry.size;
      this.stats.entryCount--;
      return true;
    }
    return false;
  }
  
  clear(): void {
    this.cache.clear();
    this.stats.totalSize = 0;
    this.stats.entryCount = 0;
  }
  
  getStats(): CacheStats & { hitRate: number } {
    const total = this.stats.hits + this.stats.misses;
    const hitRate = total > 0 ? (this.stats.hits / total) * 100 : 0;
    
    return {
      ...this.stats,
      hitRate,
    };
  }
  
  private isExpired(entry: CacheEntry<T>): boolean {
    if (!entry.ttl) return false;
    return Date.now() - entry.timestamp > entry.ttl;
  }
  
  private makeSpace(requiredSize: number): void {
    // Si ya hay espacio suficiente, no hacer nada
    if (this.stats.totalSize + requiredSize <= this.maxSize && 
        this.stats.entryCount < this.maxEntries) {
      return;
    }
    
    // Obtener entradas ordenadas por prioridad de eviction
    const entries = Array.from(this.cache.entries())
      .map(([key, entry]) => ({
        key,
        entry,
        score: this.calculateEvictionScore(entry),
      }))
      .sort((a, b) => a.score - b.score); // Menor score = mayor prioridad de eviction
    
    // Evictionar entradas hasta tener suficiente espacio
    for (const { key, entry } of entries) {
      if (this.stats.totalSize + requiredSize <= this.maxSize && 
          this.stats.entryCount < this.maxEntries) {
        break;
      }
      
      this.cache.delete(key);
      this.stats.totalSize -= entry.size;
      this.stats.entryCount--;
      this.stats.evictions++;
    }
  }
  
  private calculateEvictionScore(entry: CacheEntry<T>): number {
    const now = Date.now();
    const age = now - entry.timestamp;
    const timeSinceLastAccess = now - entry.lastAccess;
    
    // LFU con factor de tiempo
    const frequency = entry.accessCount;
    const recency = 1 / (timeSinceLastAccess + 1);
    const sizeWeight = 1 / Math.log(entry.size + 1);
    
    // Menor score = mayor prioridad de eviction
    return frequency * recency * sizeWeight;
  }
  
  private calculateSize(value: T): number {
    // Estimación del tamaño en bytes
    if (typeof value === 'string') {
      return value.length * 2; // UTF-16
    } else if (typeof value === 'object') {
      return JSON.stringify(value).length * 2;
    } else {
      return 8; // Tamaño estimado para primitivos
    }
  }
  
  private cleanup(): void {
    const now = Date.now();
    const keysToDelete: string[] = [];
    
    for (const [key, entry] of this.cache.entries()) {
      if (this.isExpired(entry)) {
        keysToDelete.push(key);
      }
    }
    
    keysToDelete.forEach(key => this.delete(key));
  }
}
```

## Seguridad Avanzada

### 1. Sistema de Autenticación y Autorización

```typescript
// src/security/auth-system.ts

interface User {
  id: string;
  username: string;
  roles: string[];
  permissions: string[];
}

interface AuthToken {
  userId: string;
  issued: number;
  expires: number;
  scope: string[];
}

export class AuthenticationManager {
  private tokens = new Map<string, AuthToken>();
  private users = new Map<string, User>();
  private secretKey: string;
  
  constructor(secretKey: string) {
    this.secretKey = secretKey;
    this.initializeDefaultUsers();
  }
  
  private initializeDefaultUsers(): void {
    // Usuario administrador por defecto
    this.users.set('admin', {
      id: 'admin',
      username: 'admin',
      roles: ['administrator'],
      permissions: ['*'],
    });
  }
  
  async authenticate(username: string, password: string): Promise<string> {
    // En producción, verificar hash de password
    const user = this.users.get(username);
    if (!user || !this.verifyPassword(password, username)) {
      throw new Error('Credenciales inválidas');
    }
    
    // Generar token
    const token = this.generateToken(user);
    const tokenData: AuthToken = {
      userId: user.id,
      issued: Date.now(),
      expires: Date.now() + 24 * 60 * 60 * 1000, // 24 horas
      scope: user.permissions,
    };
    
    this.tokens.set(token, tokenData);
    return token;
  }
  
  async validateToken(token: string): Promise<User | null> {
    const tokenData = this.tokens.get(token);
    if (!tokenData) return null;
    
    // Verificar expiración
    if (Date.now() > tokenData.expires) {
      this.tokens.delete(token);
      return null;
    }
    
    return this.users.get(tokenData.userId) || null;
  }
  
  async authorize(token: string, resource: string, action: string): Promise<boolean> {
    const user = await this.validateToken(token);
    if (!user) return false;
    
    // Verificar permisos
    return this.checkPermission(user, resource, action);
  }
  
  private checkPermission(user: User, resource: string, action: string): boolean {
    // Administradores tienen acceso completo
    if (user.permissions.includes('*')) return true;
    
    // Verificar permisos específicos
    const requiredPermission = `${resource}:${action}`;
    return user.permissions.includes(requiredPermission) ||
           user.permissions.includes(`${resource}:*`) ||
           user.permissions.includes(`*:${action}`);
  }
  
  private verifyPassword(password: string, username: string): boolean {
    // En producción, usar bcrypt u otro algoritmo seguro
    return password === 'admin' && username === 'admin';
  }
  
  private generateToken(user: User): string {
    const crypto = require('crypto');
    const payload = {
      userId: user.id,
      timestamp: Date.now(),
      random: Math.random(),
    };
    
    const signature = crypto
      .createHmac('sha256', this.secretKey)
      .update(JSON.stringify(payload))
      .digest('hex');
    
    return Buffer.from(JSON.stringify({ ...payload, signature })).toString('base64');
  }
}

// Middleware de autorización
export class AuthorizationMiddleware {
  constructor(private authManager: AuthenticationManager) {}
  
  createMiddleware(requiredResource: string, requiredAction: string) {
    return async (context: any, next: () => Promise<any>) => {
      const token = this.extractToken(context);
      
      if (!token) {
        throw new Error('Token de autenticación requerido');
      }
      
      const hasPermission = await this.authManager.authorize(
        token,
        requiredResource,
        requiredAction
      );
      
      if (!hasPermission) {
        throw new Error('Permisos insuficientes');
      }
      
      return await next();
    };
  }
  
  private extractToken(context: any): string | null {
    // Extraer de headers, parámetros, etc.
    return context.params?.meta?.authToken || null;
  }
}
```

### 2. Validación y Sanitización Avanzada

```typescript
// src/security/validation.ts
import { z } from 'zod';

export class SecurityValidator {
  private static sqlInjectionPattern = /('|(\\x27)|(\\x2D)|(;)|(\\x3B)|(\\x00))/i;
  private static xssPattern = /<[^>]*script[^>]*>|javascript:|on\w+\s*=/i;
  private static pathTraversalPattern = /\.\.(\/|\\)/;
  
  static sanitizeInput(input: string): string {
    return input
      .replace(/[<>]/g, '') // Remover < y >
      .replace(/javascript:/gi, '') // Remover javascript:
      .replace(/on\w+\s*=/gi, '') // Remover event handlers
      .trim();
  }
  
  static validatePath(filePath: string): boolean {
    // Verificar path traversal
    if (this.pathTraversalPattern.test(filePath)) {
      throw new Error('Path traversal detectado');
    }
    
    // Verificar caracteres peligrosos
    const dangerousChars = /[<>:"|?*]/;
    if (dangerousChars.test(filePath)) {
      throw new Error('Caracteres peligrosos en path');
    }
    
    return true;
  }
  
  static validateSqlQuery(query: string): boolean {
    if (this.sqlInjectionPattern.test(query)) {
      throw new Error('Posible SQL injection detectada');
    }
    return true;
  }
  
  static validateHtml(html: string): boolean {
    if (this.xssPattern.test(html)) {
      throw new Error('Posible XSS detectado');
    }
    return true;
  }
  
  static createParameterValidator(schema: z.ZodSchema) {
    return (params: any) => {
      try {
        return schema.parse(params);
      } catch (error) {
        if (error instanceof z.ZodError) {
          const messages = error.errors.map(e => `${e.path.join('.')}: ${e.message}`);
          throw new Error(`Validación fallida: ${messages.join(', ')}`);
        }
        throw error;
      }
    };
  }
  
  static validateResourceUri(uri: string): boolean {
    try {
      new URL(uri);
      return true;
    } catch {
      // Si no es URL válida, verificar que sea path seguro
      this.validatePath(uri);
      return true;
    }
  }
}

// Validaciones específicas por dominio
export const FileOperationValidation = z.object({
  operation: z.enum(['read', 'write', 'delete', 'list']),
  path: z.string().refine(SecurityValidator.validatePath, 'Path inválido'),
  content: z.string().optional(),
});

export const DatabaseQueryValidation = z.object({
  query: z.string().refine(SecurityValidator.validateSqlQuery, 'Query inválida'),
  params: z.array(z.any()).optional(),
});

export const HttpRequestValidation = z.object({
  url: z.string().url('URL inválida'),
  method: z.enum(['GET', 'POST', 'PUT', 'DELETE', 'PATCH']),
  headers: z.record(z.string()).optional(),
  body: z.any().optional(),
});
```

## Monitoreo y Observabilidad

### 1. Sistema de Métricas Avanzado

```typescript
// src/monitoring/advanced-metrics.ts

interface MetricPoint {
  timestamp: number;
  value: number;
  labels?: Record<string, string>;
}

interface MetricSeries {
  name: string;
  points: MetricPoint[];
  maxPoints: number;
}

export class MetricsCollector {
  private metrics = new Map<string, MetricSeries>();
  private gauges = new Map<string, number>();
  private counters = new Map<string, number>();
  private histograms = new Map<string, number[]>();
  
  // Incrementar contador
  incrementCounter(name: string, value: number = 1, labels?: Record<string, string>): void {
    const key = this.createKey(name, labels);
    this.counters.set(key, (this.counters.get(key) || 0) + value);
    this.recordPoint(name, this.counters.get(key)!, labels);
  }
  
  // Establecer gauge
  setGauge(name: string, value: number, labels?: Record<string, string>): void {
    const key = this.createKey(name, labels);
    this.gauges.set(key, value);
    this.recordPoint(name, value, labels);
  }
  
  // Registrar tiempo de respuesta
  recordResponseTime(operation: string, duration: number, labels?: Record<string, string>): void {
    const histogramKey = this.createKey(`${operation}_response_time`, labels);
    if (!this.histograms.has(histogramKey)) {
      this.histograms.set(histogramKey, []);
    }
    
    const histogram = this.histograms.get(histogramKey)!;
    histogram.push(duration);
    
    // Mantener solo las últimas 1000 mediciones
    if (histogram.length > 1000) {
      histogram.shift();
    }
    
    this.recordPoint(`${operation}_response_time`, duration, labels);
  }
  
  // Obtener estadísticas de histograma
  getHistogramStats(name: string, labels?: Record<string, string>): {
    count: number;
    min: number;
    max: number;
    avg: number;
    p50: number;
    p95: number;
    p99: number;
  } {
    const key = this.createKey(name, labels);
    const values = this.histograms.get(key) || [];
    
    if (values.length === 0) {
      return { count: 0, min: 0, max: 0, avg: 0, p50: 0, p95: 0, p99: 0 };
    }
    
    const sorted = values.slice().sort((a, b) => a - b);
    const count = sorted.length;
    const sum = sorted.reduce((a, b) => a + b, 0);
    
    return {
      count,
      min: sorted[0],
      max: sorted[count - 1],
      avg: sum / count,
      p50: this.percentile(sorted, 0.5),
      p95: this.percentile(sorted, 0.95),
      p99: this.percentile(sorted, 0.99),
    };
  }
  
  // Obtener todas las métricas
  getAllMetrics(): {
    counters: Record<string, number>;
    gauges: Record<string, number>;
    histograms: Record<string, any>;
    timeSeries: Record<string, MetricPoint[]>;
  } {
    const histogramStats: Record<string, any> = {};
    for (const [key, values] of this.histograms.entries()) {
      histogramStats[key] = this.getHistogramStats(key);
    }
    
    const timeSeries: Record<string, MetricPoint[]> = {};
    for (const [name, series] of this.metrics.entries()) {
      timeSeries[name] = series.points;
    }
    
    return {
      counters: Object.fromEntries(this.counters),
      gauges: Object.fromEntries(this.gauges),
      histograms: histogramStats,
      timeSeries,
    };
  }
  
  private createKey(name: string, labels?: Record<string, string>): string {
    if (!labels || Object.keys(labels).length === 0) {
      return name;
    }
    
    const labelStr = Object.entries(labels)
      .sort(([a], [b]) => a.localeCompare(b))
      .map(([k, v]) => `${k}=${v}`)
      .join(',');
    
    return `${name}{${labelStr}}`;
  }
  
  private recordPoint(name: string, value: number, labels?: Record<string, string>): void {
    if (!this.metrics.has(name)) {
      this.metrics.set(name, {
        name,
        points: [],
        maxPoints: 1000,
      });
    }
    
    const series = this.metrics.get(name)!;
    series.points.push({
      timestamp: Date.now(),
      value,
      labels,
    });
    
    // Mantener solo los últimos N puntos
    if (series.points.length > series.maxPoints) {
      series.points.shift();
    }
  }
  
  private percentile(sorted: number[], p: number): number {
    const index = (sorted.length - 1) * p;
    const lower = Math.floor(index);
    const upper = Math.ceil(index);
    const weight = index % 1;
    
    if (lower === upper) {
      return sorted[lower];
    }
    
    return sorted[lower] * (1 - weight) + sorted[upper] * weight;
  }
}

// Decorador para métricas automáticas
export function withMetrics(metricName: string) {
  return function (target: any, propertyName: string, descriptor: PropertyDescriptor) {
    const method = descriptor.value;
    
    descriptor.value = async function (...args: any[]) {
      const startTime = Date.now();
      const metrics = this.metricsCollector as MetricsCollector;
      
      try {
        metrics.incrementCounter(`${metricName}_calls`);
        const result = await method.apply(this, args);
        
        const duration = Date.now() - startTime;
        metrics.recordResponseTime(metricName, duration);
        metrics.incrementCounter(`${metricName}_success`);
        
        return result;
      } catch (error) {
        const duration = Date.now() - startTime;
        metrics.recordResponseTime(metricName, duration);
        metrics.incrementCounter(`${metricName}_errors`);
        throw error;
      }
    };
    
    return descriptor;
  };
}
```

### 2. Sistema de Alertas

```typescript
// src/monitoring/alerting.ts

interface AlertRule {
  id: string;
  name: string;
  metric: string;
  condition: 'greater_than' | 'less_than' | 'equals' | 'not_equals';
  threshold: number;
  duration: number; // ms
  severity: 'low' | 'medium' | 'high' | 'critical';
  enabled: boolean;
}

interface Alert {
  id: string;
  ruleId: string;
  metric: string;
  value: number;
  threshold: number;
  severity: string;
  timestamp: number;
  resolved?: number;
}

export class AlertManager {
  private rules = new Map<string, AlertRule>();
  private activeAlerts = new Map<string, Alert>();
  private alertHistory: Alert[] = [];
  private checkInterval: NodeJS.Timeout;
  
  constructor(
    private metricsCollector: MetricsCollector,
    private notificationHandlers: Map<string, (alert: Alert) => Promise<void>>
  ) {
    this.checkInterval = setInterval(() => this.checkAlerts(), 30000); // Check cada 30s
  }
  
  addRule(rule: AlertRule): void {
    this.rules.set(rule.id, rule);
  }
  
  removeRule(ruleId: string): void {
    this.rules.delete(ruleId);
    
    // Resolver alertas activas de esta regla
    for (const [alertId, alert] of this.activeAlerts.entries()) {
      if (alert.ruleId === ruleId) {
        this.resolveAlert(alertId);
      }
    }
  }
  
  private async checkAlerts(): Promise<void> {
    const metrics = this.metricsCollector.getAllMetrics();
    
    for (const rule of this.rules.values()) {
      if (!rule.enabled) continue;
      
      await this.evaluateRule(rule, metrics);
    }
  }
  
  private async evaluateRule(rule: AlertRule, metrics: any): Promise<void> {
    let currentValue: number | undefined;
    
    // Obtener valor actual de la métrica
    if (metrics.counters[rule.metric] !== undefined) {
      currentValue = metrics.counters[rule.metric];
    } else if (metrics.gauges[rule.metric] !== undefined) {
      currentValue = metrics.gauges[rule.metric];
    } else if (metrics.histograms[rule.metric]) {
      currentValue = metrics.histograms[rule.metric].avg;
    }
    
    if (currentValue === undefined) return;
    
    const isTriggered = this.evaluateCondition(
      currentValue,
      rule.condition,
      rule.threshold
    );
    
    const existingAlert = Array.from(this.activeAlerts.values())
      .find(alert => alert.ruleId === rule.id);
    
    if (isTriggered && !existingAlert) {
      // Crear nueva alerta
      await this.createAlert(rule, currentValue);
    } else if (!isTriggered && existingAlert) {
      // Resolver alerta existente
      this.resolveAlert(existingAlert.id);
    }
  }
  
  private evaluateCondition(value: number, condition: string, threshold: number): boolean {
    switch (condition) {
      case 'greater_than':
        return value > threshold;
      case 'less_than':
        return value < threshold;
      case 'equals':
        return value === threshold;
      case 'not_equals':
        return value !== threshold;
      default:
        return false;
    }
  }
  
  private async createAlert(rule: AlertRule, value: number): Promise<void> {
    const alert: Alert = {
      id: `alert_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
      ruleId: rule.id,
      metric: rule.metric,
      value,
      threshold: rule.threshold,
      severity: rule.severity,
      timestamp: Date.now(),
    };
    
    this.activeAlerts.set(alert.id, alert);
    this.alertHistory.push(alert);
    
    // Enviar notificaciones
    await this.sendNotifications(alert);
  }
  
  private resolveAlert(alertId: string): void {
    const alert = this.activeAlerts.get(alertId);
    if (alert) {
      alert.resolved = Date.now();
      this.activeAlerts.delete(alertId);
      
      // Actualizar en historial
      const historyIndex = this.alertHistory.findIndex(a => a.id === alertId);
      if (historyIndex >= 0) {
        this.alertHistory[historyIndex] = alert;
      }
    }
  }
  
  private async sendNotifications(alert: Alert): Promise<void> {
    for (const [name, handler] of this.notificationHandlers.entries()) {
      try {
        await handler(alert);
      } catch (error) {
        console.error(`Error sending ${name} notification:`, error);
      }
    }
  }
  
  getActiveAlerts(): Alert[] {
    return Array.from(this.activeAlerts.values());
  }
  
  getAlertHistory(limit: number = 100): Alert[] {
    return this.alertHistory.slice(-limit);
  }
  
  destroy(): void {
    if (this.checkInterval) {
      clearInterval(this.checkInterval);
    }
  }
}

// Manejadores de notificación
export const emailNotificationHandler = async (alert: Alert): Promise<void> => {
  // Implementar envío de email
  console.log(`📧 Email alert: ${alert.metric} = ${alert.value} (threshold: ${alert.threshold})`);
};

export const slackNotificationHandler = async (alert: Alert): Promise<void> => {
  // Implementar notificación a Slack
  const emoji = {
    low: '🟡',
    medium: '🟠', 
    high: '🔴',
    critical: '🚨',
  }[alert.severity] || '⚠️';
  
  console.log(`${emoji} Slack alert: ${alert.metric} = ${alert.value} (threshold: ${alert.threshold})`);
};
```

## Deployment en Producción

### 1. Configuración de Producción

```yaml
# docker-compose.prod.yml
version: '3.8'

services:
  mcp-server:
    build:
      context: .
      dockerfile: Dockerfile.prod
    ports:
      - "3000:3000"
    environment:
      NODE_ENV: production
      LOG_LEVEL: info
      METRICS_ENABLED: "true"
      ALERT_WEBHOOKS: "${ALERT_WEBHOOKS}"
    volumes:
      - ./config/production.json:/app/config/production.json:ro
      - logs:/app/logs
    deploy:
      replicas: 3
      resources:
        limits:
          cpus: '1.0'
          memory: 512M
        reservations:
          cpus: '0.5'
          memory: 256M
      restart_policy:
        condition: on-failure
        delay: 5s
        max_attempts: 3
    healthcheck:
      test: ["CMD", "node", "healthcheck.js"]
      interval: 30s
      timeout: 10s
      retries: 3
      start_period: 60s
    
  nginx:
    image: nginx:alpine
    ports:
      - "80:80"
      - "443:443"
    volumes:
      - ./nginx.conf:/etc/nginx/nginx.conf:ro
      - ./ssl:/etc/nginx/ssl:ro
      - logs:/var/log/nginx
    depends_on:
      - mcp-server
    
  prometheus:
    image: prom/prometheus:latest
    ports:
      - "9090:9090"
    volumes:
      - ./prometheus.yml:/etc/prometheus/prometheus.yml:ro
      - prometheus_data:/prometheus
    command:
      - '--config.file=/etc/prometheus/prometheus.yml'
      - '--storage.tsdb.path=/prometheus'
      - '--web.console.libraries=/etc/prometheus/console_libraries'
      - '--web.console.templates=/etc/prometheus/consoles'
      - '--storage.tsdb.retention.time=200h'
      - '--web.enable-lifecycle'
    
  grafana:
    image: grafana/grafana:latest
    ports:
      - "3001:3000"
    environment:
      GF_SECURITY_ADMIN_PASSWORD: "${GRAFANA_PASSWORD}"
    volumes:
      - grafana_data:/var/lib/grafana
      - ./grafana/dashboards:/etc/grafana/provisioning/dashboards:ro
      - ./grafana/datasources:/etc/grafana/provisioning/datasources:ro

volumes:
  logs:
  prometheus_data:
  grafana_data:
```

### 2. Script de Deployment

```bash
#!/bin/bash
# deploy.sh

set -e

ENVIRONMENT=${1:-production}
VERSION=${2:-latest}

echo "🚀 Deploying MCP Server to $ENVIRONMENT..."

# Verificar prerrequisitos
command -v docker >/dev/null 2>&1 || { echo "Docker no está instalado" >&2; exit 1; }
command -v docker-compose >/dev/null 2>&1 || { echo "Docker Compose no está instalado" >&2; exit 1; }

# Crear backup si es producción
if [ "$ENVIRONMENT" = "production" ]; then
    echo "📦 Creando backup..."
    ./scripts/backup.sh
fi

# Build de la imagen
echo "🔨 Construyendo imagen..."
docker build -t mcp-server:$VERSION .

# Tag para registry si es necesario
if [ -n "$DOCKER_REGISTRY" ]; then
    docker tag mcp-server:$VERSION $DOCKER_REGISTRY/mcp-server:$VERSION
    docker push $DOCKER_REGISTRY/mcp-server:$VERSION
fi

# Deploy con docker-compose
echo "🚢 Iniciando deployment..."
export VERSION=$VERSION
docker-compose -f docker-compose.$ENVIRONMENT.yml down --remove-orphans
docker-compose -f docker-compose.$ENVIRONMENT.yml up -d

# Verificar salud de los servicios
echo "🏥 Verificando salud de los servicios..."
sleep 30

for service in mcp-server nginx prometheus grafana; do
    if docker-compose -f docker-compose.$ENVIRONMENT.yml ps $service | grep -q "Up"; then
        echo "✅ $service está funcionando"
    else
        echo "❌ $service falló al iniciar"
        docker-compose -f docker-compose.$ENVIRONMENT.yml logs $service
        exit 1
    fi
done

echo "✅ Deployment completado exitosamente"

# Mostrar URLs de servicios
echo ""
echo "📍 URLs de servicios:"
echo "   MCP Server: http://localhost:3000"
echo "   Prometheus: http://localhost:9090"
echo "   Grafana: http://localhost:3001"
echo ""
echo "🔍 Para ver logs: docker-compose -f docker-compose.$ENVIRONMENT.yml logs -f"
```

## Conclusión

Este roadmap completo te ha guiado desde los conceptos básicos de MCP hasta la implementación de servidores de nivel de producción. Has aprendido:

### Fundamentos
- ✅ Qué es MCP y por qué es importante
- ✅ Arquitectura y protocolos básicos
- ✅ Configuración del entorno de desarrollo

### Desarrollo
- ✅ Creación de tu primer servidor MCP
- ✅ Implementación de Tools, Resources y Prompts
- ✅ Características avanzadas como Sampling y Roots

### Producción
- ✅ Integración con múltiples clientes
- ✅ Patrones de diseño y mejores prácticas
- ✅ Seguridad, monitoreo y deployment

### Próximos Pasos

1. **Práctica**: Implementa un servidor MCP para tu dominio específico
2. **Contribución**: Participa en la comunidad MCP
3. **Innovación**: Explora nuevos casos de uso y patrones
4. **Escalamiento**: Implementa soluciones de nivel empresarial

### Recursos Adicionales

- [Documentación Oficial MCP](https://modelcontextprotocol.io)
- [Especificación del Protocolo](https://spec.modelcontextprotocol.io) 
- [Repositorio de Ejemplos](https://github.com/modelcontextprotocol/examples)
- [Comunidad en Discord](https://discord.gg/mcp)

¡Felicitaciones por completar el roadmap completo para aprender MCP Server! 🎉