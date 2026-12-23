<script>
import { computed } from 'vue';

import LibraryClientVueUtility from '../utility/index.js';

import { useBaseComponent } from './base.vue';

export function useBaseCopyrightComponent(props, context) {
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
		successResponse,
	} = useBaseComponent(props, context);

	const author = computed(() => {
		return props.modelValue &&  props.modelValue.client && props.modelValue.client.author ? props.modelValue.client.author : '';
	});
	const authorUrl = computed(() => {
		return props.modelValue &&  props.modelValue.client ? LibraryClientVueUtility.safeUrl(props.modelValue.client.author_url) : undefined;
	});
	const copyright = computed(() => {
		return props.modelValue &&  props.modelValue.client && props.modelValue.client.copyright ? props.modelValue.client.copyright : '';
	});
	const hasAuthor = computed(() => {
		return props.modelValue &&  props.modelValue.client && props.modelValue.client.author;
	});
	const hasAuthorUrl = computed(() => {
		return !!authorUrl.value;
	});
	const hasCopyright = computed(() => {
		return props.modelValue &&  props.modelValue.client && props.modelValue.client.copyright && props.modelValue.client.author;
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
		author,
		authorUrl,
		copyright,
		hasAuthor,
		hasAuthorUrl,
		hasCopyright
	};
};
</script>
