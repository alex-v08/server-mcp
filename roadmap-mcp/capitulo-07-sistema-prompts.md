# Capítulo 7: Sistema de Prompts

## Conceptos Fundamentales de Prompts

### ¿Qué son los Prompts en MCP?

Los Prompts son plantillas reutilizables que definen interacciones estructuradas entre el usuario y el modelo. Permiten crear flujos de conversación predefinidos con parámetros dinámicos.

### Características de los Prompts

- **Reutilizables**: Se pueden usar múltiples veces con diferentes parámetros
- **Parametrizados**: Aceptan argumentos para personalizar el comportamiento
- **Estructurados**: Definen secuencias de mensajes para guiar la conversación
- **Contextuales**: Pueden incluir referencias a herramientas y recursos

## Estructura Básica de Prompts

### 1. Definición Simple

```typescript
// src/prompts/basic-prompts.ts
import { Prompt, PromptMessage } from '@modelcontextprotocol/sdk/types.js';

export const basicPrompts: Prompt[] = [
  {
    name: 'code_review',
    description: 'Revisa código y proporciona feedback constructivo',
    arguments: [
      {
        name: 'code',
        description: 'El código a revisar',
        required: true,
      },
      {
        name: 'language',
        description: 'Lenguaje de programación',
        required: false,
      },
      {
        name: 'focus',
        description: 'Área específica de enfoque (performance, security, style)',
        required: false,
      },
    ],
  },
  {
    name: 'explain_concept',
    description: 'Explica un concepto técnico de manera didáctica',
    arguments: [
      {
        name: 'concept',
        description: 'El concepto a explicar',
        required: true,
      },
      {
        name: 'level',
        description: 'Nivel de audiencia (beginner, intermediate, advanced)',
        required: false,
      },
      {
        name: 'examples',
        description: 'Incluir ejemplos prácticos',
        required: false,
      },
    ],
  },
];
```

### 2. Generación de Mensajes

```typescript
// src/handlers/prompts.ts
export class PromptManager {
  private prompts = new Map<string, Prompt>();
  
  constructor() {
    this.registerPrompts();
  }
  
  registerPrompts(): void {
    for (const prompt of basicPrompts) {
      this.prompts.set(prompt.name, prompt);
    }
  }
  
  async listPrompts(): Promise<{ prompts: Prompt[] }> {
    return {
      prompts: Array.from(this.prompts.values()),
    };
  }
  
  async getPrompt(name: string, arguments_: Record<string, any>): Promise<{ messages: PromptMessage[] }> {
    const prompt = this.prompts.get(name);
    if (!prompt) {
      throw new Error(`Prompt no encontrado: ${name}`);
    }
    
    // Validar argumentos requeridos
    this.validateArguments(prompt, arguments_);
    
    // Generar mensajes según el prompt
    return this.generateMessages(prompt, arguments_);
  }
  
  private validateArguments(prompt: Prompt, args: Record<string, any>): void {
    const requiredArgs = prompt.arguments?.filter(arg => arg.required) || [];
    
    for (const arg of requiredArgs) {
      if (!(arg.name in args) || args[arg.name] === undefined || args[arg.name] === '') {
        throw new Error(`Argumento requerido faltante: ${arg.name}`);
      }
    }
  }
  
  private async generateMessages(prompt: Prompt, args: Record<string, any>): Promise<{ messages: PromptMessage[] }> {
    switch (prompt.name) {
      case 'code_review':
        return this.generateCodeReviewMessages(args);
      case 'explain_concept':
        return this.generateExplainConceptMessages(args);
      default:
        throw new Error(`Generador no implementado para: ${prompt.name}`);
    }
  }
  
  private async generateCodeReviewMessages(args: Record<string, any>): Promise<{ messages: PromptMessage[] }> {
    const { code, language = 'auto-detect', focus = 'general' } = args;
    
    const messages: PromptMessage[] = [
      {
        role: 'user',
        content: {
          type: 'text',
          text: `Por favor, revisa el siguiente código ${language !== 'auto-detect' ? `en ${language}` : ''}. 
          ${focus !== 'general' ? `Enfócate especialmente en: ${focus}.` : ''}
          
          \`\`\`${language !== 'auto-detect' ? language : ''}
          ${code}
          \`\`\`
          
          Proporciona:
          1. Problemas identificados
          2. Sugerencias de mejora
          3. Mejores prácticas aplicables
          4. Código mejorado si es necesario`,
        },
      },
    ];
    
    return { messages };
  }
  
  private async generateExplainConceptMessages(args: Record<string, any>): Promise<{ messages: PromptMessage[] }> {
    const { concept, level = 'intermediate', examples = 'true' } = args;
    
    const audienceMap = {
      beginner: 'principiante con términos simples y analogías',
      intermediate: 'persona con conocimiento técnico básico',
      advanced: 'desarrollador experimentado con detalles técnicos profundos',
    };
    
    const audience = audienceMap[level as keyof typeof audienceMap] || audienceMap.intermediate;
    
    const messages: PromptMessage[] = [
      {
        role: 'user',
        content: {
          type: 'text',
          text: `Explica el concepto "${concept}" para una ${audience}.
          
          Tu explicación debe incluir:
          1. Definición clara y concisa
          2. ¿Por qué es importante?
          3. ¿Cuándo y cómo se usa?
          ${examples === 'true' ? '4. Ejemplos prácticos y casos de uso' : ''}
          ${level === 'advanced' ? '5. Consideraciones técnicas avanzadas' : ''}
          
          Mantén un tono educativo y accesible.`,
        },
      },
    ];
    
    return { messages };
  }
}
```

## Prompts Dinámicos con Contexto

### 1. Prompts que Usan Recursos

```typescript
// src/prompts/context-aware-prompts.ts
export class ContextAwarePromptManager extends PromptManager {
  constructor(private resourceManager: ResourceManager) {
    super();
    this.registerContextualPrompts();
  }
  
  private registerContextualPrompts(): void {
    const contextualPrompts: Prompt[] = [
      {
        name: 'analyze_project',
        description: 'Analiza la estructura y código de un proyecto',
        arguments: [
          {
            name: 'projectPath',
            description: 'Ruta del proyecto a analizar',
            required: true,
          },
          {
            name: 'analysisType',
            description: 'Tipo de análisis (architecture, security, performance)',
            required: false,
          },
        ],
      },
      {
        name: 'debug_with_logs',
        description: 'Ayuda a debuggear usando logs del sistema',
        arguments: [
          {
            name: 'errorDescription',
            description: 'Descripción del error o problema',
            required: true,
          },
          {
            name: 'timeframe',
            description: 'Marco temporal para los logs (last_hour, last_day)',
            required: false,
          },
        ],
      },
    ];
    
    for (const prompt of contextualPrompts) {
      this.prompts.set(prompt.name, prompt);
    }
  }
  
  protected async generateMessages(prompt: Prompt, args: Record<string, any>): Promise<{ messages: PromptMessage[] }> {
    switch (prompt.name) {
      case 'analyze_project':
        return this.generateProjectAnalysisMessages(args);
      case 'debug_with_logs':
        return this.generateDebugWithLogsMessages(args);
      default:
        return super.generateMessages(prompt, args);
    }
  }
  
  private async generateProjectAnalysisMessages(args: Record<string, any>): Promise<{ messages: PromptMessage[] }> {
    const { projectPath, analysisType = 'architecture' } = args;
    
    const messages: PromptMessage[] = [
      {
        role: 'user',
        content: {
          type: 'text',
          text: `Analiza el proyecto en la siguiente ubicación enfocándote en ${analysisType}:`,
        },
      },
      {
        role: 'user',
        content: {
          type: 'resource',
          resource: {
            uri: `file://${projectPath}`,
          },
        },
      },
      {
        role: 'user',
        content: {
          type: 'text',
          text: `Basándote en los archivos del proyecto, proporciona:
          
          ${analysisType === 'architecture' ? `
          1. Estructura general del proyecto
          2. Patrones arquitectónicos identificados
          3. Dependencias principales
          4. Áreas de mejora en la organización
          ` : ''}
          
          ${analysisType === 'security' ? `
          1. Vulnerabilidades potenciales identificadas
          2. Malas prácticas de seguridad
          3. Recomendaciones de securización
          4. Análisis de dependencias con vulnerabilidades conocidas
          ` : ''}
          
          ${analysisType === 'performance' ? `
          1. Cuellos de botella potenciales
          2. Optimizaciones recomendadas
          3. Uso de recursos y memory leaks
          4. Mejores prácticas de performance
          ` : ''}`,
        },
      },
    ];
    
    return { messages };
  }
  
  private async generateDebugWithLogsMessages(args: Record<string, any>): Promise<{ messages: PromptMessage[] }> {
    const { errorDescription, timeframe = 'last_hour' } = args;
    
    const messages: PromptMessage[] = [
      {
        role: 'user',
        content: {
          type: 'text',
          text: `Estoy experimentando el siguiente problema: ${errorDescription}
          
          Por favor, ayúdame a diagnosticar el problema usando los logs del sistema.`,
        },
      },
      {
        role: 'user',
        content: {
          type: 'resource',
          resource: {
            uri: `virtual://logs/${timeframe}`,
          },
        },
      },
      {
        role: 'user',
        content: {
          type: 'text',
          text: `Basándote en los logs, proporciona:
          
          1. Posibles causas del problema
          2. Patrones o errores relevantes en los logs
          3. Pasos de diagnóstico adicionales
          4. Soluciones recomendadas
          5. Medidas preventivas para el futuro`,
        },
      },
    ];
    
    return { messages };
  }
}
```

### 2. Prompts Interactivos con Herramientas

```typescript
// src/prompts/interactive-prompts.ts
export class InteractivePromptManager extends ContextAwarePromptManager {
  private registerInteractivePrompts(): void {
    const interactivePrompts: Prompt[] = [
      {
        name: 'guided_setup',
        description: 'Guía paso a paso para configurar un proyecto',
        arguments: [
          {
            name: 'projectType',
            description: 'Tipo de proyecto (web, api, mobile, desktop)',
            required: true,
          },
          {
            name: 'framework',
            description: 'Framework preferido',
            required: false,
          },
        ],
      },
      {
        name: 'data_analysis_workflow',
        description: 'Flujo de trabajo guiado para análisis de datos',
        arguments: [
          {
            name: 'dataSource',
            description: 'Fuente de datos (database, csv, api)',
            required: true,
          },
          {
            name: 'analysisGoal',
            description: 'Objetivo del análisis',
            required: true,
          },
        ],
      },
    ];
    
    for (const prompt of interactivePrompts) {
      this.prompts.set(prompt.name, prompt);
    }
  }
  
  private async generateGuidedSetupMessages(args: Record<string, any>): Promise<{ messages: PromptMessage[] }> {
    const { projectType, framework } = args;
    
    const messages: PromptMessage[] = [
      {
        role: 'user',
        content: {
          type: 'text',
          text: `Quiero configurar un nuevo proyecto ${projectType}${framework ? ` usando ${framework}` : ''}.
          
          Por favor, guíame a través del proceso de configuración paso a paso.`,
        },
      },
      {
        role: 'assistant',
        content: {
          type: 'text',
          text: `¡Perfecto! Te ayudaré a configurar tu proyecto ${projectType}. 
          
          Empezaré creando la estructura básica del proyecto. Primero, voy a crear el directorio principal y los archivos de configuración.`,
        },
      },
      {
        role: 'user',
        content: {
          type: 'text',
          text: `Usa las herramientas de gestión de archivos para crear la estructura del proyecto.`,
        },
      },
    ];
    
    return { messages };
  }
  
  private async generateDataAnalysisWorkflowMessages(args: Record<string, any>): Promise<{ messages: PromptMessage[] }> {
    const { dataSource, analysisGoal } = args;
    
    const messages: PromptMessage[] = [
      {
        role: 'user',
        content: {
          type: 'text',
          text: `Necesito analizar datos de ${dataSource} con el objetivo de: ${analysisGoal}
          
          Guíame a través de un flujo de trabajo estructurado para este análisis.`,
        },
      },
      {
        role: 'assistant',
        content: {
          type: 'text',
          text: `Excelente. Te guiaré a través de un análisis de datos estructurado.
          
          Primero, vamos a explorar tus datos para entender su estructura y calidad.`,
        },
      },
      {
        role: 'user',
        content: {
          type: 'text',
          text: `Comienza explorando la fuente de datos usando las herramientas disponibles.`,
        },
      },
    ];
    
    return { messages };
  }
}
```

## Prompts con Templating Avanzado

### 1. Sistema de Templates

```typescript
// src/prompts/template-engine.ts
export class PromptTemplateEngine {
  private templates = new Map<string, string>();
  private variables = new Map<string, any>();
  
  registerTemplate(name: string, template: string): void {
    this.templates.set(name, template);
  }
  
  setVariable(name: string, value: any): void {
    this.variables.set(name, value);
  }
  
  render(templateName: string, context: Record<string, any> = {}): string {
    const template = this.templates.get(templateName);
    if (!template) {
      throw new Error(`Template no encontrado: ${templateName}`);
    }
    
    // Combinar variables globales con contexto local
    const allVariables = {
      ...Object.fromEntries(this.variables),
      ...context,
    };
    
    return this.renderTemplate(template, allVariables);
  }
  
  private renderTemplate(template: string, variables: Record<string, any>): string {
    let result = template;
    
    // Reemplazar variables simples: {{variable}}
    result = result.replace(/\\{\\{\\s*([^}]+)\\s*\\}\\}/g, (match, varName) => {
      const value = this.getNestedValue(variables, varName.trim());
      return value !== undefined ? String(value) : match;
    });
    
    // Procesar condicionales: {{#if condition}}...{{/if}}
    result = this.processConditionals(result, variables);
    
    // Procesar loops: {{#each array}}...{{/each}}
    result = this.processLoops(result, variables);
    
    return result;
  }
  
  private getNestedValue(obj: Record<string, any>, path: string): any {
    return path.split('.').reduce((current, key) => current?.[key], obj);
  }
  
  private processConditionals(template: string, variables: Record<string, any>): string {
    return template.replace(
      /\\{\\{#if\\s+([^}]+)\\}\\}([\\s\\S]*?)\\{\\{\\/if\\}\\}/g,
      (match, condition, content) => {
        const value = this.getNestedValue(variables, condition.trim());
        return value ? content : '';
      }
    );
  }
  
  private processLoops(template: string, variables: Record<string, any>): string {
    return template.replace(
      /\\{\\{#each\\s+([^}]+)\\}\\}([\\s\\S]*?)\\{\\{\\/each\\}\\}/g,
      (match, arrayPath, content) => {
        const array = this.getNestedValue(variables, arrayPath.trim());
        if (!Array.isArray(array)) return '';
        
        return array.map((item, index) => {
          return this.renderTemplate(content, {
            ...variables,
            this: item,
            index,
            '@index': index,
            '@first': index === 0,
            '@last': index === array.length - 1,
          });
        }).join('');
      }
    );
  }
}
```

### 2. Prompts con Templates

```typescript
// src/prompts/templated-prompts.ts
export class TemplatedPromptManager extends InteractivePromptManager {
  private templateEngine = new PromptTemplateEngine();
  
  constructor(resourceManager: ResourceManager) {
    super(resourceManager);
    this.initializeTemplates();
    this.registerTemplatedPrompts();
  }
  
  private initializeTemplates(): void {
    // Template para revisión de código
    this.templateEngine.registerTemplate('code_review', `
Revisa el siguiente código {{#if language}}en {{language}}{{/if}}:

\`\`\`{{language}}
{{code}}
\`\`\`

{{#if focus}}
Enfócate especialmente en: {{focus}}
{{/if}}

Por favor proporciona:
{{#each reviewPoints}}
{{@index}}. {{this}}
{{/each}}

{{#if includeRefactoring}}
Incluye sugerencias de refactoring específicas.
{{/if}}
    `);
    
    // Template para documentación de API
    this.templateEngine.registerTemplate('api_documentation', `
Documenta la siguiente API:

**Endpoint:** {{endpoint.method}} {{endpoint.path}}
**Descripción:** {{endpoint.description}}

{{#if endpoint.parameters}}
**Parámetros:**
{{#each endpoint.parameters}}
- \`{{name}}\` ({{type}}){{#if required}} *requerido*{{/if}}: {{description}}
{{/each}}
{{/if}}

{{#if endpoint.responses}}
**Respuestas:**
{{#each endpoint.responses}}
- {{code}}: {{description}}
{{/each}}
{{/if}}

Por favor genera:
1. Documentación completa en formato OpenAPI
2. Ejemplos de uso con curl
3. Código de ejemplo en JavaScript/Python
4. Casos de error comunes
    `);
  }
  
  private registerTemplatedPrompts(): void {
    const templatedPrompts: Prompt[] = [
      {
        name: 'advanced_code_review',
        description: 'Revisión de código avanzada con templates personalizables',
        arguments: [
          {
            name: 'code',
            description: 'Código a revisar',
            required: true,
          },
          {
            name: 'language',
            description: 'Lenguaje de programación',
            required: false,
          },
          {
            name: 'reviewType',
            description: 'Tipo de revisión (security, performance, style, architecture)',
            required: false,
          },
          {
            name: 'includeRefactoring',
            description: 'Incluir sugerencias de refactoring',
            required: false,
          },
        ],
      },
      {
        name: 'document_api',
        description: 'Genera documentación completa para endpoints de API',
        arguments: [
          {
            name: 'apiSpec',
            description: 'Especificación del API en JSON',
            required: true,
          },
          {
            name: 'format',
            description: 'Formato de salida (openapi, markdown, html)',
            required: false,
          },
        ],
      },
    ];
    
    for (const prompt of templatedPrompts) {
      this.prompts.set(prompt.name, prompt);
    }
  }
  
  protected async generateMessages(prompt: Prompt, args: Record<string, any>): Promise<{ messages: PromptMessage[] }> {
    switch (prompt.name) {
      case 'advanced_code_review':
        return this.generateAdvancedCodeReviewMessages(args);
      case 'document_api':
        return this.generateApiDocumentationMessages(args);
      default:
        return super.generateMessages(prompt, args);
    }
  }
  
  private async generateAdvancedCodeReviewMessages(args: Record<string, any>): Promise<{ messages: PromptMessage[] }> {
    const { code, language, reviewType = 'general', includeRefactoring = false } = args;
    
    const reviewPoints = this.getReviewPointsForType(reviewType);
    
    const content = this.templateEngine.render('code_review', {
      code,
      language,
      focus: reviewType !== 'general' ? reviewType : undefined,
      reviewPoints,
      includeRefactoring: includeRefactoring === 'true' || includeRefactoring === true,
    });
    
    return {
      messages: [
        {
          role: 'user',
          content: {
            type: 'text',
            text: content,
          },
        },
      ],
    };
  }
  
  private getReviewPointsForType(reviewType: string): string[] {
    const reviewPointsMap: Record<string, string[]> = {
      security: [
        'Vulnerabilidades de seguridad',
        'Validación de entrada',
        'Manejo de autenticación y autorización',
        'Exposición de información sensible',
      ],
      performance: [
        'Cuellos de botella de rendimiento',
        'Uso eficiente de memoria',
        'Optimización de algoritmos',
        'Estrategias de cache',
      ],
      style: [
        'Consistencia en el estilo de código',
        'Nomenclatura de variables y funciones',
        'Estructura y organización',
        'Comentarios y documentación',
      ],
      architecture: [
        'Patrones de diseño aplicados',
        'Separación de responsabilidades',
        'Acoplamiento y cohesión',
        'Escalabilidad y mantenibilidad',
      ],
      general: [
        'Problemas identificados',
        'Sugerencias de mejora',
        'Mejores prácticas aplicables',
        'Código mejorado si es necesario',
      ],
    };
    
    return reviewPointsMap[reviewType] || reviewPointsMap.general;
  }
}
```

## Prompts Conversacionales Multi-turno

### 1. Estado de Conversación

```typescript
// src/prompts/conversation-state.ts
interface ConversationState {
  id: string;
  promptName: string;
  currentStep: number;
  context: Record<string, any>;
  history: Array<{
    step: number;
    userInput?: any;
    systemResponse?: any;
    timestamp: Date;
  }>;
}

export class ConversationManager {
  private conversations = new Map<string, ConversationState>();
  
  startConversation(promptName: string, initialContext: Record<string, any>): string {
    const conversationId = this.generateId();
    
    const state: ConversationState = {
      id: conversationId,
      promptName,
      currentStep: 0,
      context: initialContext,
      history: [],
    };
    
    this.conversations.set(conversationId, state);
    return conversationId;
  }
  
  continueConversation(
    conversationId: string, 
    userInput: any
  ): { messages: PromptMessage[]; isComplete: boolean } {
    const conversation = this.conversations.get(conversationId);
    if (!conversation) {
      throw new Error(`Conversación no encontrada: ${conversationId}`);
    }
    
    // Actualizar estado con input del usuario
    conversation.history.push({
      step: conversation.currentStep,
      userInput,
      timestamp: new Date(),
    });
    
    // Generar siguiente paso
    const result = this.generateNextStep(conversation);
    
    // Guardar respuesta del sistema
    conversation.history.push({
      step: conversation.currentStep,
      systemResponse: result.messages,
      timestamp: new Date(),
    });
    
    conversation.currentStep++;
    
    return result;
  }
  
  private generateNextStep(conversation: ConversationState): { messages: PromptMessage[]; isComplete: boolean } {
    switch (conversation.promptName) {
      case 'guided_debugging':
        return this.handleGuidedDebugging(conversation);
      case 'interactive_learning':
        return this.handleInteractiveLearning(conversation);
      default:
        throw new Error(`Prompt conversacional no soportado: ${conversation.promptName}`);
    }
  }
  
  private handleGuidedDebugging(conversation: ConversationState): { messages: PromptMessage[]; isComplete: boolean } {
    const steps = [
      'Describe el problema',
      'Reproduce el error',
      'Analiza logs',
      'Identifica la causa',
      'Implementa la solución',
      'Verifica la corrección',
    ];
    
    if (conversation.currentStep >= steps.length) {
      return {
        messages: [{
          role: 'assistant',
          content: {
            type: 'text',
            text: '¡Proceso de debugging completado! ¿Hay algo más en lo que pueda ayudarte?',
          },
        }],
        isComplete: true,
      };
    }
    
    const currentStepName = steps[conversation.currentStep];
    const guidance = this.getDebuggingGuidance(currentStepName, conversation);
    
    return {
      messages: [{
        role: 'assistant',
        content: {
          type: 'text',
          text: guidance,
        },
      }],
      isComplete: false,
    };
  }
  
  private getDebuggingGuidance(step: string, conversation: ConversationState): string {
    const guidanceMap: Record<string, string> = {
      'Describe el problema': 'Describe detalladamente el problema que estás experimentando. Incluye cuando ocurre, qué esperabas que pasara, y qué está pasando en su lugar.',
      'Reproduce el error': 'Ahora intentemos reproducir el error. ¿Puedes proporcionar los pasos exactos para reproducir el problema?',
      'Analiza logs': 'Revisemos los logs del sistema. Usaré las herramientas disponibles para obtener los logs relevantes.',
      'Identifica la causa': 'Basándome en la información recopilada, analicemos las posibles causas del problema.',
      'Implementa la solución': 'Implementemos una solución paso a paso.',
      'Verifica la corrección': 'Verificquemos que la solución funciona correctamente.',
    };
    
    return guidanceMap[step] || 'Paso no reconocido en el proceso de debugging.';
  }
  
  private generateId(): string {
    return Math.random().toString(36).substr(2, 9);
  }
}
```

## Testing de Prompts

### 1. Testing Unitario

```typescript
// tests/prompts/prompt-manager.test.ts
describe('PromptManager', () => {
  let manager: PromptManager;
  
  beforeEach(() => {
    manager = new PromptManager();
  });
  
  test('lista prompts correctamente', async () => {
    const result = await manager.listPrompts();
    
    expect(result.prompts).toContainEqual(
      expect.objectContaining({
        name: 'code_review',
        description: expect.any(String),
      })
    );
  });
  
  test('valida argumentos requeridos', async () => {
    await expect(
      manager.getPrompt('code_review', {})
    ).rejects.toThrow('Argumento requerido faltante: code');
  });
  
  test('genera mensajes para code review', async () => {
    const result = await manager.getPrompt('code_review', {
      code: 'console.log("hello")',
      language: 'javascript',
    });
    
    expect(result.messages).toHaveLength(1);
    expect(result.messages[0].content.text).toContain('console.log("hello")');
    expect(result.messages[0].content.text).toContain('javascript');
  });
});
```

### 2. Testing de Templates

```typescript
// tests/prompts/template-engine.test.ts
describe('PromptTemplateEngine', () => {
  let engine: PromptTemplateEngine;
  
  beforeEach(() => {
    engine = new PromptTemplateEngine();
  });
  
  test('reemplaza variables simples', () => {
    engine.registerTemplate('test', 'Hello {{name}}!');
    
    const result = engine.render('test', { name: 'World' });
    
    expect(result).toBe('Hello World!');
  });
  
  test('procesa condicionales', () => {
    engine.registerTemplate('test', '{{#if showGreeting}}Hello!{{/if}}');
    
    expect(engine.render('test', { showGreeting: true })).toBe('Hello!');
    expect(engine.render('test', { showGreeting: false })).toBe('');
  });
  
  test('procesa loops', () => {
    engine.registerTemplate('test', '{{#each items}}{{this}} {{/each}}');
    
    const result = engine.render('test', { items: ['a', 'b', 'c'] });
    
    expect(result).toBe('a b c ');
  });
});
```

## Métricas y Analytics

### 1. Tracking de Uso

```typescript
// src/prompts/analytics.ts
export class PromptAnalytics {
  private usage = new Map<string, {
    count: number;
    lastUsed: Date;
    averageGenerationTime: number;
    errors: number;
  }>();
  
  trackPromptUsage(
    promptName: string, 
    generationTime: number, 
    success: boolean
  ): void {
    const stats = this.usage.get(promptName) || {
      count: 0,
      lastUsed: new Date(),
      averageGenerationTime: 0,
      errors: 0,
    };
    
    stats.count++;
    stats.lastUsed = new Date();
    
    // Calcular nueva media móvil
    stats.averageGenerationTime = 
      (stats.averageGenerationTime * (stats.count - 1) + generationTime) / stats.count;
    
    if (!success) {
      stats.errors++;
    }
    
    this.usage.set(promptName, stats);
  }
  
  getUsageStats(): Record<string, any> {
    const stats: Record<string, any> = {};
    
    for (const [name, data] of this.usage.entries()) {
      stats[name] = {
        ...data,
        successRate: ((data.count - data.errors) / data.count) * 100,
      };
    }
    
    return stats;
  }
  
  getMostUsedPrompts(limit: number = 10): Array<{ name: string; count: number }> {
    return Array.from(this.usage.entries())
      .map(([name, stats]) => ({ name, count: stats.count }))
      .sort((a, b) => b.count - a.count)
      .slice(0, limit);
  }
}
```

## Próximo Capítulo

En el Capítulo 8, exploraremos características avanzadas de MCP:
- Sampling (hacer que el servidor use el LLM del cliente)
- Roots y workspace management
- Protocols personalizados
- Extensiones y plugins
- Integraciones complejas

---

**Mejores Prácticas del Capítulo**:
- ✅ Diseña prompts reutilizables y parametrizados
- ✅ Valida argumentos antes de generar mensajes
- ✅ Usa templates para prompts complejos
- ✅ Implementa prompts conversacionales para flujos largos
- ✅ Incluye contexto relevante de recursos y herramientas
- ✅ Mide y optimiza el uso de prompts