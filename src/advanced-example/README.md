# Ejemplo Avanzado (advanced-example)

## Descripción

Este directorio contiene una implementación avanzada de un handler serverless que sigue el principio de separación de responsabilidades. Demuestra las mejores prácticas para APIs en producción con:

- Separación clara de capas: Handler (controlador), Service (lógica de negocio) y Schemas (validación)
- Validación de esquemas con Zod
- Tipado estricto para body y query parameters
- Middlewares globales integrados
- Manejo centralizado de errores

## Estructura de Archivos

```
advanced-example/
├── advanced-example.handler.ts  # Handler principal con tipado genérico
├── advanced-example.service.ts  # Lógica de negocio
├── schemas/
│   ├── advanced-example-body.schema.ts  # Esquema Zod para el body
│   └── advanced-example-query.schema.ts # Esquema Zod para query params
└── index.ts                    # Punto de entrada del módulo
```

## Flujo de Ejecución

1. El request pasa por el wrapperMiddleware que aplica:
   - Manejo centralizado de errores con `http-error-handler`
   - Rate limiting (15 request/60s) con `rate-limiter-flexible`
   - Parsing automático del body con `http-json-body-parser`
   - Normalización de Headers con `http-header-normalizer`
   - Security headers básicos con `http-security-headers`
2. Valida el body del request con `AdvanceExampleBodySchema`
3. Valida los query parameters contra `AdvanceExampleQueryParamsSchema`
4. El handler recibe los datos ya validados y tipados
5. Delega lógica de negocio al service (advanced-example.service.ts)
6. El service procesa y transforma los datos según reglas de negocio
7. Devuelve respuesta con:
   5.1. Los datos de una tarea creada
   5.2. ID de solicitud de AWS

## Dependencias

- `zod`: Para validación de esquemas
- `aws-lambda`: Tipos para handlers Lambda
- `rate-limiter-flexible`: Limitación de peticiones
- `@middy/core`: Middleware engine
- `@middy/http-error-handler`: Manejo de errores HTTP
- `@middy/http-json-body-parser`: Parsing automático de JSON
- `@middy/http-header-normalizer`: Normalización de headers
- `@middy/http-security-headers`: Headers de seguridad
