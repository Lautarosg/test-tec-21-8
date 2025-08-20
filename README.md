
- **bun**
- **duckdb**..
- **Cola**: zeroMQ
- **JWT + Refresh tokens** (rotación).
- **Tests**: bun test runner + SuperTest.
- **Docker Compose** para levantar todo.

---

## **Core Requirements** ✅

### 1) Modelado y CRUD avanzado
- Entidades: **Propiedades**, **Anuncios**, **Transacciones** (1:N / N:M).
- **Soft delete** + restauración.
- Validaciones sólidas y errores normalizados (RFC 7807 o similar).
- Multi-tenant con `tenant_id` en entidades y queries.

### 2) Dataset inicial
- **100,000 propiedades**, **200,000 anuncios**, **150,000 transacciones**.  
- Sectores, tipos y coordenadas simuladas realistas.  
- Script idempotente de seed (TS/SQL).  
- Documentar cómo escalar a 1M+ registros y plan de índices/particionamiento.

### 3) Performance (SLOs core)
**Condiciones de prueba**: dataset provisto, máquina local, sin CDN, carga sostenida 60 seg con `autocannon` o similar.
- `GET /v1/properties?...` **p95 ≤ 800 ms** sin cache.
- `GET /v1/properties?...` **p95 ≤ 300 ms** con cache.
- ≤ **1% error rate** bajo 200 conexiones concurrentes.

### 4) Búsquedas y optimización
- Filtros combinados (sector, tipo, precio, fecha, búsqueda simple por dirección).
- **Paginación por cursor**.
- **Sorting** con lista blanca de campos.
- **Cache Redis** con llave compuesta y política de invalidación documentada.

### 5) Autenticación y autorización
- JWT con refresh rotation (invalidación de tokens comprometidos).
- Roles `user` / `admin`; enforcement de `tenant_id` en autorización.

### 6) Geoespacial (PostGIS)
- Filtro por radio desde punto.
- Orden por proximidad (`<->`).
- Respuesta en formato **GeoJSON**.

### 7) Procesamiento asíncrono
- `POST /v1/imports` para subir CSV de ≥ 100k filas (streaming).
- Pipeline: parse → validar → upsert batch → calcular `valuation`.
- Idempotency-Key por import.

---
## 📂 Entregables

- Código + `docker-compose.yml` (API, Postgres, Redis, queue).
- **OpenAPI/Swagger** en `/docs`.
- Tests con cobertura ≥ 80%.
- README con:
  - Setup local y variables env.
  - Comandos de migración y seed.
  - Estrategia de invalidación de cache.
  - Cómo validar performance (incluyendo métricas obtenidas).
  - Checklist OWASP aplicado.
