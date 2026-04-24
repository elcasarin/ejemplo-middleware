import { COTUser } from "cotalker-sdk";
import axios, { AxiosError } from "axios";
import { environmentConfig } from "../config/environment.config";
import { CustomMiddleware } from "../types";
import { z, ZodError } from "zod/v4";
import createHttpError, { HttpError } from "http-errors";
import { tenantConfig } from "../config/tenant.config";

const HeadersSchema = z
	.object({
		authorization: z.string().regex(/^(Bearer|UServices) \S+$/)
	})
	.readonly();

export const authMiddleware = (...permissions: string[]): CustomMiddleware => {
	return {
		before: async request => {
			try {
				if (environmentConfig.NODE_ENV === "local") return;

				const headers = HeadersSchema.parse(request.event.headers);
				const { authorization } = headers;
				const user = await getMe(authorization);

				const userCompany = user.company._id;
				const isInCompany = Object.values(tenantConfig).includes(userCompany);
				if (!isInCompany) throw new createHttpError.Forbidden();

				const userPermissions = user.permissionsV2;
				const hasPermissions = permissions.every(permission =>
					userPermissions.includes(permission)
				);
				if (!hasPermissions) throw new createHttpError.Forbidden();

				Object.assign(request.event, { user });
			} catch (error) {
				if (error instanceof HttpError) throw error;
				if (error instanceof ZodError)
					throw new createHttpError.UnprocessableEntity(error.message);
				if (error instanceof AxiosError)
					throw new createHttpError.Unauthorized();
				throw new createHttpError.InternalServerError();
			}
		}
	};
};

async function getMe(token: string): Promise<COTUserCustom> {
	const URL = `${environmentConfig.COTALKER_BASE_URL}/api/users/me`;
	const config = { headers: { Authorization: token } };
	const response = await axios.get(URL, config);
	return response.data;
}

// TODO: Temporal hasta que se actualice el COTUser (Cotalker-SDK)
type COTUserCustom = COTUser & { company: { _id: string } };
