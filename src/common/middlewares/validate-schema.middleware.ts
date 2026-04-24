import { ZodError, ZodType } from "zod/v4";
import { CustomMiddleware } from "../types";
import createHttpError from "http-errors";

export const validateSchemaMiddleware = (
	schema: ZodType,
	eventKey: "body" | "queryStringParameters" | "pathParameters"
): CustomMiddleware => {
	return {
		before: async request => {
			const eventValue = request.event[eventKey] || {};
			try {
				const parseSchema = schema.parse(eventValue);
				Object.assign(request.event, { [eventKey]: parseSchema });
			} catch (error) {
				if (error instanceof ZodError)
					throw new createHttpError.UnprocessableEntity(error.message);
				throw new createHttpError.InternalServerError();
			}
		}
	};
};
