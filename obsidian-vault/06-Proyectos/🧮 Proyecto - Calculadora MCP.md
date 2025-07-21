# 🧮 Proyecto: Calculadora MCP

> [!info] **Información del Proyecto**
> - **Dificultad:** Principiante
> - **Tiempo estimado:** 4-6 horas
> - **Prerrequisitos:** [[🚀 04 - Tu Primer Servidor MCP|Capítulo 4 completado]]
> - **Tecnologías:** TypeScript, Node.js, MCP SDK

#proyecto-inicial #calculadora #principiante
**Tipo:** proyecto
**Dificultad:** Principiante  
**Tecnologías:** TypeScript, Node.js, MCP SDK
**Completado:** false

---

## 🎯 Objetivos del Proyecto

Al completar este proyecto podrás:
- [x] Crear un servidor MCP completamente funcional
- [x] Implementar múltiples Tools matemáticas
- [x] Proporcionar Resources informativos
- [x] Diseñar Prompts para asistencia matemática
- [x] Manejar errores y validaciones robustas
- [x] Probar e integrar con Claude Desktop

## 📋 Especificaciones Funcionales

### 🛠️ Tools a Implementar

#### 1. `calculate` - Operaciones Básicas
```typescript
interface CalculateParams {
  operation: 'add' | 'subtract' | 'multiply' | 'divide';
  a: number;
  b: number;
}
```

#### 2. `advanced_math` - Matemáticas Avanzadas
```typescript
interface AdvancedMathParams {
  operation: 'power' | 'sqrt' | 'log' | 'sin' | 'cos' | 'tan';
  value: number;
  base?: number; // Para logaritmos y potencias
}
```

#### 3. `convert_units` - Conversión de Unidades
```typescript
interface ConvertParams {
  value: number;
  from: string;
  to: string;
  category: 'length' | 'weight' | 'temperature' | 'area' | 'volume';
}
```

#### 4. `solve_equation` - Resolver Ecuaciones Simples
```typescript
interface EquationParams {
  equation: string; // ej: "2x + 5 = 15"
  variable?: string; // default: 'x'
}
```

### 📁 Resources a Proporcionar

#### 1. `calculator://constants` - Constantes Matemáticas
```json
{
  "PI": 3.14159265359,
  "E": 2.71828182846,
  "GOLDEN_RATIO": 1.61803398875,
  "SQRT_2": 1.41421356237
}
```

#### 2. `calculator://operations` - Lista de Operaciones
```json
{
  "basic": ["add", "subtract", "multiply", "divide"],
  "advanced": ["power", "sqrt", "log", "sin", "cos", "tan"],
  "conversions": ["length", "weight", "temperature"]
}
```

#### 3. `calculator://history` - Historial de Cálculos
```json
[
  {
    "timestamp": "2024-01-01T10:00:00Z",
    "operation": "calculate",
    "params": {"operation": "add", "a": 5, "b": 3},
    "result": 8
  }
]
```

### 💬 Prompts a Crear

#### 1. `math_tutor` - Tutor de Matemáticas
```typescript
interface MathTutorArgs {
  topic: string;
  level: 'elementary' | 'middle' | 'high' | 'college';
  examples: boolean;
}
```

#### 2. `solve_problem` - Resolver Problemas
```typescript
interface SolveProblemArgs {
  problem: string;
  step_by_step: boolean;
}
```

#### 3. `explain_concept` - Explicar Conceptos
```typescript
interface ExplainConceptArgs {
  concept: string;
  use_examples: boolean;
  difficulty: 'beginner' | 'intermediate' | 'advanced';
}
```

## 🏗️ Arquitectura del Proyecto

```
calculadora-mcp/
├── src/
│   ├── index.ts              # Punto de entrada
│   ├── server.ts             # Configuración del servidor
│   ├── tools/
│   │   ├── basic-math.ts     # Operaciones básicas
│   │   ├── advanced-math.ts  # Matemáticas avanzadas
│   │   ├── unit-converter.ts # Conversión de unidades
│   │   └── equation-solver.ts # Resolver ecuaciones
│   ├── resources/
│   │   ├── constants.ts      # Constantes matemáticas
│   │   ├── operations.ts     # Lista de operaciones
│   │   └── history.ts        # Historial de cálculos
│   ├── prompts/
│   │   └── math-prompts.ts   # Prompts matemáticos
│   ├── utils/
│   │   ├── validation.ts     # Validación de entrada
│   │   ├── math-utils.ts     # Utilidades matemáticas
│   │   └── error-handler.ts  # Manejo de errores
│   └── types/
│       └── index.ts          # Definiciones de tipos
├── tests/
│   ├── tools/
│   ├── resources/
│   └── integration/
├── dist/                     # Código compilado
├── package.json
├── tsconfig.json
└── README.md
```

## 🚀 Implementación Paso a Paso

### Paso 1: Configuración Inicial

#### package.json
```json
{
  "name": "calculadora-mcp",
  "version": "1.0.0",
  "description": "Servidor MCP para operaciones matemáticas",
  "main": "dist/index.js",
  "type": "module",
  "scripts": {
    "build": "tsc",
    "start": "node dist/index.js",
    "dev": "tsx watch src/index.ts",
    "test": "jest"
  },
  "dependencies": {
    "@modelcontextprotocol/sdk": "^1.0.0"
  },
  "devDependencies": {
    "@types/node": "^20.0.0",
    "tsx": "^4.0.0",
    "typescript": "^5.0.0"
  }
}
```

#### tsconfig.json
```json
{
  "compilerOptions": {
    "target": "ES2022",
    "module": "NodeNext",
    "moduleResolution": "NodeNext",
    "lib": ["ES2022"],
    "outDir": "./dist",
    "rootDir": "./src",
    "strict": true,
    "esModuleInterop": true,
    "skipLibCheck": true,
    "forceConsistentCasingInFileNames": true
  },
  "include": ["src/**/*"],
  "exclude": ["node_modules", "dist"]
}
```

### Paso 2: Servidor Base

#### src/index.ts
```typescript
#!/usr/bin/env node
import { Server } from '@modelcontextprotocol/sdk/server/index.js';
import { StdioServerTransport } from '@modelcontextprotocol/sdk/server/stdio.js';
import { setupHandlers } from './server.js';

const server = new Server(
  {
    name: 'calculadora-mcp',
    version: '1.0.0',
  },
  {
    capabilities: {
      tools: {},
      resources: { subscribe: false, listChanged: false },
      prompts: {},
    },
  }
);

// Configurar manejadores
setupHandlers(server);

// Iniciar servidor
async function main() {
  const transport = new StdioServerTransport();
  await server.connect(transport);
  console.error('🧮 Calculadora MCP iniciada');
}

// Manejo de señales
process.on('SIGINT', async () => {
  await server.close();
  process.exit(0);
});

main().catch(console.error);
```

### Paso 3: Implementar Tools Básicas

#### src/tools/basic-math.ts
```typescript
import { z } from 'zod';

export const BasicMathSchema = z.object({
  operation: z.enum(['add', 'subtract', 'multiply', 'divide']),
  a: z.number(),
  b: z.number(),
});

export type BasicMathParams = z.infer<typeof BasicMathSchema>;

export class BasicMathCalculator {
  static calculate(params: BasicMathParams): number {
    const { operation, a, b } = params;
    
    switch (operation) {
      case 'add':
        return a + b;
      case 'subtract':
        return a - b;
      case 'multiply':
        return a * b;
      case 'divide':
        if (b === 0) {
          throw new Error('División por cero no permitida');
        }
        return a / b;
      default:
        throw new Error(`Operación no soportada: ${operation}`);
    }
  }
  
  static formatResult(operation: string, a: number, b: number, result: number): string {
    const symbols = {
      add: '+',
      subtract: '-',
      multiply: '×',
      divide: '÷'
    };
    
    return `${a} ${symbols[operation]} ${b} = ${result}`;
  }
}

export const basicMathTool = {
  name: 'calculate',
  description: 'Realiza operaciones matemáticas básicas (+, -, ×, ÷)',
  inputSchema: {
    type: 'object',
    properties: {
      operation: {
        type: 'string',
        enum: ['add', 'subtract', 'multiply', 'divide'],
        description: 'Operación a realizar',
      },
      a: {
        type: 'number',
        description: 'Primer número',
      },
      b: {
        type: 'number',
        description: 'Segundo número',
      },
    },
    required: ['operation', 'a', 'b'],
  },
};
```

### Paso 4: Tools Avanzadas

#### src/tools/advanced-math.ts
```typescript
import { z } from 'zod';

export const AdvancedMathSchema = z.object({
  operation: z.enum(['power', 'sqrt', 'log', 'sin', 'cos', 'tan', 'abs', 'ceil', 'floor']),
  value: z.number(),
  base: z.number().optional(),
});

export class AdvancedMathCalculator {
  static calculate(params: z.infer<typeof AdvancedMathSchema>): number {
    const { operation, value, base } = params;
    
    switch (operation) {
      case 'power':
        if (base === undefined) {
          throw new Error('Base requerida para operación power');
        }
        return Math.pow(value, base);
      case 'sqrt':
        if (value < 0) {
          throw new Error('No se puede calcular raíz cuadrada de número negativo');
        }
        return Math.sqrt(value);
      case 'log':
        if (value <= 0) {
          throw new Error('Logaritmo solo definido para números positivos');
        }
        return base ? Math.log(value) / Math.log(base) : Math.log(value);
      case 'sin':
        return Math.sin(value);
      case 'cos':
        return Math.cos(value);
      case 'tan':
        return Math.tan(value);
      case 'abs':
        return Math.abs(value);
      case 'ceil':
        return Math.ceil(value);
      case 'floor':
        return Math.floor(value);
      default:
        throw new Error(`Operación no soportada: ${operation}`);
    }
  }
}
```

### Paso 5: Sistema de Resources

#### src/resources/history.ts
```typescript
interface CalculationEntry {
  id: string;
  timestamp: string;
  operation: string;
  params: any;
  result: number;
}

export class CalculationHistory {
  private static history: CalculationEntry[] = [];
  private static maxEntries = 100;
  
  static addEntry(operation: string, params: any, result: number): void {
    const entry: CalculationEntry = {
      id: `calc_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
      timestamp: new Date().toISOString(),
      operation,
      params,
      result,
    };
    
    this.history.unshift(entry);
    
    // Mantener solo las últimas N entradas
    if (this.history.length > this.maxEntries) {
      this.history = this.history.slice(0, this.maxEntries);
    }
  }
  
  static getHistory(limit?: number): CalculationEntry[] {
    return limit ? this.history.slice(0, limit) : this.history;
  }
  
  static getStats(): {
    totalCalculations: number;
    operationCounts: Record<string, number>;
    lastCalculation?: string;
  } {
    const operationCounts: Record<string, number> = {};
    
    for (const entry of this.history) {
      operationCounts[entry.operation] = (operationCounts[entry.operation] || 0) + 1;
    }
    
    return {
      totalCalculations: this.history.length,
      operationCounts,
      lastCalculation: this.history[0]?.timestamp,
    };
  }
  
  static clear(): void {
    this.history = [];
  }
}
```

### Paso 6: Sistema de Prompts

#### src/prompts/math-prompts.ts
```typescript
export const mathPrompts = [
  {
    name: 'math_tutor',
    description: 'Actúa como un tutor de matemáticas personalizado',
    arguments: [
      {
        name: 'topic',
        description: 'Tema matemático a explicar',
        required: true,
      },
      {
        name: 'level',
        description: 'Nivel educativo del estudiante',
        required: false,
      },
      {
        name: 'examples',
        description: 'Incluir ejemplos prácticos',
        required: false,
      },
    ],
  },
  {
    name: 'solve_problem',
    description: 'Ayuda a resolver un problema matemático paso a paso',
    arguments: [
      {
        name: 'problem',
        description: 'Descripción del problema matemático',
        required: true,
      },
      {
        name: 'step_by_step',
        description: 'Mostrar resolución paso a paso',
        required: false,
      },
    ],
  },
];

export function generateMathTutorPrompt(args: any): any {
  const { topic, level = 'intermediate', examples = 'true' } = args;
  
  return {
    messages: [
      {
        role: 'user',
        content: {
          type: 'text',
          text: `Actúa como un tutor de matemáticas experto. Explica el tema "${topic}" para un estudiante de nivel ${level}.
          
          ${examples === 'true' ? 'Incluye ejemplos prácticos y ejercicios.' : ''}
          
          Tu explicación debe ser:
          1. Clara y didáctica
          2. Apropiada para el nivel del estudiante
          3. Con ejemplos relevantes
          4. Que motive al aprendizaje
          
          Si es necesario realizar cálculos, usa las herramientas de calculadora disponibles.`,
        },
      },
    ],
  };
}

export function generateSolveProblemPrompt(args: any): any {
  const { problem, step_by_step = 'true' } = args;
  
  return {
    messages: [
      {
        role: 'user',
        content: {
          type: 'text',
          text: `Ayúdame a resolver este problema matemático: "${problem}"
          
          ${step_by_step === 'true' ? 
            'Por favor, muestra la resolución paso a paso, explicando cada etapa del proceso.' : 
            'Proporciona la solución directa.'}
          
          Usa las herramientas de calculadora disponibles para realizar los cálculos necesarios.`,
        },
      },
    ],
  };
}
```

### Paso 7: Testing

#### tests/tools/basic-math.test.ts
```typescript
import { BasicMathCalculator, BasicMathSchema } from '../../src/tools/basic-math.js';

describe('BasicMathCalculator', () => {
  test('suma correctamente', () => {
    const result = BasicMathCalculator.calculate({
      operation: 'add',
      a: 5,
      b: 3,
    });
    expect(result).toBe(8);
  });
  
  test('maneja división por cero', () => {
    expect(() => {
      BasicMathCalculator.calculate({
        operation: 'divide',
        a: 10,
        b: 0,
      });
    }).toThrow('División por cero no permitida');
  });
  
  test('valida entrada con schema', () => {
    expect(() => {
      BasicMathSchema.parse({
        operation: 'invalid',
        a: 5,
        b: 3,
      });
    }).toThrow();
  });
});
```

## 🧪 Plan de Testing

### Tests Unitarios
- [ ] Operaciones matemáticas básicas
- [ ] Operaciones matemáticas avanzadas
- [ ] Conversión de unidades
- [ ] Validación de esquemas
- [ ] Manejo de errores

### Tests de Integración
- [ ] Servidor MCP completo
- [ ] Interacción entre Tools y Resources
- [ ] Prompts con herramientas
- [ ] Historial de cálculos

### Tests Manuales
- [ ] Integración con Claude Desktop
- [ ] Pruebas de usabilidad
- [ ] Casos edge

## 📦 Deployment

### Configuración para Claude Desktop
```json
{
  "mcpServers": {
    "calculadora": {
      "command": "node",
      "args": ["/ruta/completa/a/calculadora-mcp/dist/index.js"],
      "env": {
        "NODE_ENV": "production"
      }
    }
  }
}
```

### Script de Instalación
```bash
#!/bin/bash
echo "🧮 Instalando Calculadora MCP..."

# Construir proyecto
npm run build

# Crear enlace simbólico
ln -sf $(pwd)/dist/index.js /usr/local/bin/calculadora-mcp

echo "✅ Instalación completada"
echo "Configura Claude Desktop con el path: /usr/local/bin/calculadora-mcp"
```

## 🎯 Criterios de Éxito

### Funcionalidad Básica
- [ ] Todas las operaciones matemáticas funcionan correctamente
- [ ] Manejo robusto de errores (división por cero, números inválidos)
- [ ] Resources proporcionan información útil
- [ ] Prompts generan conversaciones educativas

### Calidad de Código
- [ ] Tests unitarios con >90% cobertura
- [ ] Validación de entrada robusta
- [ ] Documentación completa en código
- [ ] Manejo de errores consistente

### Integración
- [ ] Funciona perfectamente con Claude Desktop
- [ ] Prompts generan respuestas útiles
- [ ] Historial se mantiene correctamente
- [ ] Performance aceptable (<100ms por operación)

## 🎉 Extensiones Futuras

### Características Adicionales
- [ ] **Gráficos:** Generar gráficos de funciones
- [ ] **Estadísticas:** Operaciones estadísticas básicas
- [ ] **Matrices:** Operaciones con matrices
- [ ] **Simbolismo:** Álgebra simbólica básica
- [ ] **Base de Datos:** Guardar cálculos en SQLite
- [ ] **Configuración:** Precisión decimal configurable

### Integraciones
- [ ] **API Externa:** Integrar con WolframAlpha
- [ ] **Export:** Exportar historial a CSV/JSON
- [ ] **Plots:** Generar gráficos con matplotlib
- [ ] **LaTeX:** Renderizar ecuaciones en LaTeX

---

## ✅ Checklist de Completación

### Implementación
- [ ] Configuración inicial del proyecto
- [ ] Servidor MCP base
- [ ] Tool de operaciones básicas
- [ ] Tool de matemáticas avanzadas
- [ ] Tool de conversión de unidades
- [ ] Sistema de Resources
- [ ] Sistema de Prompts
- [ ] Manejo de errores

### Testing
- [ ] Tests unitarios para todas las tools
- [ ] Tests de integración
- [ ] Testing manual con Claude Desktop

### Documentación
- [ ] README.md completo
- [ ] Comentarios en el código
- [ ] Documentación de APIs

### Deployment
- [ ] Build de producción
- [ ] Integración con Claude Desktop
- [ ] Script de instalación

---

## 🔄 Próximo Proyecto

Una vez completada la calculadora, continúa con:

[[📂 Proyecto - Gestor de Archivos|➡️ Proyecto 2: Gestor de Archivos MCP]]

---

**Tags relacionados:** #proyecto #calculadora #matematicas #tools #resources #prompts