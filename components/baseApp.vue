<script>
import { onMounted, onUnmounted } from 'vue';

import LibraryClientUtility from '@thzero/library_client/utility/index.js';

import { useBaseComponent } from './base.vue';

export function useBaseAppComponent(props, context, options) {
	const {
		correlationId,
		error,
		hasFailed,
		hasSucceeded,
		initialize,
		logger,
		noBreakingSpaces,
		notImplementedError,
		success
	} = useBaseComponent(props, context, options);

	const onAuthRefresh = async (user) => {
		const correlationIdI = correlationId();
		logger.debug('useBaseAppComponent', 'created', 'auth-refresh', user ? (user.id || user.uid) : null, correlationIdI);
		// const items = await initialize(correlationIdI);
		// if (!items)
		// 	return;
		// await Promise.all(items);
	};
	LibraryClientUtility.$EventBus.on('auth-refresh', onAuthRefresh);

	onUnmounted(() => {
		LibraryClientUtility.$EventBus.off('auth-refresh', onAuthRefresh);
	});

	onMounted(async () => {
		(async () => {
			const correlationIdI = correlationId();
			const items = await initialize(correlationIdI);
			if (!items)
				return;
			await Promise.all(items);
		})().catch(err => {
			console.error(err);
		});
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
		success
	};
};
</script>
