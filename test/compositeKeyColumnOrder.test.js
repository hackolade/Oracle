const { describe, it } = require('node:test');
const assert = require('node:assert');
const {
	getModifyUniqueKeyConstraintsScriptDtos,
} = require('../forward_engineering/alterScript/alterScriptHelpers/entityHelpers/uniqueKeyHelper');
const {
	getModifyPkConstraintsScriptDtos,
} = require('../forward_engineering/alterScript/alterScriptHelpers/entityHelpers/primaryKeyHelper');

const properties = {
	a: { GUID: 'guid-a', isActivated: true },
	b: { GUID: 'guid-b', isActivated: true },
	c: { GUID: 'guid-c' },
	d: { GUID: 'guid-d', isActivated: true },
};

const keysInReverseTableOrder = [{ keyId: 'guid-c' }, { keyId: 'guid-missing' }, { keyId: 'guid-a' }];

const getCollection = keyCompMod => ({
	compMod: { keyspaceName: 's', isActivated: { new: true }, bucketProperties: { isActivated: true } },
	role: {
		code: 't',
		isActivated: true,
		properties,
		compMod: keyCompMod,
	},
});

const getScripts = dtos => dtos.map(({ script }) => script).join('\n');

describe('Composite keys in ALTER scripts', () => {
	it('lists unique key columns in key order and skips missing columns', () => {
		const collection = getCollection({
			uniqueKey: {
				old: [],
				new: [{ constraintName: 'uk_t', compositeUniqueKey: keysInReverseTableOrder }],
			},
		});

		const script = getScripts(getModifyUniqueKeyConstraintsScriptDtos({ collection }));

		assert.strictEqual(script, 'ALTER TABLE "t" ADD CONSTRAINT "uk_t" UNIQUE ("c", "a");');
	});

	it('lists primary key columns in key order and skips missing columns', () => {
		const collection = getCollection({
			primaryKey: {
				old: [],
				new: [{ constraintName: 'pk_t', compositePrimaryKey: keysInReverseTableOrder }],
			},
		});

		const script = getScripts(getModifyPkConstraintsScriptDtos({ collection }));

		assert.strictEqual(script, 'ALTER TABLE "t" ADD CONSTRAINT "pk_t" PRIMARY KEY ("c", "a");');
	});
});
