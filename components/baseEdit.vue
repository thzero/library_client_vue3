<script>
import { ref } from 'vue';

import { useBaseComponent } from './base.vue';

export function useBaseEditComponent(props, context, options) {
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

	const isSaving = ref(false);
	const serverErrors = ref([]);

	const setErrors = (errors) => {
		serverErrors.value = errors !== null ? errors : [];
		isSaving.value = false;
	};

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
		setErrors
	}
};
</script>
