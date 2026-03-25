# API Serverless — Mercado de Intercambio de Partes de Motos

Este proyecto es una API REST serverless construida con Node.js, Serverless Framework y DynamoDB Local. Permite registrar y consultar partes de motocicletas.

Toda la ejecución se realiza **localmente**, sin requerir una cuenta real de AWS.

## Requisitos Previos

- Node.js (v18 o superior)
- Java Runtime Environment (JRE) versión 8.x o superior (requerido para ejecutar DynamoDB Local)

## Guía de Inicio Rápido

Sigue estos pasos para levantar el sistema en tu máquina local:

### 1. Instalar dependencias del proyecto

Abre una terminal en la raíz del proyecto (`mercado-motos-serverless`) y ejecuta:

```bash
npm install
```

### 2. Instalar DynamoDB Local

El proyecto utiliza un plugin para ejecutar DynamoDB de forma local. Debes instalar los binarios locales ejecutando:

```bash
npx serverless dynamodb install
```

*(Nota: Este paso descarga la versión standalone de DynamoDB que requiere Java para ejecutarse).*

### 3. Iniciar el Servidor de Desarrollo

Una vez instaladas las dependencias y DynamoDB Local, puedes levantar la API y la base de datos simultáneamente con:

```bash
npm run dev
```

Este comando levanta:
- **API Gateway (simulado):** en `http://localhost:3000`
- **DynamoDB Local:** en `http://localhost:8000` (con tabla `PartesMoto` creada y poblada con datos semilla)

*(Opcional: Si estás en Linux/macOS o usas Git Bash en Windows, también puedes iniciar el proyecto usando `./scripts/start-dev.sh`).*

---

## Probar la API (Ejemplos con cURL)

La API estará disponible en `http://localhost:3000/dev/partes`.

### Registrar una Parte (POST)

```bash
curl -X POST http://localhost:3000/dev/partes \
  -H "Content-Type: application/json" \
  -d '{
    "nombre": "Espejo retrovisor deportivo",
    "tipo": "accesorios",
    "precio": 5000
  }'
```
*Tipos válidos:* `motor`, `frenos`, `eléctrico`, `suspensión`, `carrocería`, `transmisión`, `escape`, `accesorios`.

### Listar Partes por Tipo (GET)

```bash
curl "http://localhost:3000/dev/partes?tipo=motor"
```

---

## Estructura de Carpetas

* `src/handlers`: Controladores de entrada (Lambda functions).
* `src/business`: Lógica de negocio y validaciones.
* `src/repositories`: Capa de acceso a base de datos (DynamoDB SDK).
* `src/models`: Modelos y estructuras de las entidades base.
* `scripts`: Utilidades para manejar la DB local e inicio rápido.
* `serverless.yml`: Configuración de recursos (Funciones Lambda, Tabla Dynamo DB, Plugins).
* `seed-data.json`: Datos precargados al iniciar DynamoDB local.

## Solución de Problemas Comunes

- **Error al iniciar DynamoDB local (`Error: spawn java ENOENT`)**: Significa que no tienes Java instalado en tu equipo o no está configurado en tu variable de entorno `PATH`.
- **Puerto ocupado**: Si `npm run dev` falla porque el puerto 3000 o 8000 está en uso, debes detener el proceso que lo está usando o modificar la configuración en `serverless.yml`.
