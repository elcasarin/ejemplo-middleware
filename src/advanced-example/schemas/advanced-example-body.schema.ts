import * as z from "zod/v4";

export const AdvanceExampleBodySchema = z
	.object({
		name: z.string().min(4).max(20),
		email: z.email(),
		age: z.number().int().min(18, "Debe ser mayor de edad"),
		score: z.number().min(0).max(100),
		tags: z.string().array().nonempty("Al menos debe tener 1 tag"),
		address: z.object({
			street: z.string(),
			city: z.string()
		}),
		birthdate: z.string().date()
	})
	.strict()
	.readonly();

export type AdvanceExampleBody = z.infer<typeof AdvanceExampleBodySchema>;
