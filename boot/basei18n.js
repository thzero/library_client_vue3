import { createI18n } from 'vue-i18n';

import LibraryClientUtility from '@thzero/library_client/utility/index.js';

import i18nBaseBoot from '@thzero/library_client/boot/basei18n.js';

import NotImplementedError from '@thzero/library_common/errors/notImplemented.js';

class Vuei18nBaseBoot extends i18nBaseBoot {
	async execute(framework) {
		// Set i18n instance on app
		let options = {
			locale: 'en-us',
			escapeParameter: true,
			escapeParameterHtml: true,
			fallbackLocale: 'en',
			messages: this._initMessages(), // messages,
			missingWarn: false,
			silentFallbackWarn: true,
			silentTranslationWarn: true,
		};
		this._initOptions(options);
		const i18n = createI18n(options);
		framework.use(i18n);
		LibraryClientUtility.i18n = i18n.global;
		LibraryClientUtility.$trans = i18n.global;
	}

	_initMessages() {
		throw new NotImplementedError();
	}

	_initOptions(options) {
	}
}

export default Vuei18nBaseBoot;
