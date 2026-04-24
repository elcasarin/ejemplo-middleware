import { RateLimiterMemory, RateLimiterRes } from "rate-limiter-flexible";
import { CustomMiddleware } from "../types";
import createHttpError from "http-errors";

export const rateLimiterMiddleware = (
	customRateLimiter: RateLimiterMemory
): CustomMiddleware => {
	return {
		before: async request => {
			const event = request.event;
			const ip =
				event.headers["x-forwarded-for"] || event.requestContext.http.sourceIp;
			try {
				await customRateLimiter.consume(ip);
			} catch (error) {
				if (error instanceof RateLimiterRes)
					throw new createHttpError.TooManyRequests();
				throw new createHttpError.InternalServerError();
			}
		}
	};
};
