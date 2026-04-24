# Ejemplo Básico (basic-example)

## Descripción

Este directorio contiene la implementación básica de un handler serverless con validación de esquema simple. Es el punto de partida para entender la estructura fundamental de nuestros servicios serverless.

## Estructura de Archivos

```
basic-example/
├── basic-example.handler.ts  # Handler principal
├── basic-example.schema.ts   # Esquema de validación con Zod
└── index.ts                  # Punto de entrada del módulo
```

## Flujo de Ejecución

1. El handler recibe el evento de API Gateway
2. Parsea el cuerpo de la solicitud a JSON
3. Valida la estructura contra el esquema Zod (BasicExample)
4. Si la validación falla, devuelve error 500 junto con el ID de solicitud de AWS
5. Si es exitosa, devuelve respuesta formateada con:
   * Mensaje personalizado
   * URL base de configuración
   * ID de solicitud de AWS

## Dependencias

- `zod`: Para validación de esquemas
- `aws-lambda`: Tipos para handlers Lambda
- `@middy/core`: Middleware básico
