
<script>
import { computed, ref, watch } from 'vue';

import LibraryCommonUtility from '@thzero/library_common/utility/index.js';

import { useBaseComponent } from './base.vue';

export function useBaseConfirmationDialogComponent(props, context, options) {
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

	const dialogSignal = ref(false);
	const internalItem = ref(null);
	const invalid = ref(false);

	const buttonOkDisabled = computed(() => {
		return invalid.value;
	});

	const dialogCancel = () => {
		dialogSignal.value = false;
		context.emit('cancel');
	};
	const dialogError = () => {
		dialogSignal.value = false;
		context.emit('error');
	};
	const dialogOk = async () => {
		const correlationIdI = correlationId();
		if (props.preCompleteOk) {
			const response = await props.preCompleteOk(correlationIdI);
			logger.debug('useBaseConfirmationDialogComponent', 'dialogOk', 'response', response, correlationIdI);
			if (hasFailed(response)) {
				handleError(response, correlationIdI);
				return;
			}
		}

		dialogSignal.value = false;
		// the form controls' handle*ConfirmOk(correlationId) handlers expect one
		context.emit('ok', correlationIdI);
		if (props.completeOk)
			props.completeOk();
	};
	const handleError = (response, correlationId) => {
		if (options && LibraryCommonUtility.isObject(options) && LibraryCommonUtility.isFunction(options.handleErrorI))
			options.handleErrorI(response, correlationId);
		context.emit('error', response, correlationId);
	};

	watch(() => props.signal,
		(value) => {
			dialogSignal.value = value;
		}
	);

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
		buttonOkDisabled,
		dialogCancel,
		dialogError,
		dialogOk,
		dialogSignal,
		handleError,
		internalItem,
		invalid
	};
};
</script>
