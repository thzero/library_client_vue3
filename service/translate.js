import LibraryClientUtility from '@thzero/library_client/utility/index.js';

import TranslateService from '@thzero/library_client/service/translate.js';

class VueTranslateService extends TranslateService {
	translate(correlationId, id) {
		return LibraryClientUtility.$trans.t(id);
	}
}

export default VueTranslateService;
