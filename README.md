# ⚽ Football Manager Frontend (`ng-football`)

Aplicación web desarrollada en **Angular 22** con **Clean Architecture**, **Signals**, **Signal Forms** y **RxJS** para consumir la plataforma backend de gestión deportiva, estadísticas, eventos en vivo por WebSocket, agentes autónomos de IA con FinOps, búsqueda semántica (RAG), ingesta de datos y exportación de dossiers ejecutivos.

---

## Stack tecnológico

- **Framework**: Angular `^22.0.0` (Standalone Components, Signals, `linkedSignal`, `rxResource`, Signal Forms `@angular/forms/signals`)
- **Programación reactiva**: RxJS `~7.8.0` (streaming SSE, WebSocket con heartbeat, sondeo automático con `timer` + `switchMap`)
- **Lenguaje**: TypeScript `~6.0.2` (`--strict`, path aliases `@core`, `@shared`, `@features/*`, `@<feature>/*`)
- **Testing**: Vitest `^4.0.8` + `jsdom` `^28.0.0`
- **Formato y CLI**: Prettier `^3.8.1`, Angular CLI `22.0.5`

---

## Arquitectura del proyecto

El proyecto separa responsabilidades en tres niveles dentro de `src/app/`:

```text
src/app/
├── core/                  # Infraestructura global: config, HTTP interceptors, auth session y RBAC
├── shared/                # Componentes UI standalone, pipes y reglas/utilidades de formularios
└── features/              # Módulos de dominio independientes (Clean Architecture)
    └── <feature>/
        ├── domain/        # Entidades puras, utilidades de dominio y puertos (repositorios abstractos)
        ├── infrastructure/# DTOs snake_case, mappers y adaptadores HTTP / WS / SSE
        ├── application/   # Casos de uso (@Service({ autoProvided: false }))
        ├── presentation/  # Schemas Signal Forms, Signal Stores, componentes y páginas lazy
        ├── *.providers.ts # Inyección de dependencias por feature
        └── *.routes.ts    # Rutas lazy del dominio
```

### Núcleo transversal (`@core`)

- **Configuración API**: `API_CONFIG` toma `environment.apiUrl` (`http://localhost:8000/api/v1` por defecto en `src/environments/`).
- **Cadena de interceptores (`src/app/app.config.ts`)**:
  1. `baseUrlInterceptor`: antepone la URL base configurada.
  2. `errorHandlerInterceptor`: normaliza errores HTTP / RFC 9457 (incluidas respuestas en texto JSON) mediante `extractApiErrorDetail` y `formatHttpStatusMessage`.
  3. `loadingInterceptor`: sincroniza el indicador global de carga (`LoadingService`).
  4. `authInterceptor`: añade `Authorization: Bearer <token>` en rutas protegidas y realiza rotación automática deduplicada vía `POST /auth/refresh` ante respuestas `401`.
- **RBAC y Guards**: `AuthSessionService`, `AccessControlService` y `permissionGuard(...)` validan roles (`viewer`, `analyst`, `editor`, `operator`, `admin`) y permisos granulares definidos en `src/app/core/access-control/permissions.ts`.

### Utilidades compartidas (`@shared`)

- **UI**: `PageHeader`, `LoadingSpinner`, `ErrorMessage`, `EmptyState`, `ReadonlyNotice`, `HighlightPipe`.
- **Signal Forms**: `focusFirstInvalidControl`, `applyIntegerRangeRule`, `applyUuidRule`, `parsePlainJsonObject`, `applyPlainJsonObjectRule`.

---

## Módulos y rutas

| Ruta             | Módulo                     | Guard / Permiso                     | Capacidades principales                                                                                                                                                      |
| ---------------- | -------------------------- | ----------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `/auth/login`    | `auth`                     | `guestGuard`                        | Inicio de sesión JWT (`POST /auth/login`)                                                                                                                                    |
| `/auth/register` | `auth`                     | `guestGuard`                        | Registro público (`POST /auth/register`, asigna rol inicial `viewer`)                                                                                                        |
| `/auth/sessions` | `auth`                     | `authGuard`                         | Perfil (`/auth/me`), revocación de sesiones (`DELETE /auth/sessions/{id}`) y asignación de roles RBAC por admin (`PATCH /auth/users/{user_id}/role`, permiso `users:manage`) |
| `/teams`         | `teams`                    | —                                   | Listado, creación y edición de equipos                                                                                                                                       |
| `/competitions`  | `competitions`             | —                                   | Competiciones (ligas, copas) y enlace a sus temporadas (`/competitions/:competitionId/seasons`)                                                                              |
| `/seasons`       | `seasons`                  | —                                   | Temporadas (`/seasons/:seasonId`) e inscripción de equipos (`enrollments`)                                                                                                   |
| `/players`       | `players`                  | —                                   | Catálogo y detalle de futbolistas (`/players/:playerId`)                                                                                                                     |
| `/rosters`       | `rosters`                  | —                                   | Inscripción de jugadores en plantillas y cierre de membresías (`PATCH /rosters/{id}/close`)                                                                                  |
| `/matches`       | `matches` + `match-events` | —                                   | Partidos (`/matches/:matchId`), marcador, estados, cronología de incidencias y canal WebSocket en vivo                                                                       |
| `/statistics`    | `statistics`               | —                                   | Tabla de clasificación por temporada y estadísticas individuales por equipo                                                                                                  |
| `/agents`        | `agents`                   | `permissionGuard('agents:read')`    | Perfiles IA, sesiones con streaming SSE, orquestación multi-agente y presupuestos FinOps                                                                                     |
| `/scouting`      | `scouting`                 | `permissionGuard('analytics:read')` | Creación de informes de scouting (`/scouting/:reportId`) y búsqueda semántica RAG                                                                                            |
| `/ingestion`     | `ingestion`                | `permissionGuard('ingestion:run')`  | Pipelines de ingesta de calendario/resultados, historial de jobs y sondeo automático cada `3 s`                                                                              |
| `/reports`       | `reports`                  | `permissionGuard('reports:read')`   | Dossiers de jugador, actas de partido y resúmenes de sesión IA en `markdown`, `html` (vista aislada en `iframe sandbox`) y `json`                                            |

---

## Requisitos y configuración local

1. **Dependencias del entorno**:
   - Node.js y npm (configurado con `npm@11.13.0` en `package.json`).
   - Backend API en ejecución accesible en `http://localhost:8000/api/v1` (ajustable en `src/environments/environment.development.ts` y `src/environments/environment.ts`).

2. **Instalar dependencias**:

   ```bash
   npm install
   ```

3. **Levantar el servidor de desarrollo**:

   ```bash
   npm start
   ```

   Disponible en `http://localhost:4200/` (redirección inicial hacia `/teams`).

---

## Comandos disponibles y verificación

```bash
# Servidor de desarrollo
npm start

# Compilación en modo watch
npm run watch

# Build de producción (genera artefactos en dist/ng-football)
npm run build

# Suite de pruebas unitarias con Vitest
npm test

# Ejecución única sin modo watch (útil en CI)
./node_modules/.bin/ng test --watch=false

# Verificación estricta de TypeScript
./node_modules/.bin/tsc -p tsconfig.app.json --strict --noUnusedLocals --noEmit

# Formateo con Prettier
./node_modules/.bin/prettier --write "src/**/*.{ts,html,scss}" README.md
```
