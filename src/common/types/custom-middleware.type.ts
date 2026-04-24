import { MiddlewareObj } from "@middy/core";
import {
	APIGatewayProxyEventV2,
	APIGatewayProxyResult,
	Context
} from "aws-lambda";

export type CustomMiddleware = MiddlewareObj<
	APIGatewayProxyEventV2,
	APIGatewayProxyResult,
	Error,
	Context
>;
