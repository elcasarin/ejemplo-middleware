import * as z from "zod/v4";

/**
 * Esquema de validación para el ejemplo básico usando Zod
 * Define la estructura y reglas de validación para los datos de entrada
 */
export const BasicExample = z
	.object({
		name: z.string(), // Campo 'name' debe ser string no vacío
		email: z.email(), // Campo 'email' debe ser string con formato de email válido
		year: z.number() // Campo 'year' debe ser número
	})
	.strict() // Aplicación de modo estricto: no permite propiedades adicionales
	.readonly(); // Hace el esquema de solo lectura (inmutabilidad)

/**
 * Tipo TypeScript inferido del esquema Zod
 * Puede ser usado para tipado en otras partes de la aplicación
 * Equivalente a: { name: string; email: string; year: number }
 */
export type BasicExampleSchema = z.infer<typeof BasicExample>;
