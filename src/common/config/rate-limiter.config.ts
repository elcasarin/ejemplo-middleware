import { RateLimiterMemory } from "rate-limiter-flexible";

export const rateLimiterConfig = new RateLimiterMemory({
	points: 15,
	duration: 60
});
