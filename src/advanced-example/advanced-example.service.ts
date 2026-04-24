import { AdvanceExampleBody } from "./schemas/advanced-example-body.schema";

/**
 * Función que crea un objeto 'task' a partir de los datos validados del body de la request.
 * @param advanceExampleSchema - Objeto con los datos ya validados según AdvanceExampleBodySchema.
 * @returns Un objeto con los datos de la tarea generada.
 */
export function createTask(advanceExampleSchema: AdvanceExampleBody) {
	const taskName = `${advanceExampleSchema.name} - ${advanceExampleSchema.email}`;
	const date = new Date();
	const status1 = advanceExampleSchema.tags[0];
	const asset = {
		score: advanceExampleSchema.score,
		city: advanceExampleSchema.address.city
	};

	return {
		taskName,
		date,
		status1,
		extensions: {
			task_asset: asset
		}
	};
}
