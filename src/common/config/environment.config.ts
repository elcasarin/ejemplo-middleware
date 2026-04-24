import { z } from "zod/v4";

const EnvironmentConfigSchema = z
	.object({
		COTALKER_BASE_URL: z.url().default("https://staging.cotalker.com"),
		NODE_ENV: z.enum(["local", "stg", "prd"]).default("stg"),
		IS_OFFLINE: z
			.string()
			.default("false")
			.transform(val => val === "true")
	})
	.readonly();

export const environmentConfig = EnvironmentConfigSchema.parse(process.env);
