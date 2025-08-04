#!/usr/bin/env node

import { KanboardClient } from '../dist/utils/kanboard-client.js';
import { config } from 'dotenv';

config();

const client = new KanboardClient({
  url: process.env.KANBOARD_URL,
  apiKey: process.env.KANBOARD_API_KEY
});

const tasks = [
  // PRIORIDAD ALTA - SEMANA 1-2
  {
    reference: "INFRA-001",
    title: "Configurar Keycloak Realm y Clients",
    description: `Configurar realm NiloSolutions, crear clients para frontend/backend, configurar roles básicos (student, instructor, admin)

**Criterios de Aceptación:**
- Realm 'nilosolutions' creado
- Client para Next.js configurado
- Client para Backend API configurado  
- Roles básicos definidos (student, instructor, admin)
- Testing de autenticación funcionando

**Dependencias:** 
- Servidor Keycloak disponible
- Acceso administrativo a Keycloak

**Notas Técnicas:**
- Configurar OIDC/OAuth2 flows
- Habilitar refresh tokens
- Configurar CORS para frontend`,
    assignee: "devops-team",
    creator: "architect",
    color: "Green",
    column: "Backlog",
    category: "DevOps",
    swimlane: "DevOps",
    complexity: "Medium",
    timeEstimated: "8h",
    timeSpent: "0h",
    priority: "Critical",
    status: "To Do",
    tags: "keycloak,authentication,oauth2,setup"
  },
  {
    reference: "INFRA-002", 
    title: "Setup PostgreSQL Optimizado",
    description: `Instalar y configurar PostgreSQL con conexiones pool, configurar backup automático

**Criterios de Aceptación:**
- PostgreSQL 15+ instalado y configurado
- Base de datos 'nilosolutions_db' creada
- Connection pooling configurado (PgBouncer)
- Backup automático diario configurado
- Monitoring básico implementado

**Configuraciones:**
- Max conexiones: 200
- Pool size: 25
- Backup retention: 30 días
- SSL habilitado`,
    assignee: "devops-team", 
    creator: "architect",
    color: "Green",
    column: "Backlog",
    category: "DevOps",
    swimlane: "DevOps", 
    complexity: "Medium",
    timeEstimated: "6h",
    timeSpent: "0h",
    priority: "Critical",
    status: "To Do",
    tags: "postgresql,database,backup,setup"
  },
  {
    reference: "BACKEND-001",
    title: "Setup Proyecto Backend Spring Boot",
    description: `Crear proyecto Spring Boot con dependencias necesarias (Keycloak, PostgreSQL, JPA)

**Criterios de Aceptación:**
- Proyecto Spring Boot 3.2+ creado
- Dependencias Keycloak configuradas
- Conexión PostgreSQL establecida
- Profiles dev/prod configurados
- Dockerfile creado

**Stack Tecnológico:**
- Spring Boot 3.2+
- Spring Security + Keycloak
- Spring Data JPA
- PostgreSQL driver
- Maven/Gradle build

**Estructura del Proyecto:**
- Controllers para APIs REST
- Services para lógica de negocio  
- Repositories para acceso a datos
- DTOs para transferencia de datos`,
    assignee: "backend-team",
    creator: "architect", 
    color: "Red",
    column: "Backlog",
    category: "Backend",
    swimlane: "Backend",
    complexity: "Low",
    timeEstimated: "4h",
    timeSpent: "0h",
    priority: "Critical",
    status: "To Do",
    tags: "spring-boot,setup,java,maven"
  },
  {
    reference: "BACKEND-002",
    title: "Integración Keycloak JWT",
    description: `Configurar validación JWT con Keycloak, crear security configuration

**Criterios de Aceptación:**
- JWT validation implementada con Keycloak
- Security filters configurados correctamente
- Endpoints protegidos funcionando
- User context extraído desde token JWT
- Role-based access control implementado

**Configuraciones de Seguridad:**
- JWT issuer validation
- Audience validation  
- Claims customizados
- CORS policy
- Rate limiting básico

**Endpoints a Proteger:**
- /api/courses/** (requiere autenticación)
- /api/profile/** (requiere autenticación)
- /api/admin/** (requiere rol admin)`,
    assignee: "backend-team",
    creator: "architect",
    color: "Red", 
    column: "Backlog",
    category: "Backend",
    swimlane: "Backend",
    complexity: "High",
    timeEstimated: "12h",
    timeSpent: "0h",
    priority: "Critical",
    status: "To Do",
    tags: "keycloak,jwt,security,authentication"
  },
  {
    reference: "BACKEND-003",
    title: "Entidades Base de Datos",
    description: `Crear entidades JPA para usuarios, cursos, capítulos, lecciones y progreso

**Criterios de Aceptación:**
- Entidad User con relación a Keycloak ID
- Entidades Course, Chapter, Lesson con relaciones
- Entidades Progress y Enrollment
- Migrations de base de datos creadas
- Índices optimizados para queries frecuentes

**Modelo de Datos:**
\`\`\`sql
users: id, keycloak_id, email, name, created_at
courses: id, title, description, instructor, duration, level
chapters: id, course_id, title, order, slug
lessons: id, chapter_id, title, type, duration, content_url
enrollments: user_id, course_id, enrolled_at, completed_at
lesson_progress: user_id, lesson_id, completed, time_spent
\`\`\``,
    assignee: "backend-team",
    creator: "architect",
    color: "Red",
    column: "Backlog", 
    category: "Backend",
    swimlane: "Backend",
    complexity: "Medium",
    timeEstimated: "10h",
    timeSpent: "0h",
    priority: "Critical",
    status: "To Do",
    tags: "jpa,database,entities,migrations"
  },
  {
    reference: "FRONTEND-001",
    title: "Integrar next-auth con Keycloak",
    description: `Configurar next-auth con provider Keycloak, implementar callbacks JWT

**Criterios de Aceptación:**
- next-auth configurado con Keycloak provider
- Login/logout funcionando correctamente
- JWT tokens manejados y refreshed automáticamente
- Session persistence implementada
- Middleware de autenticación creado

**Configuración next-auth:**
- Keycloak provider setup
- JWT strategy configurado
- Session callbacks implementados
- Redirect URLs configurados
- Error handling implementado

**Páginas a Implementar:**
- /api/auth/[...nextauth] (API routes)
- Componente LoginButton
- Componente LogoutButton
- Hook useSession personalizado`,
    assignee: "frontend-team",
    creator: "architect",
    color: "Blue",
    column: "Backlog",
    category: "Frontend", 
    swimlane: "Frontend",
    complexity: "Medium",
    timeEstimated: "8h",
    timeSpent: "0h",
    priority: "Critical",
    status: "To Do",
    tags: "next-auth,keycloak,authentication,session"
  },
  {
    reference: "FRONTEND-002",
    title: "Sistema de Roles y Guards",
    description: `Implementar contexto de usuario, crear route guards según roles

**Criterios de Aceptación:**
- UserContext con roles creado y funcional
- Route protection implementado con middleware
- Conditional rendering por roles implementado
- Navigation actualizada según permisos de usuario

**Componentes a Crear:**
- AuthContext con Provider
- ProtectedRoute component
- RoleGuard component  
- useAuth hook personalizado
- useRole hook para verificar permisos

**Roles del Sistema:**
- student: acceso a cursos inscritos
- instructor: gestión de contenido
- admin: acceso completo al sistema

**Guards por Ruta:**
- /dashboard → requiere autenticación
- /admin/** → requiere rol admin
- /instructor/** → requiere rol instructor`,
    assignee: "frontend-team",
    creator: "architect",
    color: "Blue",
    column: "Backlog",
    category: "Frontend",
    swimlane: "Frontend",
    complexity: "Medium",
    timeEstimated: "6h", 
    timeSpent: "0h",
    priority: "Critical",
    status: "To Do",
    tags: "authorization,roles,guards,context"
  },

  // PRIORIDAD ALTA - SEMANA 2-3
  {
    reference: "BACKEND-004",
    title: "APIs de Autenticación",
    description: `Crear endpoints para gestión de usuarios, profiles, y autenticación

**Criterios de Aceptación:**
- POST /api/auth/login (delegado a Keycloak)
- GET /api/auth/profile (datos del usuario)
- PUT /api/auth/profile (actualizar perfil)
- GET /api/auth/me (información de sesión)
- DELETE /api/auth/logout

**Funcionalidades:**
- Sincronización con Keycloak
- Validación de datos de entrada
- Error handling consistente
- Logging de auditoría
- Rate limiting por endpoint

**DTOs a Crear:**
- UserProfileDTO
- UpdateProfileDTO  
- AuthResponseDTO
- ErrorResponseDTO`,
    assignee: "backend-team",
    creator: "architect",
    color: "Red",
    column: "Backlog",
    category: "Backend",
    swimlane: "Backend", 
    complexity: "Medium",
    timeEstimated: "8h",
    timeSpent: "0h",
    priority: "High",
    status: "To Do",
    tags: "api,authentication,profile,rest"
  },
  {
    reference: "BACKEND-005",
    title: "APIs de Cursos",
    description: `Implementar CRUD para cursos, enrollment, y content delivery

**Criterios de Aceptación:**
- GET /api/courses (listado con filtros)
- GET /api/courses/{id} (detalle del curso)
- POST /api/courses/{id}/enroll (inscripción)
- GET /api/courses/{id}/content (contenido por capítulos)
- DELETE /api/courses/{id}/enroll (desinscripción)

**Funcionalidades Avanzadas:**
- Paginación en listados
- Filtros por categoría, nivel, duración
- Búsqueda por texto
- Control de acceso por inscripción
- Tracking de progreso

**Business Logic:**
- Validar prereqs antes de inscripción
- Verificar capacidad máxima
- Auditoría de inscripciones
- Generación de certificados al completar`,
    assignee: "backend-team",
    creator: "architect",
    color: "Red",
    column: "Backlog",
    category: "Backend",
    swimlane: "Backend",
    complexity: "High",
    timeEstimated: "12h",
    timeSpent: "0h", 
    priority: "High",
    status: "To Do",
    tags: "api,courses,enrollment,crud"
  },

  // PRIORIDAD MEDIA - SEMANA 3-4
  {
    reference: "BACKEND-006",
    title: "APIs de Progreso",
    description: `Implementar tracking de progreso, completión de lecciones, estadísticas

**Criterios de Aceptación:**
- POST /api/progress/lesson/{id}/complete
- GET /api/progress/course/{id} (progreso por curso)
- GET /api/progress/user/stats (estadísticas generales)
- PUT /api/progress/lesson/{id}/time (tiempo dedicado)
- GET /api/progress/user/certificates

**Métricas a Trackear:**
- Tiempo por lección
- Fecha de completión
- Intentos en quizzes
- Porcentaje de progreso
- Racha de estudio (streak)

**Features Avanzadas:**
- Sincronización offline
- Bulk updates de progreso
- Analytics de patrones de estudio`,
    assignee: "backend-team",
    creator: "architect",
    color: "Red",
    column: "Backlog",
    category: "Backend",
    swimlane: "Backend",
    complexity: "High",
    timeEstimated: "10h",
    timeSpent: "0h",
    priority: "Medium",
    status: "To Do",
    tags: "progress,tracking,analytics,metrics"
  },
  {
    reference: "FRONTEND-003", 
    title: "Dashboard de Usuario",
    description: `Crear página de perfil con progreso de cursos y estadísticas

**Criterios de Aceptación:**
- Página /dashboard implementada con layout responsivo
- Mostrar progreso visual de cursos (progress bars)
- Estadísticas de tiempo de estudio (charts)
- Lista de certificados obtenidos
- Cursos recomendados

**Componentes a Crear:**
- DashboardLayout
- ProgressChart (usando Recharts)
- CourseProgressCard
- CertificatesList
- StudyStreakIndicator
- RecommendedCourses

**Métricas Dashboard:**
- Horas totales de estudio
- Cursos completados
- Racha actual de estudio
- Próximas lecciones
- Logros desbloqueados`,
    assignee: "frontend-team",
    creator: "architect",
    color: "Blue",
    column: "Backlog",
    category: "Frontend",
    swimlane: "Frontend",
    complexity: "High",
    timeEstimated: "12h",
    timeSpent: "0h",
    priority: "Medium", 
    status: "To Do",
    tags: "dashboard,profile,ui,charts"
  },
  {
    reference: "FRONTEND-004",
    title: "Mejorar Tracking de Progreso",
    description: `Integrar progreso con backend, sincronización en tiempo real

**Criterios de Aceptación:**
- Progreso se guarda automáticamente en backend
- Indicadores visuales actualizados en tiempo real
- Tiempo de estudio registrado por lección
- Sync automático online/offline con queue
- Manejo de errores de red

**Features Técnicas:**
- Service Worker para offline sync
- LocalStorage como cache temporal
- Retry logic para requests fallidos
- Optimistic updates en UI
- Progress debouncing para performance

**Componentes Mejorados:**
- LessonProgress component
- ProgressBar with sync status
- OfflineIndicator
- SyncQueue manager`,
    assignee: "frontend-team",
    creator: "architect",
    color: "Blue",
    column: "Backlog",
    category: "Frontend",
    swimlane: "Frontend",
    complexity: "High",
    timeEstimated: "8h",
    timeSpent: "0h",
    priority: "Medium",
    status: "To Do",
    tags: "progress,sync,offline,performance"
  },
  {
    reference: "INFRA-003",
    title: "Docker Compose Setup",
    description: `Crear Docker Compose para desarrollo con todos los servicios

**Criterios de Aceptación:**
- docker-compose.yml para entorno completo
- Servicios: frontend, backend, postgresql, keycloak, redis
- Networks y volumes configurados correctamente
- Environment variables externalizadas
- Hot reload para desarrollo

**Servicios Docker:**
- nilosolutions-frontend (Next.js)
- nilosolutions-backend (Spring Boot)
- postgresql (con inicialización)
- keycloak (con realm preconfigurado)
- redis (para cache y sesiones)
- nginx (proxy reverso)

**Volumes:**
- postgres-data (persistencia DB)
- keycloak-data (configuración)
- app-logs (logging centralizado)`,
    assignee: "devops-team",
    creator: "architect",
    color: "Green",
    column: "Backlog", 
    category: "DevOps",
    swimlane: "DevOps",
    complexity: "Medium",
    timeEstimated: "6h",
    timeSpent: "0h",
    priority: "Medium",
    status: "To Do",
    tags: "docker,compose,development,containers"
  },

  // PRIORIDAD MEDIA - SEMANA 4-5
  {
    reference: "BACKEND-007",
    title: "Service Layer y Validación",
    description: `Crear services para lógica de negocio: UserService, CourseService, ProgressService

**Criterios de Aceptación:**
- Services con lógica de negocio bien estructurada
- Validation robusta en todos los inputs
- Error handling consistente y amigable
- Transactional operations donde sea necesario
- Unit tests básicos (>80% coverage)

**Services a Implementar:**
- UserService (gestión de usuarios y perfiles)
- CourseService (lógica de cursos y enrollment)
- ProgressService (tracking y estadísticas)  
- NotificationService (emails y alerts)
- CertificateService (generación de certificados)

**Validaciones:**
- Bean Validation (JSR 303)
- Custom validators para business rules
- Sanitización de inputs
- Rate limiting por usuario`,
    assignee: "backend-team",
    creator: "architect",
    color: "Red",
    column: "Backlog",
    category: "Backend",
    swimlane: "Backend",
    complexity: "High",
    timeEstimated: "8h",
    timeSpent: "0h",
    priority: "Medium",
    status: "To Do",
    tags: "services,validation,business-logic,testing"
  },
  {
    reference: "FRONTEND-005",
    title: "Sistema de Notificaciones",
    description: `Implementar notificaciones push y recordatorios de estudio

**Criterios de Aceptación:**
- Push notifications configuradas (web push)
- Service worker para notificaciones offline
- Notificaciones de logros y completión
- Recordatorios de estudio programados
- Centro de notificaciones en la app

**Tipos de Notificaciones:**
- Curso completado
- Nuevo certificado disponible
- Recordatorio de estudio diario
- Nuevos cursos recomendados
- Actualizaciones de contenido

**Componentes:**
- NotificationCenter
- NotificationToast
- NotificationSettings
- PushManager service
- NotificationHistory`,
    assignee: "frontend-team",
    creator: "architect", 
    color: "Blue",
    column: "Backlog",
    category: "Frontend",
    swimlane: "Frontend",
    complexity: "High",
    timeEstimated: "10h",
    timeSpent: "0h",
    priority: "Medium",
    status: "To Do",
    tags: "notifications,push,service-worker,engagement"
  },
  {
    reference: "FULLSTACK-001",
    title: "Sistema de Evaluaciones",
    description: `Implementar quizzes interactivos con calificación automática

**Criterios de Aceptación (Frontend):**
- Componentes quiz interactivos y responsivos
- Múltiples tipos: multiple choice, true/false, fill-in
- Timer para exámenes cronometrados
- Navegación between questions
- Progress indicator

**Criterios de Aceptación (Backend):**
- APIs para obtener quizzes y enviar respuestas
- Calificación automática con algoritmos
- Retroalimentación personalizada por pregunta
- Tracking de intentos y mejores puntajes
- Generación de reportes de performance

**Features Avanzadas:**
- Randomización de preguntas
- Anti-cheating measures
- Adaptive questioning
- Detailed analytics por quiz`,
    assignee: "fullstack-team",
    creator: "architect",
    color: "Yellow",
    column: "Backlog",
    category: "Fullstack",
    swimlane: "Fullstack",
    complexity: "High",
    timeEstimated: "16h",
    timeSpent: "0h",
    priority: "Medium",
    status: "To Do", 
    tags: "quiz,evaluation,interactive,fullstack"
  },

  // PRIORIDAD BAJA - SEMANA 5-6
  {
    reference: "BACKEND-008",
    title: "Recommendation Engine",
    description: `Implementar sistema de recomendaciones de cursos básico

**Criterios de Aceptación:**
- Algoritmo de recomendación basado en user behavior
- API /api/recommendations con filtros
- Machine learning básico con historical data
- Recomendaciones por categorías de interés
- A/B testing para mejorar algoritmos

**Algoritmos a Implementar:**
- Collaborative filtering básico
- Content-based recommendations  
- Popular courses fallback
- Cold start problem solution
- Diversity injection

**Métricas de Success:**
- Click-through rate en recomendaciones
- Enrollment rate desde recomendaciones
- User engagement metrics
- Recommendation accuracy`,
    assignee: "backend-team",
    creator: "architect",
    color: "Red",
    column: "Backlog",
    category: "Backend",
    swimlane: "Backend",
    complexity: "High",
    timeEstimated: "12h",
    timeSpent: "0h",
    priority: "Low",
    status: "To Do",
    tags: "recommendations,ml,algorithms,personalization"
  },
  {
    reference: "FRONTEND-006",
    title: "Búsqueda Avanzada",
    description: `Implementar búsqueda por contenido con filtros avanzados

**Criterios de Aceptación:**
- Search component con autocomplete
- Filtros por nivel, duración, categoría, instructor
- Search suggestions y typo tolerance
- Results highlighting con snippets
- Advanced search con operadores booleanos

**Features de Búsqueda:**
- Elasticsearch/Algolia integration
- Fuzzy search para typos
- Search history y saved searches
- Search analytics y trending
- Voice search (experimental)

**UI Components:**
- SearchBar with suggestions
- FilterPanel
- SearchResults con pagination
- SearchHistory
- AdvancedSearchModal`,
    assignee: "frontend-team",
    creator: "architect",
    color: "Blue",
    column: "Backlog",
    category: "Frontend",
    swimlane: "Frontend",
    complexity: "High",
    timeEstimated: "10h",
    timeSpent: "0h",
    priority: "Low",
    status: "To Do",
    tags: "search,filters,elasticsearch,ui"
  },
  {
    reference: "INFRA-004",
    title: "CI/CD Pipeline",
    description: `Configurar GitHub Actions para testing, build y deployment

**Criterios de Aceptación:**
- GitHub Actions workflow para frontend y backend
- Automated testing en PRs (unit + integration)
- Build automático y Docker image creation
- Environment management (dev/staging/prod)
- Automated security scanning

**Pipeline Stages:**
1. Code quality (linting, formatting)
2. Testing (unit, integration, e2e)  
3. Security scanning (Snyk, OWASP)
4. Build y Docker image creation
5. Deploy to environments
6. Health checks post-deployment

**Environments:**
- Development (auto-deploy from dev branch)
- Staging (auto-deploy from main branch)
- Production (manual approval)`,
    assignee: "devops-team",
    creator: "architect",
    color: "Green",
    column: "Backlog",
    category: "DevOps",
    swimlane: "DevOps",
    complexity: "High",
    timeEstimated: "8h",
    timeSpent: "0h",
    priority: "Low",
    status: "To Do",
    tags: "cicd,github-actions,automation,deployment"
  },
  {
    reference: "FRONTEND-007",
    title: "Social Learning Features",
    description: `Implementar comentarios en lecciones y foros de discusión

**Criterios de Aceptación:**
- Sistema de comentarios por lección
- Foros de discusión por curso
- Gamificación básica (points, badges)
- User engagement features (likes, shares)
- Moderation tools básicas

**Social Features:**
- Comments con threading
- User profiles públicos
- Achievement system
- Leaderboards por curso
- Study groups/communities
- Peer-to-peer help

**Moderation:**
- Content flagging system
- Auto-moderation básica
- Admin moderation panel
- Community guidelines enforcement`,
    assignee: "frontend-team",
    creator: "architect",
    color: "Blue",
    column: "Backlog",
    category: "Frontend", 
    swimlane: "Frontend",
    complexity: "High",
    timeEstimated: "14h",
    timeSpent: "0h",
    priority: "Low",
    status: "To Do",
    tags: "social,community,gamification,engagement"
  },
  {
    reference: "INFRA-005",
    title: "Monitoring Stack",
    description: `Implementar logging centralizado, métricas y alertas

**Criterios de Aceptación:**
- Logs centralizados con ELK stack o similar
- Application metrics con Prometheus
- Health checks automáticos para todos los servicios
- Automated alerts via Slack/email
- Performance monitoring y APM

**Monitoring Components:**
- Prometheus + Grafana para métricas
- Loki/ELK para logs agregation  
- Jaeger para distributed tracing
- Alertmanager para notificaciones
- Uptime monitoring para endpoints

**Dashboards:**
- System health overview
- Application performance metrics
- Business metrics (enrollments, completions)  
- Error rates y response times
- Infrastructure utilization`,
    assignee: "devops-team",
    creator: "architect",
    color: "Green",
    column: "Backlog",
    category: "DevOps",
    swimlane: "DevOps",
    complexity: "High",
    timeEstimated: "12h",
    timeSpent: "0h",
    priority: "Low",
    status: "To Do",
    tags: "monitoring,logging,metrics,alerts"
  },
  {
    reference: "BACKEND-009",
    title: "Analytics Service",
    description: `Implementar tracking de comportamiento y learning analytics

**Criterios de Aceptación:**
- User behavior tracking (page views, clicks, time)
- Learning analytics (completion rates, drop-off points)
- Performance metrics por curso y lección
- Reporting endpoints para dashboards admin
- Data export capabilities

**Analytics Features:**
- Event tracking system
- Funnel analysis para course completion
- Cohort analysis de usuarios
- A/B testing infrastructure
- Real-time analytics dashboard

**Privacy & Compliance:**
- GDPR compliance para data collection
- Anonymization de data sensible
- Opt-out mechanisms
- Data retention policies`,
    assignee: "backend-team",
    creator: "architect", 
    color: "Red",
    column: "Backlog",
    category: "Backend",
    swimlane: "Backend",
    complexity: "High",
    timeEstimated: "10h",
    timeSpent: "0h",
    priority: "Low",
    status: "To Do",
    tags: "analytics,tracking,reports,gdpr"
  },
  {
    reference: "FRONTEND-008",
    title: "Analytics Dashboard Admin",
    description: `Dashboard para métricas de engagement y patrones de aprendizaje

**Criterios de Aceptación:**
- Métricas visuales con charts interactivos
- Filtros temporales y por dimensiones
- Export capabilities (PDF, Excel)
- Real-time data updates
- Mobile-responsive admin interface

**Dashboards a Crear:**
- User engagement overview
- Course performance metrics
- Learning patterns analysis
- Revenue/enrollment analytics
- System health monitoring

**Charts & Visualizations:**
- Time series para trends
- Funnels para user journey
- Heatmaps para user interaction
- Cohort tables para retention
- Geographic distribution maps`,
    assignee: "frontend-team",
    creator: "architect",
    color: "Blue",
    column: "Backlog",
    category: "Frontend",
    swimlane: "Frontend",
    complexity: "High",
    timeEstimated: "12h",
    timeSpent: "0h",
    priority: "Low",
    status: "To Do",
    tags: "admin,analytics,dashboard,charts"
  },
  {
    reference: "FULLSTACK-002",
    title: "File Management System",
    description: `Sistema completo para manejo de videos, documentos e imágenes

**Criterios de Aceptación (Backend):**
- File upload/download APIs con chunking
- Video streaming optimizado con CDN
- Image optimization automática
- Document conversion (PDF, DOCX)
- Storage abstraction (local, S3, GCS)

**Criterios de Aceptación (Frontend):**
- Drag & drop file uploader
- Video player con controles avanzados
- Image gallery con lazy loading
- Document viewer embebido
- Progress indicators para uploads

**Features Avanzadas:**
- Video transcoding automático
- Thumbnail generation
- Content security scanning
- Bandwidth adaptive streaming
- Offline content caching`,
    assignee: "fullstack-team",
    creator: "architect",
    color: "Yellow",
    column: "Backlog",
    category: "Fullstack",
    swimlane: "Fullstack",
    complexity: "High",
    timeEstimated: "16h",
    timeSpent: "0h",
    priority: "Low",
    status: "To Do",
    tags: "files,video,images,cdn,storage"
  }
];

// Map priority to numeric values for Kanboard
const priorityMap = {
  'Critical': 3,
  'High': 2,
  'Medium': 1,
  'Low': 0
};

// Color mapping for teams
const colorMap = {
  'Blue': 'blue',     // Frontend
  'Red': 'red',       // Backend  
  'Green': 'green',   // DevOps
  'Yellow': 'yellow'  // Fullstack
};

async function uploadNiloPlataformaTasks() {
  try {
    console.log('🚀 Iniciando creación del backlog Nilo-Plataforma...');
    
    // First, get or create the project
    const projects = await client.getAllProjects();
    let project = projects.find(p => p.name === 'Nilo-Plataforma');
    
    if (!project) {
      console.log('📦 Creando proyecto Nilo-Plataforma...');
      const projectId = await client.createProject('Nilo-Plataforma', 'Plataforma educativa completa con backend Spring Boot, frontend Next.js y autenticación Keycloak');
      project = await client.getProject(projectId);
      console.log(`✅ Proyecto creado con ID: ${projectId}`);
    } else {
      console.log(`📦 Usando proyecto existente: ${project.name} (ID: ${project.id})`);
    }

    // Get project columns
    const columns = await client.getColumns(parseInt(project.id));
    const columnMap = {};
    columns.forEach(col => {
      columnMap[col.title] = col.id;
    });

    // Ensure we have necessary columns
    if (!columnMap['Backlog'] && !columnMap['To Do']) {
      console.log('⚠️  No se encontró columna Backlog o To Do, usando primera columna disponible');
    }
    
    const backlogColumnId = columnMap['Backlog'] || columnMap['To Do'] || columns[0]?.id;

    // Get swimlanes
    const swimlanes = await client.getAllSwimlanes(parseInt(project.id));
    const swimlaneMap = {};
    swimlanes.forEach(sl => {
      swimlaneMap[sl.name] = sl.id;
    });

    // Create swimlanes for each team if they don't exist
    const teams = ['DevOps', 'Backend', 'Frontend', 'Fullstack'];
    for (const team of teams) {
      if (!swimlaneMap[team]) {
        try {
          const swimlaneId = await client.addSwimlane(parseInt(project.id), team, `Swimlane para equipo ${team}`);
          swimlaneMap[team] = swimlaneId;
          console.log(`✅ Swimlane ${team} creado (ID: ${swimlaneId})`);
        } catch (error) {
          console.log(`⚠️  No se pudo crear swimlane ${team}: ${error.message}`);
        }
      }
    }

    // Create categories for each team with colors
    const categories = {};
    const teamCategories = [
      { name: 'Backend', color: 'red' },
      { name: 'Frontend', color: 'blue' },
      { name: 'DevOps', color: 'green' },
      { name: 'Fullstack', color: 'yellow' }
    ];

    for (const cat of teamCategories) {
      try {
        const categoryId = await client.createCategory(parseInt(project.id), cat.name, cat.color);
        categories[cat.name] = categoryId;
        console.log(`✅ Categoría ${cat.name} creada con color ${cat.color}`);
      } catch (error) {
        console.log(`⚠️  Categoría ${cat.name} posiblemente ya existe`);
      }
    }

    console.log('📋 Creando tareas del backlog...');
    let successCount = 0;
    let errorCount = 0;

    for (const task of tasks) {
      try {
        const taskOptions = {
          description: task.description,
          priority: priorityMap[task.priority] || 1,
          color_id: colorMap[task.color] || 'blue',
          column_id: backlogColumnId,
          swimlane_id: swimlaneMap[task.swimlane] || 0,
          reference: task.reference,
          time_estimated: parseFloat(task.timeEstimated) || 0
        };

        // Add category if exists
        if (categories[task.category]) {
          taskOptions.category_id = categories[task.category];
        }

        const taskId = await client.createTask(parseInt(project.id), task.title, taskOptions);
        console.log(`✅ Tarea creada: ${task.reference} - ${task.title} (ID: ${taskId})`);
        successCount++;
        
        // Small delay to avoid overwhelming the API
        await new Promise(resolve => setTimeout(resolve, 200));
        
      } catch (error) {
        console.error(`❌ Error creando tarea ${task.reference}: ${error.message}`);
        errorCount++;
      }
    }

    console.log('\n🎉 ¡Backlog Nilo-Plataforma creado exitosamente!');
    console.log('\n📊 Resumen de creación:');
    console.log(`✅ Tareas creadas exitosamente: ${successCount}`);
    console.log(`❌ Tareas con errores: ${errorCount}`);
    console.log(`📦 Proyecto: ${project.name} (ID: ${project.id})`);
    console.log(`🔗 URL: ${process.env.KANBOARD_URL}/?controller=BoardViewController&action=show&project_id=${project.id}`);
    
    console.log('\n📈 Resumen por equipo:');
    const teamCounts = {};
    tasks.forEach(task => {
      teamCounts[task.category] = (teamCounts[task.category] || 0) + 1;
    });
    
    Object.entries(teamCounts).forEach(([team, count]) => {
      console.log(`   ${team}: ${count} tareas`);
    });

    console.log('\n⏱️  Estimación total: ' + tasks.reduce((sum, task) => sum + parseFloat(task.timeEstimated), 0) + ' horas');

  } catch (error) {
    console.error('💥 Error durante la creación del backlog:', error.message);
    process.exit(1);
  }
}

// Ejecutar el script
uploadNiloPlataformaTasks();