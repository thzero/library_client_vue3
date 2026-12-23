import AdminServicesBaseBoot from '@thzero/library_client/boot/adminServices.js';

import eventService from '@thzero/library_client_vue3/service/event.js';
import routerService from '@thzero/library_client_vue3/service/router.js';
import translateService from '@thzero/library_client_vue3/service/translate.js';

class VueAdminServicesBaseBoot extends AdminServicesBaseBoot {
	async _initialize() {
		await super._initialize();
	}

	_initializeEvent(injector) {
		return new eventService(injector);
	}

	_initializeRouter(injector) {
		return new routerService(injector);
	}

	_initializeTranslate(injector) {
		return new translateService(injector);
	}
}

export default VueAdminServicesBaseBoot;
