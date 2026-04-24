import { APIGatewayProxyEventV2 } from "aws-lambda";
import { COTUser } from "cotalker-sdk";

export type CustomAPIGatewayProxyEvent<
	CustomBody = APIGatewayProxyEventV2["body"],
	CustomQueryStringParameters = APIGatewayProxyEventV2["queryStringParameters"],
	CustomPathParameters = APIGatewayProxyEventV2["pathParameters"]
> = Omit<
	APIGatewayProxyEventV2,
	"body" | "queryStringParameters" | "pathParameters"
> & {
	body: CustomBody;
	queryStringParameters: CustomQueryStringParameters;
	pathParameters: CustomPathParameters;
	user: COTUser;
};
