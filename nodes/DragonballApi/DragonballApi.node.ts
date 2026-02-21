import type {
	IDataObject,
	IExecuteFunctions,
	INodeExecutionData,
	INodeType,
	INodeTypeDescription,
} from 'n8n-workflow';
import { NodeApiError, NodeConnectionTypes, NodeOperationError } from 'n8n-workflow';

const BASE_URL = 'https://dragonball-api.com/api';

export class DragonballApi implements INodeType {
	description: INodeTypeDescription = {
		displayName: 'Dragon Ball API',
		name: 'dragonballApi',
		icon: 'file:dragonball.svg',
		group: ['input'],
		version: 1,
		subtitle: '={{$parameter["operation"] + ": " + $parameter["resource"]}}',
		description: 'Consume public data from the Dragon Ball API',
		defaults: {
			name: 'Dragon Ball API',
		},
		usableAsTool: true,
		inputs: [NodeConnectionTypes.Main],
		outputs: [NodeConnectionTypes.Main],
		properties: [
			{
				displayName: 'Resource',
				name: 'resource',
				type: 'options',
				noDataExpression: true,
				options: [
					{
						name: 'Character',
						value: 'character',
					},
					{
						name: 'Planet',
						value: 'planet',
					},
				],
				default: 'character',
			},
			{
				displayName: 'Operation',
				name: 'operation',
				type: 'options',
				noDataExpression: true,
				displayOptions: {
					show: {
						resource: ['character'],
					},
				},
				options: [
					{
						name: 'Get By ID',
						value: 'getById',
						action: 'Get character by ID',
					},
					{
						name: 'Get Many',
						value: 'getMany',
						action: 'Get many characters',
					},
				],
				default: 'getMany',
			},
			{
				displayName: 'Operation',
				name: 'operation',
				type: 'options',
				noDataExpression: true,
				displayOptions: {
					show: {
						resource: ['planet'],
					},
				},
				options: [
					{
						name: 'Get Many',
						value: 'getMany',
						action: 'Get many planets',
					},
				],
				default: 'getMany',
			},
			{
				displayName: 'Character ID',
				name: 'characterId',
				type: 'number',
				required: true,
				displayOptions: {
					show: {
						resource: ['character'],
						operation: ['getById'],
					},
				},
				default: 1,
				description: 'Character ID to retrieve',
			},
			{
				displayName: 'Page',
				name: 'page',
				type: 'number',
				displayOptions: {
					show: {
						resource: ['character', 'planet'],
						operation: ['getMany'],
					},
				},
				default: 1,
				description: 'Page number to retrieve',
			},
				{
					displayName: 'Limit',
					name: 'limit',
					type: 'number',
					typeOptions: {
						minValue: 1,
					},
					displayOptions: {
						show: {
							resource: ['character', 'planet'],
							operation: ['getMany'],
						},
					},
					default: 50,
					description: 'Max number of results to return',
				},
			{
				displayName: 'Name',
				name: 'name',
				type: 'string',
				displayOptions: {
					show: {
						resource: ['character', 'planet'],
						operation: ['getMany'],
					},
				},
				default: '',
				description: 'Filter by name',
			},
			{
				displayName: 'Return Full Response',
				name: 'returnFullResponse',
				type: 'boolean',
				displayOptions: {
					show: {
						resource: ['character', 'planet'],
						operation: ['getMany'],
					},
				},
				default: false,
				description: 'Whether to return metadata and links along with items',
			},
		],
	};

	async execute(this: IExecuteFunctions): Promise<INodeExecutionData[][]> {
		const items = this.getInputData();
		const returnData: INodeExecutionData[] = [];

		for (let itemIndex = 0; itemIndex < items.length; itemIndex++) {
			try {
				const resource = this.getNodeParameter('resource', itemIndex) as string;
				const operation = this.getNodeParameter('operation', itemIndex) as string;

				if (resource === 'character' && operation === 'getById') {
					const characterId = this.getNodeParameter('characterId', itemIndex) as number;
					const response = (await this.helpers.httpRequest({
						method: 'GET',
						url: `${BASE_URL}/characters/${characterId}`,
						json: true,
					})) as IDataObject;

					returnData.push({ json: response, pairedItem: { item: itemIndex } });
					continue;
				}

				if (operation === 'getMany') {
					const page = this.getNodeParameter('page', itemIndex) as number;
					const limit = this.getNodeParameter('limit', itemIndex) as number;
					const name = this.getNodeParameter('name', itemIndex, '') as string;
					const returnFullResponse = this.getNodeParameter('returnFullResponse', itemIndex, false) as boolean;

					const endpoint = resource === 'character' ? 'characters' : 'planets';
					const qs: IDataObject = {
						page,
						limit,
					};

					if (name !== '') {
						qs.name = name;
					}

					const response = (await this.helpers.httpRequest({
						method: 'GET',
						url: `${BASE_URL}/${endpoint}`,
						qs,
						json: true,
					})) as IDataObject;

					if (returnFullResponse) {
						returnData.push({ json: response, pairedItem: { item: itemIndex } });
						continue;
					}

					const responseItems = response.items;
					if (!Array.isArray(responseItems)) {
						throw new NodeOperationError(this.getNode(), 'Unexpected API response format: missing items array', {
							itemIndex,
						});
					}

					for (const responseItem of responseItems) {
						returnData.push({
							json: responseItem as IDataObject,
							pairedItem: { item: itemIndex },
						});
					}
				}
			} catch (error) {
				if (this.continueOnFail()) {
					returnData.push({ json: { error: (error as Error).message }, pairedItem: { item: itemIndex } });
					continue;
				}
				throw new NodeApiError(
					this.getNode(),
					{
						message: error instanceof Error ? error.message : 'Unexpected error',
					},
					{ itemIndex },
				);
			}
		}

		return [returnData];
	}
}
