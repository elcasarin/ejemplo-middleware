import middy from "@middy/core";
import { Handler, Context } from "aws-lambda";
import { formatJSONResponse } from "../common/libs/formatJSONResponse";
import { validateSchemaMiddleware } from "../common/middlewares";
import {
	AdvanceExampleQueryParams,
	AdvanceExampleQueryParamsSchema
} from "./schemas/advanced-example-query.schema";
import { wrapperMiddleware } from "../common/middlewares";
import {
	AdvanceExampleBody,
	AdvanceExampleBodySchema
} from "./schemas/advanced-example-body.schema";
import { CustomAPIGatewayProxyEvent } from "../common/types/custom-api-gateway-proxy-event.type";
import * as advanceExampleService from "./advanced-example.service";
import { environmentConfig } from "../common/config/environment.config";

/**
 * Handler principal para el ejemplo avanzado
 *
 * @param event - Evento de API Gateway personalizado con tipos genéricos para body y query params
 * @param context - Contexto de ejecución de Lambda
 * @returns Respuesta HTTP formateada con los datos recibidos y el ID de solicitud
 */
const advancedExampleHeader: Handler = async (
	event: CustomAPIGatewayProxyEvent<
		AdvanceExampleBody, // Tipado para el body (validado por esquema)
		AdvanceExampleQueryParams // Tipado para query params (validado por esquema)
	>,
	context: Context
) => {
	const { awsRequestId } = context; // ID único de la solicitud AWS
	const { body, queryStringParameters } = event; // Datos ya tipados por CustomAPIGatewayProxyEvent

	const task = advanceExampleService.createTask(body); // Creación de una tarea utilizando un service

	const bodyResponse = {
		data: { task, queryStringParameters },
		awsRequestId,
		environmentConfig
	};

	return formatJSONResponse(bodyResponse, 201);
};

export const main = middy(advancedExampleHeader)
	.use(wrapperMiddleware) // Middleware global (error handler, rate limit, body parser, security headers)
	.use(validateSchemaMiddleware(AdvanceExampleBodySchema, "body")) // Valida estructura del body
	.use(
		validateSchemaMiddleware(
			AdvanceExampleQueryParamsSchema,
			"queryStringParameters"
		)
	); // Valida estructura de los query params
