<script>
import { computed } from 'vue';

import LibraryClientConstants from '@thzero/library_client/constants.js';

import LibraryClientUtility from '@thzero/library_client/utility/index.js';
import LibraryClientVueUtility from '@thzero/library_client_vue3/utility/index.js';

import { useBaseComponent } from '../base.vue';

export function useBaseMarkdownComponent(props, context, options) {
	const {
		correlationId,
		error,
		hasFailed,
		hasSucceeded,
		initialize,
		logger,
		noBreakingSpaces,
		notImplementedError,
		success,
		successResponse
	} = useBaseComponent(props, context, options);

	const serviceMarkup = LibraryClientUtility.$injector.getService(LibraryClientConstants.InjectorKeys.SERVICE_MARKUP_PARSER);

	const markdownClass = computed(() => {
		return 'markdown ' + (props.useGithub ? 'markdown-body' : '');
	});

	const display = computed(() => {
		if (String.isNullOrEmpty(props.modelValue))
			return '';

		const correlationIdI = correlationId();
		const results = serviceMarkup.render(correlationIdI, props.modelValue);
		return LibraryClientVueUtility.sanitizeMarkup(serviceMarkup.trimResults(correlationIdI, results));
	});

	return {
		correlationId,
		error,
		hasFailed,
		hasSucceeded,
		initialize,
		logger,
		noBreakingSpaces,
		notImplementedError,
		success,
		successResponse,
		display,
		markdownClass,
		serviceMarkup
	};
};
</script>
