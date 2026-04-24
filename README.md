# Serverless Cotalker API Template

## Estructura y Convenciones del Proyecto

Este repositorio es una plantilla para APIs serverless con AWS Lambda, diseñada bajo principios de arquitectura limpia y buenas prácticas. Sigue una estructura inspirada en NestJS con adaptaciones para entornos serverless.

## Estructura de Directorios

```
src/
├── advanced-example/       # Ejemplo avanzado con validaciones complejas
├── basic-example/          # Ejemplo básico, ideal como punto de partida para nuevos módulos
├── common/                 # Código y recursos compartidos
│   ├── libs/               # Librerías utilitarias
│   ├── middlewares/        # Middlewares reutilizables
│   ├── providers/          # Providers reutilizables
│   └── types/              # Tipos comunes
└── config/                 # Configuración global del proyecto
```

¿Cómo crear un nuevo módulo?
Copia la estructura de basic-example y/o advanced-example. Cada módulo es autocontenido y debe tener su propio index.ts como entry point.

## Ejecución del Proyecto

1. Usar la versión correcta de Node.js definida en `.nvmrc`:

```
nvm use
```

2. Instalar dependencias

```
npm i
```

3. Configuración de ESLint en VSCode (Flat Config)

Es posible que VSCode presente problemas a la hora de utilizar ESLint 9.x en modo Flat Config. Esto impide que se reconozca correctamente las reglas y configuraciones por defecto.

Para asegurar que ESLint funcione correctamente en VSCode con la configuración flat, debes agregar la siguiente línea al archivo `.vscode/settings.json` de tu proyecto (o en tu configuración global de usuario):

```
{
  "eslint.experimental.useFlatConfig": true
}

```

## Desarrollo Local

Para ejecutar localmente con Serverless Offline:

```
npm run offline
```

Esto iniciará un servidor local en http://localhost:3000 con hot-reloading.

Si deseas iniciar el servidor en un entorno específico, puedes hacerlo así:

```
npm run offline -- --param="NODE_ENV=[ENTORNO]" 
```

Donde [ENTORNO] puede ser uno de los siguientes valores:

- `local`: Úsalo para desarrollos y configuraciones que solo funcionarán en tu computador local.
- `stg` (staging): Recomendado para pruebas en un entorno que simula el de producción, sin afectar datos reales. Ideal para validar endpoints y nuevas funcionalidades.
- `prd` (producción): Utiliza este entorno solo cuando necesites interactuar con los endpoints reales del sistema del cliente.

## Deploy

### Entorno de Staging (STG):

```
npm run deploy
```

### Entorno de Producción (PRD):

```
npm run deploy:prd
```

## Ver logs en tiempo real de un endpoint deployado

Para ver los logs en tiempo real de un endpoint específico en AWS Lambda, utiliza el siguiente comando:

```
npx sls logs -f <nombre-endpoint> -s <stage> --tail
```

- `<nombre-endpoint>` corresponde al nombre exacto de la función declarada en el archivo `serverless/functions.yml`
- `<stage>` normalmente será stg o prd según tu entorno.

## Estándares de Desarrollo

1. Kebab-case para nombres de archivos y directorios (mi-modulo.handler.ts).
2. Tipado estricto en todas partes siempre que sea posible.
3. Validaciones centralizadas en esquemas.
4. Configuraciones en archivos dedicados.
5. Código modular y autocontenido.

## Nomenclatura

- Handlers: [nombre-modulo].handler.ts
- Services: [nombre-modulo].schema.ts o [nombre].service.ts
- Esquemas: [nombre-modulo].schema.ts (ej: user-body.schema.ts) o [nombre].schema.ts
- Middlewares: [nombre].middleware.ts
- Tipos: [nombre].type.ts
- Configuraciones: [nombre].config.ts
- Interfaces: [nombre].interface.ts
- Providers: [nombre].provider.ts
- Serializers: [nombre].serializer.ts
- Bootstrap: [nombre].bootstrap.ts

## Principios de Diseño

### Estructura Modular

Cada módulo/funcionalidad debe ser autónomo y autocontenido. Cada fichero creado debe ser específico para el módulo creado:

```
mi-modulo/
├── mi-modulo.handler.ts
├── index.ts        # Punto de entrada del módulo
├── middlewares/    # Middlewares específicos
├── services/       # Servicios específicos
├── providers/      # Providers específicos
├── serializers/    # Serializers específicos
├── schemas/        # Esquemas Zod
├── types/          # Tipos específicos
├── interfaces/     # Interfaces específicos
├── config/         # Configuraciones locales
└── bootstrap.ts    # Bootstrap
```

### Manejo de Datos y Servicios
- **Providers**: Toda interacción con librerías de terceros o servicios externos debe estar aislada en un provider. El Service no debe saber *cómo* se llama a la API externa, solo usar el método del provider.
- **Serializers**: No devuelvas el objeto de base de datos o de la API externa directamente. Pásalo por un serializer para limpiar el JSON de salida.
- **Bootstrap**: Utilízalo para instanciar lógica pesada o patrones de diseño (como Factory) una sola vez, manteniendo el handler limpio.

### Handlers

Los handlers deben ser en lo posible **cortos** y **específicos**. Recordar que la función principal del handler es **solo orquestar**, nunca debe contener lógica compleja ni validaciones. Ejemplo ideal:

```
const handler = async (event: ValidatedEvent) => {
  // Solo llamadas al service o lógica de negocio
  return formatJSONResponse({ data }, 200);
};
```

### Ejemplos y pruebas rápidas

- Cada módulo de ejemplo (basic-example, advanced-example, etc.) incluye un archivo .http que contiene ejemplos de peticiones CURL.
- Puedes usar estos ficheros directamente en Postman o simplemente copiarlos para hacer pruebas rápidas desde terminal.
- Así puedes verificar fácilmente cómo debe ser el request y qué esperar en la respuesta.

## Validaciones y Middleware

- Todas las validaciones se implementan como middleware (middy).
- No se debe validar directamente en el handler. Esto asegura desacoplar lógica de negocio de la validación.

Incluimos middlewares para:

- Validación de datos (validate-schema.middleware.ts)
- Rate Limiting (rate-limiter.middleware.ts)
- Autenticación y permisos (auth.middleware.ts)
- Protecciones esenciales (wrapper.middleware.ts): manejo de errores, parsing de body, normalización de headers, security headers y rate limiting

Recuerda que puedes crear middlewares personalizados para tu módulo y agregarlos en la carpeta del módulo. Para más información, ver el ejemplo avanzado.

Este template ya incluye dos middlewares que pueden ser utilizados en los endpoints

Todas las validaciones deben implementarse en middlewares usando `middy`:

### Uso de authMiddleware

El `authMiddleware` restringe el acceso a endpoints según compañía y permisos del usuario autenticado.

Comportamiento:

- Bypass en local: si `NODE_ENV === "local"` el middleware no ejecuta autenticación (útil para desarrollo).
- Header Authorization requerido: acepta Bearer <token> o UServices <token>.
- Usuario desde Cotalker: se consulta `GET /api/users/me` con el token.
- Validación de compañía: se compara la compañía del usuario (`user.company._id`) contra los valores configurados en `tenantConfig`. Si el `_id` del usuario no está incluido en tenantConfig, se responde `403 Forbidden`.
- Verificación de permisos: se exige que el usuario tenga todos los permisos recibidos como parámetros (via permissionsV2). Si falta alguno, se responde 403 Forbidden.
- Si todo es correcto, el middleware inyecta `event.user` para uso dentro del handler.

Archivo de configuración de tenant (ejemplo):

```
export const tenantConfig = {
  company_id: "object_id"
  // Puedes añadir más entradas si manejas múltiples ids:
  // copec: "68c07f9da32bff6f8e8c0404"
};

```

El middleware evalúa `Object.values(tenantConfig)`, por lo que puedes definir una o varias entradas con valores string (ids de compañía) y todas serán consideradas válidas.

Ejemplo de uso: Para proteger un endpoint que solo puede ser accedido por usuarios con el permiso "permiso:example":

```
import { authMiddleware } from "../common/middlewares";

// ...
export const main = middy(myHandler)
  .use(wrapperMiddleware)
  .use(authMiddleware("permiso:example"));
```

Puedes agregar múltiples permisos separados por coma, por ejemplo:

```
.use(authMiddleware("permiso:example", "permiso:admin"))
```

El usuario deberá tener todos los permisos para acceder al endpoint.

En caso de no ingresar nigún permiso, solo se verificará que el token sea válido.

**Nota**: Si necesitas acceder al usuario autenticado dentro del handler, puedes obtenerlo de `event.user` ya que el middleware lo inyecta al evento.

### Middlewares Esenciales (Wrapper)

El `wrapper.middleware` incluye todo lo necesario para la mayoría de casos:

```
export const wrapperMiddleware = [
  httpErrorHandler(),                         // Manejo de errores centralizado
  rateLimiterMiddleware(rateLimiterConfig),   // Limitación de requests con los valores de config
  httpEventNormalizer(),                      // Normaliza eventos HTTP (query/body/path/headers vacíos -> {})
  httpHeaderNormalizer(),                     // Normalización de headers
  jsonBodyParser(),                           // Parsing de JSON
  httpSecurityHeaders()                       // Headers de seguridad
];
```

## Configuraciones Centralizadas

### Manejo de Errores

El manejo de errores en este proyecto es centralizado y uniforme gracias al middleware `httpErrorHandler` de Middy, en conjunto con la librería `http-errors` (usada aquí como `createHttpError`).

#### ¿Cómo funciona el flujo de errores?

- Si ocurre un error dentro de cualquier handler, service o middleware, este debe ser “lanzado” usando `createHttpError`.
- El middleware `httpErrorHandler` captura ese error, lo formatea y envía la respuesta HTTP adecuada al cliente (status code y mensaje).
- Los errores no controlados también serán capturados y enviados como error 500.

#### Cómo lanzar errores personalizados

Se recomienda nunca lanzar errores genéricos (como `throw new Error('algo')`). En su lugar, utiliza los métodos de `createHttpError` que representan errores HTTP estándar, por ejemplo:

- **Error 400 (Bad Request)**: `throw new createHttpError.BadRequest("Parámetros inválidos");`
- **Error 401 (Unauthorized):** `throw new createHttpError.Unauthorized("Token inválido o ausente");`
- **Error 403 (Forbidden):** `throw new createHttpError.Forbidden("No tienes permisos para acceder");`
- **Error 404 (Bad Request):** `throw new createHttpError.NotFound("Recurso no encontrado");`
- **Error 422 (Unprocessable Entity):** `throw new createHttpError.UnprocessableEntity("El formato enviado es inválido");`
- **Error 500 (Internal Server Error):** `throw new createHttpError.InternalServerError("Error inesperado en el servidor");`

#### Errores personalizados

Si necesitas lanzar un error HTTP con un status code y mensaje personalizado, puedes usar el constructor general de `createHttpError`:

```
throw new createHttpError(409, "El recurso ya existe", { expose: true });
```

- El primer argumento es el código de estado HTTP.
- El segundo argumento es el mensaje de error.
- El tercer argumento puede incluir opciones adicionales (como `{ expose: true }` para mostrar el mensaje al cliente).

### Rate Limiting

- Configuración por defecto en `config/rate-limiter.config.ts` (15 requests/min por IP)
- Puedes sobrescribir el rate limiter por endpoint o módulo creando un config personalizado.

```
import { RateLimiterMemory } from "rate-limiter-flexible";

// Configuración por defecto: 15 requests por minuto
export const rateLimiterConfig = new RateLimiterMemory({
  points: 15,    // Requests
  duration: 60   // Segundos
});
```

### Variables de Entorno

- Declara todas las env vars en `config/environment.config.ts` y valídalas con Zod.
- Usa uppercase y underscore (MY_ENV_VAR)

```
import { z } from "zod/v4";

const EnvironmentConfig = z
	.object({
		COTALKER_BASE_URL: z.string().url().default("http://staging.cotalker.com"),
		NODE_ENV: z.string().default("staging"),
    IS_OFFLINE: z.string().default("false").transform(val => val === "true")
    // Aquí añadir tus variables de entorno
	})
	.readonly();

export const configModule = EnvironmentConfig.parse(process.env);
```

- `COTALKER_BASE_URL`: Nos permite saber en qué entorno de Cotalker estamos. Por defecto se tomará staging
- `NODE_ENV`: Nos permite saber en qué entorno se está ejecutando el faas. Por defecto se tomará staging
- `IS_OFFLINE`: Nos permite saber si estamos ejecutando el faas desde local al usar `npm run offline`

En caso de que sea una varibale de entorno muy específica para un módulo, puede ser almacenada en `[modulo]/config/custom-environment.config.ts`.

**IMPORTANTE**: Una vez añadida una nueva variable en environment.config.ts, también debes declararla en el archivo serverless.yml dentro del bloque provider.environment, siguiendo la estructura:

```
provider:
  # ...
  environment:
    BASE_URL: ${param:BASE_URL}
    # ...otras variables
```

Así, las variables de entorno estarán disponibles para tus funciones Lambda en AWS.

**NOTA**: Es posible que no tengas permisos para modificar variables de entorno en el Serverless Dashboard.
En ese caso, debes contactar a la persona encargada de la administración para que agregue o actualice estos valores por ti.

## Guía de Estilo y Linter

Este proyecto utiliza ESLint como herramienta principal de linting y formateo de código, con las siguientes configuraciones y guías de estilo:

- [@eslint/js](https://eslint.org/docs/latest/rules/) `recommended`: Conjunto oficial de reglas recomendadas por el equipo de ESLint.
- [@typescript-eslint](https://typescript-eslint.io/rules/) `strict`+`stylistic`: Reglas adicionales y específicas para TypeScript integradas con ESLint.

## Hooks de Calidad de Código (Husky)

Este repositorio implementa hooks automáticos de pre-commit usando Husky para asegurar la calidad y consistencia del código antes de cada commit:

- **Formateo automático**: Antes de cada commit, se ejecuta `prettier --write` para formatear los archivos modificados.
- **Chequeos obligatorios**: El commit será bloqueado si no pasa los siguientes chequeos:
  - **Compilación TypeScript**: `tsc -p .`
  - **Linting**: `eslint`

Si alguno de estos pasos falla, el commit **no se realizará** y deberás corregir los errores antes de continuar.

## Flujo de Trabajo y Buenas Prácticas de Git

- Trabaja siempre en la rama `develop`. Todas las nuevas funcionalidades, correcciones o mejoras deben desarrollarse en la rama `develop`.
- **Promueve revisiones de código (PRs):** Cuando una funcionalidad esté lista para pasar a producción, realiza un Pull Request (PR) de `develop` a `main` para que otro desarrollador del equipo revise y apruebe los cambios antes del deploy.
- **¿Cuándo usar Git Flow?**
  - Si el proyecto tiene más de un desarrollador, es recomendable adoptar una estrategia tipo [Git Flow](https://danielkummer.github.io/git-flow-cheatsheet/) (ramas `feature/*`, `develop`, `release`, `hotfix`, `main`), lo que ayuda a evitar conflictos, facilita la revisión y mantiene un historial ordenado.
  - Si eres el único desarrollador, puedes trabajar directamente en la rama develop y hacer merge a prd solo cuando estés listo para desplegar.

## Referencias

- [Serverless Framework Docs](https://www.serverless.com/framework/docs/)
- [NestJS Docs](https://docs.nestjs.com/)
- [Middy Middleware Docs](https://middy.js.org/)
- [Zod Docs](https://zod.dev/)
- [TypeScript Handbook](https://www.typescriptlang.org/docs/handbook/)

## Referencia interna

- [Artículos sobre Serverless en blog.etejeda.dev](https://blog.etejeda.dev/tag/serverless/)
