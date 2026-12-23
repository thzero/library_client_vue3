<script>
import { onMounted, onUnmounted, ref } from 'vue';
import { onBeforeRouteLeave } from 'vue-router';

import LibraryClientUtility from '@thzero/library_client/utility/index.js';

import { useBaseEditComponent } from './baseEdit.vue';

export function useBasePageEditComponent(props, context, options) {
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
		isSaving,
		serverErrors,
		setErrors
	} = useBaseEditComponent(props, context, options);

	const dirty = ref(false);

	const dirtyCheck = (correlationId, controlDirtyState) => {
		return dirty.value = controlDirtyState.value;
	};
	const leaveCheck = () => {
		if (!dirty.value)
			return true;

		const result = window.confirm(LibraryClientUtility.$trans.t('questions.formDirty'));
		return result;
	};
	const beforeUnload = (event) => {
		if (!dirty.value)
			return;

		return event.returnValue = LibraryClientUtility.$trans.t('questions.formDirty');
	};

	// A guard that takes next must call it on every path; returning without it on a
	// cancel left the navigation pending.
	onBeforeRouteLeave(async (to, from, next) => {
		if (!leaveCheck()) {
			next(false);
			return;
		}

		next();
	});
	onMounted(async () => {
		window.addEventListener('beforeunload', beforeUnload);
	});
	onUnmounted(async () => {
		window.removeEventListener('beforeunload', beforeUnload);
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
		isSaving,
		serverErrors,
		setErrors,
		beforeUnload,
		dirty,
		dirtyCheck,
		leaveCheck
	};
};
</script>
