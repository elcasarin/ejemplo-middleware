import httpErrorHandler from "@middy/http-error-handler";
import { rateLimiterMiddleware } from "./rate-limiter.middleware";
import jsonBodyParser from "@middy/http-json-body-parser";
import httpHeaderNormalizer from "@middy/http-header-normalizer";
import httpSecurityHeaders from "@middy/http-security-headers";
import { rateLimiterConfig } from "../config/rate-limiter.config";
import httpEventNormalizer from "@middy/http-event-normalizer";

export const wrapperMiddleware = [
	httpErrorHandler(),
	rateLimiterMiddleware(rateLimiterConfig),
	httpEventNormalizer(),
	httpHeaderNormalizer(),
	jsonBodyParser(),
	httpSecurityHeaders()
];
