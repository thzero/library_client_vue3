<script>
import { computed } from 'vue';

import LibraryClientUtility from '@thzero/library_client/utility/index.js';

import LibraryClientVueUtility from '../utility/index.js';

import { useBaseComponent } from './base.vue';

const markdownText = (value) => String(value)
	.replace(/&/g, '&amp;')
	.replace(/</g, '&lt;')
	.replace(/>/g, '&gt;')
	.replace(/[\\`*_[\]()!#|~]/g, '\\$&');

export function useBasePrivacyComponent(props, context, options) {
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

	const privacyMarkup = computed(() => {
		let url = '/';
		if (options && options.url)
			url = options.url;

		let urlTitle = LibraryClientUtility.$trans.t('titles.application');
		if (options && options.urlTitle)
			urlTitle = options.urlTitle;
		let link = null;
		if (urlTitle) {
			const title = markdownText(urlTitle);
			const href = LibraryClientVueUtility.safeUrl(url);
			link = href ? `[${title}](${href.replace(/[ ()<>]/g, (c) => `%${c.charCodeAt(0).toString(16).toUpperCase()}`)})` : title;
		}

		return LibraryClientUtility.$trans.t('strings.privacy.text1', { title: markdownText(LibraryClientUtility.$trans.t('titles.application')), url: link }, { escapeParameter: false });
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
		privacyMarkup
	};
};
</script>
