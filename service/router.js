import LibraryClientUtility from '@thzero/library_client/utility/index.js';

import RouterService from '@thzero/library_client/service/router.js';

class VueRouterService extends RouterService {
	route(path, options) {
		LibraryClientUtility.$navRouter.push(path);
	}
}

export default VueRouterService;
