# Backend Challenge – Senior Level

> **Objetivo**: Desafío para un perfil **Senior Backend** enfocado en arquitectura, rendimiento, resiliencia, seguridad y mantenibilidad.

## Descripción
Construí y desplegá una API robusta para gestión catastral/inmobiliaria que soporte **alto volumen**, **carga concurrente**, **procesamiento asíncrono**, **consultas geoespaciales** y **observabilidad**. Se evaluará diseño de arquitectura, calidad de código, optimización de consultas y claridad técnica.

## Stack requerido
- **Node.js + TypeScript**, **Express** o **NestJS** (justificar elección).
- **PostgreSQL 14+ con PostGIS**.
- **TypeORM** con migraciones (up/down).
- **Redis** (cache + locks).
- **Cola**: RabbitMQ o SQS (simulable localmente).
- **JWT + Refresh tokens** (rotación).
- **Tests**: Jest + SuperTest.
- **Docker Compose** (local).

## Non-Functional Requirements (SLOs)
- **Rendimiento** (en local con dataset provisto):
  - `GET /v1/properties?...` p95 **< 800 ms** sin cache.
  - `GET /v1/properties?...` p95 **< 300 ms** con cache.
  - **≤ 1% error rate** bajo carga sostenida.
- **Concurrencia**: evitar carreras con **idempotency keys** o **locks**.
- **Disponibilidad**: `/healthz` y `/readyz`, *graceful shutdown*.
- **Consistencia**: workers **al menos una vez** + **idempotencia** en consumidores.
- **Observabilidad**: logs JSON, `/metrics` (Prometheus) + trazas (OpenTelemetry).
- **Seguridad**: rate limit, helmet/CORS, validación de entrada, secretos por env, mitigaciones OWASP.
- **Multi-tenant**: `tenant_id` en entidades + aislamiento en queries y cache.

> **Validación lightweight sugerida (opcional, elegí la herramienta que prefieras):**
> - `autocannon http://localhost:3000/v1/properties?limit=50 -d 60 -c 200 --renderStatusCodes`
> - o un script simple de tu preferencia; incluí resultados (p95, error rate) en el README.

## Datos y Seed
- Generar **dataset sintético** con:
  - **1,000,000** propiedades, **2,000,000** anuncios, **1,500,000** transacciones.
  - Sectores, tipos y coordenadas simuladas realistas.
- Incluir **script idempotente** de seed (TS/SQL) y plan de índices/particionamiento.
- Adjuntar en el README **dos `EXPLAIN (ANALYZE, BUFFERS)`** de queries críticas y justificar índices elegidos.

## Requisitos funcionales

### 1) Modelado y CRUD avanzado
- Entidades: **Propiedades**, **Anuncios**, **Transacciones** (1:N / N:M).
- **Soft delete** + restauración.
- Validaciones sólidas y errores normalizados (p. ej. RFC 7807).

### 2) Autenticación y Autorización
- JWT + **refresh rotation** (invalidación de tokens comprometidos).
- Roles `user` / `admin`; enforcement de `tenant_id` en autorización.

### 3) Búsquedas y Optimización
- Filtros combinados (sector, tipo, precio, fecha, búsqueda simple por dirección).
- **Paginación por cursor** (no solo offset/limit).
- **Sorting** con lista blanca de campos.
- **Cache Redis** con **llave compuesta** y política de invalidación documentada (write-through / cache-aside).

### 4) Geoespacial (PostGIS)
- Filtro **por radio** desde punto.
- **Orden por proximidad** (KNN / `<->`).
- **Áreas por sector**.
- Respuesta **GeoJSON** (FeatureCollection).

### 5) Procesamiento Asíncrono y Masivo
- `POST /v1/imports` para subir **CSV ≥ 100k** filas (streaming).
- Pipeline: parse → validar → **upsert batch** → calcular `valuation`.
- Estado de import: `queued | running | completed | failed` + progreso.
- **Idempotency-Key** por import + **DLQ** + backoff/reintentos.

#### `valuation` (obligatorio)
- `valuation = area_m2 * precio_median_m2` donde `precio_median_m2` es la **mediana** por sector/tipo/ventana temporal.
- Explicar por qué **mediana** > **promedio** ante outliers.

### 6) Analytics
- Distribución por sector/tipo (conteos y %).
- Evolución mensual de precios (**p50/p90**).
- Sectores con mayor valorización YoY.
- Histograma de precios (bins configurables).

### 7) Observabilidad y Operativa
- Endpoints: `/healthz`, `/readyz`, `/metrics`.
- `Correlation-ID` por request.
- Auditoría para cambios críticos (quién, cuándo, qué).

## Entregables
- Código + **Docker Compose** (api, postgres, redis, queue).
- **OpenAPI/Swagger** en `/docs`.
- Tests (coverage objetivo **≥ 80%**).
- **ADRs** breves (framework, paginación, cache, índices/particiones).
- Diagramas: **C4 nivel 2** + **sequence** del import.
- README con:
  - Setup local + variables.
  - Comandos de migración y seed.
  - Cómo validar performance (resumen de tus métricas p95/error rate).
  - Estrategia de rollback y *zero-downtime* (nota técnica).
  - Checklist OWASP aplicado.

## Despliegue
- Free tier (Render/Railway/Fly.io/Neon) o similar.
- URL pública de la API + Swagger.
- Variables seguras (sin secretos en repo).

## Evaluación (rúbrica)
0–3 por ítem (0: ausente, 1: básico, 2: correcto, 3: excelente).  
- **Arquitectura & ADRs** (0–3)  
- **Modelo de datos & SQL/índices** (0–3)  
- **Rendimiento (SLOs)** (0–3)  
- **Concurrencia & idempotencia** (0–3)  
- **Asíncrono & DLQ** (0–3)  
- **Geoespacial PostGIS** (0–3)  
- **Seguridad & multi-tenant** (0–3)  
- **Observabilidad** (0–3)  
- **Calidad de código, tests (≥80%)** (0–3)  
- **DX: docs, swagger, scripts** (0–3)

> **Aprobación Senior**: ≥ 23/30 y sin rojos en **Seguridad** ni **Rendimiento**.

## Notas finales
- Podés elegir herramientas de medición a gusto; **incluí resultados** y cómo reproducirlos.
- Valoramos decisiones explícitas y trade-offs razonados.
