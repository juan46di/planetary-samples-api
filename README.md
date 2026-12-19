# Planetary Samples API

API de catálogo para muestras de exploración planetaria, construida con NestJS. Expone operaciones CRUD mediante REST y GraphQL, y sirve una interfaz web desde el mismo servidor. El almacenamiento de muestras es en memoria: los cambios se pierden al reiniciar el proceso.

## Requisitos e instalación

- Node.js 20 o posterior
- npm

```bash
npm install
```

Los scripts de inicio cargan las variables de `.env`. Crea el archivo local a partir de la plantilla (el archivo `.env` está ignorado por Git):

```powershell
Copy-Item .env.example .env
```

En macOS/Linux usa `cp .env.example .env`. `PORT` usa `3000` por defecto. Para habilitar telemetría de NestJS Observe, ejecuta `npx @nestjs/observe link` y aprueba el código; esto agrega las credenciales locales a `.env`.

## Ejecutar y verificar

```bash
# Desarrollo con recarga automática
npm run start:dev

# Compilar y ejecutar
npm run build
npm run start:prod

# Pruebas y lint
npm test
npm run test:e2e
npm run lint
```

Abre `http://localhost:3000` para usar la interfaz. El selector REST / GraphQL cambia el transporte de las operaciones; ambos consumen el mismo servicio de muestras. El endpoint GraphQL está en `POST /graphql` y la interfaz GraphiQL está disponible en `/graphql`.

## Interfaz web

La carpeta `public/` se publica con `@nestjs/serve-static`. La página permite listar, crear, editar y eliminar muestras, y cambiar entre REST y GraphQL sin salir del sitio. No requiere un servidor frontend separado ni dependencias JavaScript en el navegador.

## API REST

La API está disponible en `/samples`; `GET /health` ofrece una comprobación básica del servidor.

| Método | Ruta | Descripción |
|---|---|---|
| `GET` | `/samples` | Lista las muestras; filtros opcionales `status` y `sector`. |
| `GET` | `/samples/:id` | Obtiene una muestra por UUID. |
| `POST` | `/samples` | Crea una muestra y responde `201`. |
| `PATCH` | `/samples/:id` | Actualiza parcialmente una muestra. |
| `DELETE` | `/samples/:id` | Elimina una muestra. |

Ejemplo de creación:

```http
POST /samples
Content-Type: application/json

{
  "title": "Cristal de regolito",
  "description": "Fragmento recuperado en una planicie mineral.",
  "properties": ["Crystalline"],
  "sector": "Cráter Norte"
}
```

`title`, `description`, `properties` y `sector` son obligatorios. `status` y `collectedAt` son opcionales; el servicio usa `Quarantined` y la fecha actual cuando se omiten. `PATCH` acepta cualquier subconjunto de estos campos. Los valores admitidos para `status` son `Quarantined`, `Scanning`, `Cataloged` y `Decommissioned`; las propiedades son `Radioactive`, `Organic`, `Crystalline` y `Volatile`; los sectores son `Cráter Norte`, `Subsuelo Alpha` y `Zona Abisal`. Los UUID desconocidos responden `404`.

## API GraphQL

El esquema GraphQL se genera desde código y comparte el mismo servicio, validaciones de DTO y catálogo en memoria que REST.

Listar y filtrar:

```graphql
query {
  samples(status: CATALOGED, sector: CRATER_NORTE) {
    id
    title
    description
    status
    properties
    collectedAt
    sector
  }
}
```

Obtener una muestra:

```graphql
query Sample($id: ID!) {
  sample(id: $id) {
    id
    title
    status
  }
}
```

Crear, actualizar y eliminar:

```graphql
mutation CreateSample($input: CreateSampleInput!) {
  createSample(input: $input) {
    id
    title
    status
  }
}
```

Variables para crear:

```json
{
  "input": {
    "title": "Cristal de regolito",
    "description": "Fragmento recuperado en una planicie mineral.",
    "properties": ["CRYSTALLINE"],
    "sector": "CRATER_NORTE"
  }
}
```

```graphql
mutation UpdateSample($id: ID!, $input: UpdateSampleInput!) {
  updateSample(id: $id, input: $input) {
    id
    title
    status
  }
}

mutation RemoveSample($id: ID!) {
  removeSample(id: $id) {
    id
    title
  }
}
```

En GraphQL los enums usan sus nombres de código (`CATALOGED`, `CRATER_NORTE`, `CRYSTALLINE`); los valores de entrada de los DTO REST usan los valores legibles mostrados arriba.

## AOP y validación

La aplicación aplica preocupaciones transversales mediante el ciclo de vida de NestJS. `LoggingInterceptor`, registrado globalmente, registra el inicio, duración y resultado/error de cada operación REST y resolver GraphQL sin duplicar esa lógica en cada controlador. `AllExceptionsFilter` estandariza las respuestas de error HTTP y deja que Apollo formatee los errores GraphQL. El `ValidationPipe` global aplica las reglas de los DTO y rechaza propiedades no declaradas. Esta separación mantiene la lógica de catálogo en `SamplesService` y los aspectos transversales fuera de los casos de uso.

## Control de calidad del repositorio

`.gitignore` excluye `node_modules/` y los archivos `.env` para evitar versionar dependencias instaladas y credenciales locales.
