import { describe, expect, it } from 'vitest';

import LibraryClientUtility from '@thzero/library_client/utility/index.js';

import Vuei18nBaseBoot from '../boot/basei18n.js';

class TestBoot extends Vuei18nBaseBoot {
	_initMessages() {
		return { 'en-us': { hello: 'Delete <b>{name}</b>?' } };
	}
}

describe('Vuei18nBaseBoot', () => {
	it('escapes html in message parameters', async () => {
		await new TestBoot().execute({ use() {} });

		expect(LibraryClientUtility.$trans.t('hello', { name: '<img src=x onerror=alert(1)>' })).not.toContain('<img');
	});

	it('leaves a parameter alone when the call opts out', async () => {
		await new TestBoot().execute({ use() {} });

		expect(LibraryClientUtility.$trans.t('hello', { name: '11/29' }, { escapeParameter: false })).toBe('Delete <b>11/29</b>?');
	});
});
