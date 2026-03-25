# API Serverless — Mercado de Intercambio de Partes de Motos

## Instrucción

Eres un agente de desarrollo. Tu tarea es generar **todos los archivos** de este proyecto, listos para ejecutar localmente. No omitas ningún archivo mencionado en la estructura de carpetas. Genera el código completo, sin placeholders ni comentarios tipo "TODO".

## Descripción General

Construir una **API REST serverless** para un mercado de intercambio de partes de motos. Los usuarios pueden **publicar partes** (nombre, tipo, precio) y **consultarlas** filtrando por tipo o categoría. Todo el sistema debe ejecutarse **localmente**, sin acceso a AWS real, utilizando `serverless-offline` y DynamoDB local.

---

## Arquitectura

```
Arquitectura: Serverless (Lambda Functions + REST API Gateway)
Runtime:      Node.js (v18+)
Framework:    Serverless Framework con plugin serverless-offline
Base de datos: DynamoDB Local
Ejecución:    100% local, sin cuenta AWS real
```

### Diagrama de Capas

```
┌─────────────────────────────────┐
│         Cliente HTTP            │
│         (curl / HTTP)           │
└──────────────┬──────────────────┘
               │ HTTP
┌──────────────▼──────────────────┐
│   API Gateway (serverless-      │
│   offline simula localmente)    │
└──────────────┬──────────────────┘
               │
┌──────────────▼──────────────────┐
│      Lambda Functions           │
│  (handlers desacoplados)        │
├─────────────────────────────────┤
│       Business Logic            │
│  (servicios / lógica de negocio)│
├─────────────────────────────────┤
│       Repositories              │
│  (acceso a datos con AWS SDK)   │
├─────────────────────────────────┤
│          Model                  │
│  (esquema/entidad de Parte)     │
└──────────────┬──────────────────┘
               │
┌──────────────▼──────────────────┐
│       DynamoDB Local            │
│   (docker o jar standalone)     │
└─────────────────────────────────┘
```

---

## Estructura de Carpetas

```
mercado-motos-serverless/
├── serverless.yml               # Configuración de Serverless Framework
├── package.json
├── .env                         # Variables de entorno (DYNAMODB_ENDPOINT, etc.)
├── src/
│   ├── handlers/                # Lambda function handlers (entry points)
│   │   ├── crearParte.js        # Handler para POST /partes
│   │   └── listarPartes.js      # Handler para GET /partes?tipo=x
│   ├── business/                # Capa de lógica de negocio
│   │   └── partesService.js     # Validaciones y reglas de negocio
│   ├── repositories/            # Capa de acceso a datos
│   │   └── partesRepository.js  # Operaciones CRUD contra DynamoDB
│   └── models/                  # Modelos / Entidades
│       └── Parte.js             # Clase o schema de la entidad Parte
├── seed-data.json               # Datos semilla para DynamoDB
├── scripts/
│   ├── start-dev.sh             # Inicia serverless-offline + DynamoDB local
│   ├── seed.js                  # Script para poblar datos mínimos en DynamoDB
│   └── create-table.js          # Script para crear la tabla en DynamoDB local
└── tests/
    ├── crearParte.test.js
    └── listarPartes.test.js
```

---

## Modelo de Datos

### Entidad: `Parte`

| Campo       | Tipo     | Descripción                                | Requerido |
|-------------|----------|--------------------------------------------|-----------| 
| `id`        | `String` | Identificador único (UUID v4)              | Sí (auto) |
| `nombre`    | `String` | Nombre de la parte (ej: "Filtro de aceite")| Sí        |
| `tipo`      | `String` | Tipo/categoría (ej: "motor", "frenos", "eléctrico", "suspensión", "carrocería") | Sí |
| `precio`    | `Number` | Precio en la moneda local                  | Sí        |
| `createdAt` | `String` | Fecha ISO 8601 de creación                 | Sí (auto) |

### Tabla DynamoDB

```yaml
Nombre de tabla: PartesMoto
Partition Key: id (String)
GSI (Global Secondary Index):
  - Nombre: TipoIndex
    Partition Key: tipo (String)
    Sort Key: createdAt (String)
```

El GSI `TipoIndex` es necesario para soportar eficientemente la consulta `GET /partes?tipo=x`.

---

## Endpoints REST

### 1. `POST /partes` — Registrar una parte

**Descripción:** Crea una nueva parte de moto en el sistema.

**Request Body (JSON):**
```json
{
  "nombre": "Filtro de aceite K&N",
  "tipo": "motor",
  "precio": 15000
}
```

**Respuesta exitosa (201):**
```json
{
  "message": "Parte registrada exitosamente",
  "parte": {
    "id": "a1b2c3d4-e5f6-7890-abcd-ef1234567890",
    "nombre": "Filtro de aceite K&N",
    "tipo": "motor",
    "precio": 15000,
    "createdAt": "2026-03-24T10:00:00.000Z"
  }
}
```

**Validaciones:**
- `nombre`: obligatorio, string no vacío, máximo 100 caracteres.
- `tipo`: obligatorio, debe ser uno de los tipos válidos: `motor`, `frenos`, `eléctrico`, `suspensión`, `carrocería`, `transmisión`, `escape`, `accesorios`.
- `precio`: obligatorio, número positivo mayor a 0.

**Errores:**
- `400 Bad Request`: si falta algún campo o los valores son inválidos.
- `500 Internal Server Error`: si falla la escritura en DynamoDB.

---

### 2. `GET /partes?tipo=x` — Listar partes por tipo

**Descripción:** Retorna todas las partes del tipo especificado.

**Query Parameters:**
| Parámetro | Tipo     | Requerido | Descripción              |
|-----------|----------|-----------|--------------------------|
| `tipo`    | `String` | Sí        | Tipo de parte a filtrar  |

**Ejemplo de request:**
```
GET /partes?tipo=motor
```

**Respuesta exitosa (200):**
```json
{
  "tipo": "motor",
  "cantidad": 2,
  "partes": [
    {
      "id": "a1b2c3d4-...",
      "nombre": "Filtro de aceite K&N",
      "tipo": "motor",
      "precio": 15000,
      "createdAt": "2026-03-24T10:00:00.000Z"
    },
    {
      "id": "f6e5d4c3-...",
      "nombre": "Pistón 150cc",
      "tipo": "motor",
      "precio": 25000,
      "createdAt": "2026-03-24T09:30:00.000Z"
    }
  ]
}
```

**Errores:**
- `400 Bad Request`: si no se proporciona el parámetro `tipo` o su valor no es un tipo válido.
- `200` con array vacío: si no existen partes del tipo solicitado.

---

## Configuración del Proyecto

### `serverless.yml`

```yaml
service: mercado-motos-serverless

frameworkVersion: '3'

provider:
  name: aws
  runtime: nodejs18.x
  stage: dev
  region: us-east-1
  environment:
    DYNAMODB_TABLE: PartesMoto
    DYNAMODB_ENDPOINT: http://localhost:8000
    IS_OFFLINE: true

plugins:
  - serverless-offline
  - serverless-dynamodb

custom:
  dynamodb:
    stages:
      - dev
    start:
      port: 8000
      inMemory: true
      migrate: true
      seed: true
    seed:
      domain:
        sources:
          - table: PartesMoto
            sources: [./seed-data.json]

functions:
  crearParte:
    handler: src/handlers/crearParte.handler
    events:
      - http:
          path: partes
          method: post
          cors: true

  listarPartes:
    handler: src/handlers/listarPartes.handler
    events:
      - http:
          path: partes
          method: get
          cors: true

resources:
  Resources:
    PartesMotoDB:
      Type: AWS::DynamoDB::Table
      Properties:
        TableName: PartesMoto
        AttributeDefinitions:
          - AttributeName: id
            AttributeType: S
          - AttributeName: tipo
            AttributeType: S
          - AttributeName: createdAt
            AttributeType: S
        KeySchema:
          - AttributeName: id
            KeyType: HASH
        GlobalSecondaryIndexes:
          - IndexName: TipoIndex
            KeySchema:
              - AttributeName: tipo
                KeyType: HASH
              - AttributeName: createdAt
                KeyType: RANGE
            Projection:
              ProjectionType: ALL
        BillingMode: PAY_PER_REQUEST
```

### Dependencias (`package.json`)

```json
{
  "name": "mercado-motos-serverless",
  "version": "1.0.0",
  "description": "API serverless para mercado de intercambio de partes de motos",
  "scripts": {
    "dev": "serverless offline start",
    "seed": "node scripts/seed.js",
    "create-table": "node scripts/create-table.js"
  },
  "dependencies": {
    "@aws-sdk/client-dynamodb": "^3.0.0",
    "@aws-sdk/lib-dynamodb": "^3.0.0",
    "uuid": "^9.0.0"
  },
  "devDependencies": {
    "serverless": "^3.0.0",
    "serverless-offline": "^13.0.0",
    "serverless-dynamodb": "^0.2.0"
  }
}
```

---

## Implementación por Capas

### 1. Capa `models/` — Entidad Parte

Archivo: `src/models/Parte.js`

- Exportar una clase o función factory `Parte` que:
  - Reciba `nombre`, `tipo` y `precio`.
  - Genere automáticamente un `id` con `uuid.v4()`.
  - Genere automáticamente `createdAt` con `new Date().toISOString()`.
  - Valide los tipos permitidos.

### 2. Capa `repositories/` — Acceso a Datos

Archivo: `src/repositories/partesRepository.js`

- Configurar el cliente DynamoDB con el endpoint local (`http://localhost:8000`).
- Usar `@aws-sdk/client-dynamodb` y `@aws-sdk/lib-dynamodb` (Document Client).
- Implementar dos operaciones:
  - `guardarParte(parte)`: usa `PutCommand` para insertar un item en la tabla `PartesMoto`.
  - `obtenerPartesPorTipo(tipo)`: usa `QueryCommand` sobre el `TipoIndex` GSI para filtrar por tipo.
- El endpoint de DynamoDB debe configurarse condicionalmente: si `IS_OFFLINE` es `true`, usar `http://localhost:8000`; de lo contrario, dejar que el SDK use el default de AWS.

### 3. Capa `business/` — Lógica de Negocio

Archivo: `src/business/partesService.js`

- Importar el repository y el modelo.
- `registrarParte(datos)`:
  - Validar campos obligatorios (nombre, tipo, precio).
  - Validar que el tipo esté en la lista de tipos permitidos.
  - Validar que el precio sea un número positivo.
  - Crear instancia del modelo `Parte`.
  - Llamar al repository para guardar.
  - Retornar la parte creada.
- `buscarPartesPorTipo(tipo)`:
  - Validar que el tipo no esté vacío y sea un tipo válido.
  - Llamar al repository para obtener las partes.
  - Retornar el resultado.

### 4. Capa `handlers/` — Lambda Functions

Cada handler debe:
- Parsear el input (body para POST, queryStringParameters para GET).
- Delegar al service correspondiente.
- Retornar un objeto con `statusCode`, `headers` (CORS) y `body` (JSON stringificado).
- Manejar errores y retornar códigos HTTP apropiados.

#### `src/handlers/crearParte.js`

```javascript
module.exports.handler = async (event) => {
  // 1. Parsear event.body (JSON)
  // 2. Llamar a partesService.registrarParte(datos)
  // 3. Retornar 201 con la parte creada
  // 4. Capturar errores de validación → 400
  // 5. Capturar errores internos → 500
};
```

#### `src/handlers/listarPartes.js`

```javascript
module.exports.handler = async (event) => {
  // 1. Extraer tipo de event.queryStringParameters
  // 2. Llamar a partesService.buscarPartesPorTipo(tipo)
  // 3. Retornar 200 con la lista de partes
  // 4. Capturar errores de validación → 400
  // 5. Capturar errores internos → 500
};
```

---

## Headers CORS en Respuestas

Todas las respuestas de los handlers deben incluir:

```javascript
headers: {
  "Content-Type": "application/json",
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Credentials": true
}
```

---

## Datos Semilla (Seed Data)

Archivo: `seed-data.json`

Poblar la tabla con al menos **6 registros** representativos:

```json
[
  { "id": "1", "nombre": "Filtro de aceite K&N", "tipo": "motor", "precio": 15000, "createdAt": "2026-01-15T10:00:00Z" },
  { "id": "2", "nombre": "Pastillas de freno Brembo", "tipo": "frenos", "precio": 22000, "createdAt": "2026-01-16T11:00:00Z" },
  { "id": "3", "nombre": "Bobina de encendido", "tipo": "eléctrico", "precio": 8500, "createdAt": "2026-01-17T12:00:00Z" },
  { "id": "4", "nombre": "Amortiguador trasero YSS", "tipo": "suspensión", "precio": 45000, "createdAt": "2026-01-18T09:30:00Z" },
  { "id": "5", "nombre": "Cadena de transmisión DID", "tipo": "transmisión", "precio": 18000, "createdAt": "2026-01-19T14:00:00Z" },
  { "id": "6", "nombre": "Pistón 150cc Wiseco", "tipo": "motor", "precio": 32000, "createdAt": "2026-01-20T08:45:00Z" }
]
```

---

## Orden de Implementación

Generar los archivos en este orden:

1. `package.json`
2. `serverless.yml`
3. `src/models/Parte.js`
4. `src/repositories/partesRepository.js`
5. `src/business/partesService.js`
6. `src/handlers/crearParte.js`
7. `src/handlers/listarPartes.js`
8. `seed-data.json`
9. `scripts/create-table.js`
10. `scripts/seed.js`
11. `scripts/start-dev.sh`

---

## Scripts de Desarrollo

### Levantar entorno local

```bash
# 1. Instalar dependencias
npm install

# 2. Instalar DynamoDB local (si se usa el plugin)
npx serverless dynamodb install

# 3. Iniciar serverless-offline (incluye DynamoDB local)
npm run dev
# Esto levanta:
#   - API Gateway simulado en http://localhost:3000
#   - DynamoDB local en http://localhost:8000
```

### Probar con curl

```bash
# Crear una parte
curl -X POST http://localhost:3000/dev/partes \
  -H "Content-Type: application/json" \
  -d '{"nombre": "Espejo retrovisor", "tipo": "accesorios", "precio": 5000}'

# Listar partes por tipo
curl "http://localhost:3000/dev/partes?tipo=motor"
```

---

## Manejo de Errores

Todas las respuestas de error deben seguir este formato:

```json
{
  "error": "Descripción del error",
  "statusCode": 400
}
```

| Código | Cuándo                                            |
|--------|---------------------------------------------------|
| `201`  | Parte creada exitosamente                         |
| `200`  | Consulta exitosa                                  |
| `400`  | Campos faltantes, tipo inválido, precio inválido  |
| `500`  | Error interno del servidor / falla en DynamoDB    |

---

## Restricciones y Reglas

1. **Sin acceso a AWS real.** Todo debe correr localmente.
2. **Funciones desacopladas.** Cada endpoint es un handler Lambda independiente.
3. **Capas bien separadas.** No mezclar lógica de negocio con acceso a datos ni con manejo HTTP.
4. **AWS SDK v3.** Usar `@aws-sdk/client-dynamodb` y `@aws-sdk/lib-dynamodb`.
5. **Sin frameworks HTTP adicionales.** No usar Express ni Fastify; los handlers reciben directamente el `event` de API Gateway.
6. **UUIDs para IDs.** Usar `uuid` v4 para generar identificadores únicos.
7. **Validación en la capa de negocio.** No en los handlers ni en el repository.

---

## Lo que NO debes hacer

- No usar TypeScript.
- No agregar dependencias que no estén listadas en este documento.
- No dejar código placeholder ni comentarios tipo "TODO".
- No usar Express, Fastify ni ningún framework HTTP.
- No crear un frontend; este proyecto es solo API.
- No crear tests a menos que se pida explícitamente.
- No conectar a servicios de AWS reales.

---

## Verificación Final

Antes de considerar el proyecto completo, verificar:

1. Ejecutar `npm install` y confirmar que termina sin errores.
2. Ejecutar `npm run dev` y confirmar que serverless-offline y DynamoDB local inician correctamente.
3. Enviar `POST /partes` con datos válidos y confirmar respuesta 201 con el objeto creado.
4. Enviar `POST /partes` con datos inválidos (sin nombre, tipo incorrecto, precio negativo) y confirmar respuesta 400 con mensaje de error.
5. Enviar `GET /partes?tipo=motor` y confirmar que retorna las partes de tipo "motor".
6. Enviar `GET /partes?tipo=inexistente` y confirmar que retorna 200 con array vacío.
7. Enviar `GET /partes` sin parámetro `tipo` y confirmar que retorna 400.
8. Verificar que la tabla `PartesMoto` contiene los datos semilla.
9. Verificar que las capas (handlers, business, repositories, models) están correctamente separadas sin dependencias cruzadas.
10. Confirmar que no hay imports ni llamadas a servicios de AWS reales.
