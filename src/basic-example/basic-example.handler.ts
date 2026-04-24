import middy from "@middy/core";
import { formatJSONResponse } from "../common/libs/formatJSONResponse";
import { APIGatewayProxyEventV2, Handler, Context } from "aws-lambda";
import { BasicExample } from "./basic-example.schema";
import { environmentConfig } from "../common/config/environment.config";

/**
 * Handler principal para el ejemplo básico
 * @param event - Evento de API Gateway que contiene la solicitud HTTP
 * @param context - Contexto de ejecución de Lambda con metadatos
 * @returns Respuesta formateada como JSON
 */
const basicExampleHandler: Handler = async (
	event: APIGatewayProxyEventV2,
	context: Context
) => {
	const awsRequestId = context.awsRequestId; // Obtención del ID único de la solicitud de AWS Lambda

	try {
		const eventBody = JSON.parse(event.body || "{}"); // Parse del cuerpo del evento (body) a objeto JavaScript
		const body = BasicExample.parse(eventBody); // Validación del cuerpo del evento contra el esquema definido

		// Construcción del cuerpo de la respuesta
		const responseBody = {
			message: `Hello ${body.name}, welcome to the new Cotalker Ops Serverless Template`,
			baseUrl: environmentConfig.COTALKER_BASE_URL,
			awsRequestId
		};

		// Retorno de la respuesta formateada con código 200 (éxito)
		return formatJSONResponse(responseBody, 200);
	} catch (error) {
		// Manejo de errores: log en consola y respuesta con error 500
		console.error(error);
		return formatJSONResponse({ error, awsRequestId }, 500);
	}
};

// Exportación del handler envuelto con middleware middy
export const main = middy(basicExampleHandler);
