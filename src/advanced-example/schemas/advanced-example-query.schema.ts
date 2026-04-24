import * as z from "zod/v4";

export const AdvanceExampleQueryParamsSchema = z
	.object({
		category: z.enum(["tech", "books", "food"])
	})
	.strict()
	.readonly();

export type AdvanceExampleQueryParams = z.infer<
	typeof AdvanceExampleQueryParamsSchema
>;
