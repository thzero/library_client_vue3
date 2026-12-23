import { afterEach, describe, expect, it, vi } from 'vitest';

import mitt from 'mitt';

import { flushPromises } from '@vue/test-utils';

import LibraryClientConstants from '@thzero/library_client/constants.js';
import LibraryClientUtility from '@thzero/library_client/utility/index.js';

import { useBaseComponent } from '../components/base.vue';
import { useBaseAdminComponent } from '../components/baseAdmin.vue';
import { useBaseAuthComponent } from '../components/baseAuth.vue';
import { useBaseControlEditComponent } from '../components/baseControlEdit.vue';
import { useBaseControlEditProps } from '../components/baseControlEditProps.js';
import { useDisplayDialogBaseComponent } from '../components/baseDisplayDialog.vue';
import { baseDisplayDialogBaseProps } from '../components/baseDisplayDialogProps.js';
import { useBaseLoadingOverlayComponent } from '../components/baseLoadingOverlay.vue';
import { baseLoadingOverlayProps } from '../components/baseLoadingOverlayProps.js';

import { mountComposable, services } from './mount.js';

describe('useBaseComponent', () => {
	it('initializes with no options', async () => {
		const { api } = mountComposable(useBaseComponent);

		// a comma in the condition dropped the options check: a TypeError
		expect(await api.initialize()).toBeNull();
	});

	it('runs initializeI from the options', async () => {
		const { api } = mountComposable(useBaseComponent, { options: { initializeI: async () => [ 1 ] } });

		expect(await api.initialize()).toEqual([ 1 ]);
	});
});

describe('useBaseAuthComponent', () => {
	const install = (features) => {
		services[LibraryClientConstants.InjectorKeys.SERVICE_AUTH] = { isAuthenticated: async () => false, signIn: async () => {} };
		services[LibraryClientConstants.InjectorKeys.SERVICE_FEATURES] = { features: () => features };
		LibraryClientUtility.$EventBus = mitt();
	};

	afterEach(() => {
		delete services[LibraryClientConstants.InjectorKeys.SERVICE_AUTH];
		delete services[LibraryClientConstants.InjectorKeys.SERVICE_FEATURES];
	});

	it('allows remember me when the feature is on', () => {
		install({ RememberMe: true });
		const { api } = mountComposable(useBaseAuthComponent);

		// read features as a property, so RememberMe was always undefined
		expect(api.allowRememberMe.value).toBe(true);
		expect(api.features.value).toEqual({ RememberMe: true });
	});

	it('does not allow remember me when the feature is off', () => {
		install({ RememberMe: false });
		const { api } = mountComposable(useBaseAuthComponent);

		expect(api.allowRememberMe.value).toBe(false);
	});

	it('follows the auth event', async () => {
		install({});
		const { api } = mountComposable(useBaseAuthComponent);
		await flushPromises();

		// threw on this.correlationId(), and set .value on the boolean parameter
		LibraryClientUtility.$EventBus.emit('auth', true);

		expect(api.isLoggedIn.value).toBe(true);
		expect(api.disabled.value).toBe(true);
	});

	it('stops listening when unmounted', async () => {
		install({});
		const { wrapper } = mountComposable(useBaseAuthComponent);
		await flushPromises();
		expect(LibraryClientUtility.$EventBus.all.get('auth')).toHaveLength(1);

		wrapper.unmount();

		expect(LibraryClientUtility.$EventBus.all.get('auth') ?? []).toHaveLength(0);
	});
});

describe('useBaseControlEditComponent', () => {
	const field = (attrs) => mountComposable(useBaseControlEditComponent, {
		props: { ...useBaseControlEditProps, min: { type: Number, default: null }, max: { type: Number, default: null }, type: { type: String, default: 'decimal' } },
		emits: [ 'update:modelValue' ],
		attrs
	});
	const paste = (text) => ({ type: 'paste', clipboardData: { getData: () => text }, preventDefault: vi.fn() });
	const keypress = (char, keyCode) => ({ type: 'keypress', keyCode: keyCode ?? char.charCodeAt(0), which: char.charCodeAt(0), preventDefault: vi.fn() });

	it('accepts a pasted decimal', () => {
		const { api } = field({ type: 'decimal' });
		const evt = paste('1.5');

		api.validateNumericField(evt);

		// the template literal turned \d into a literal d, so this needed "1.d"
		expect(evt.preventDefault).not.toHaveBeenCalled();
	});

	it('refuses a pasted decimal in an integer field', () => {
		const { api } = field({ type: 'integer' });
		const evt = paste('1.5');

		api.validateNumericField(evt);

		expect(evt.preventDefault).toHaveBeenCalled();
	});

	it('accepts a pasted whole number', () => {
		const { api } = field({ type: 'integer' });
		const evt = paste('1,234');

		api.validateNumericField(evt);

		expect(evt.preventDefault).not.toHaveBeenCalled();
	});

	it('falls back to which when keyCode is 0', () => {
		const { api } = field({ type: 'decimal' });
		const evt = keypress('5', 0);

		// read theEvent.which, an undefined name
		api.validateNumericField(evt);

		expect(evt.preventDefault).not.toHaveBeenCalled();
	});

	it('refuses a letter', () => {
		const { api } = field({ type: 'decimal' });
		const evt = keypress('a');

		api.validateNumericField(evt);

		expect(evt.preventDefault).toHaveBeenCalled();
	});

	describe('errors', () => {
		const required = { $message: 'Value is required' };
		// a vuelidate instance with one rule at the top and one under innerValue
		const validation = {
			scenarioName: { $silentErrors: [ required ] },
			innerValue: { fameFactionId: { $silentErrors: [ required ] }, name: { $silentErrors: [] } }
		};

		it('shows the errors of a rule at the top level', () => {
			const { api } = field({ vid: 'scenarioName', validation });

			expect(api.errorI.value).toBe(true);
			expect(api.errorsI.value).toEqual([ required ]);
		});

		// the rules sit under innerValue in most forms; a plain vid found none
		// of them, so those fields never showed an error
		it('shows the errors of a nested rule its vid is the path to', () => {
			const { api } = field({ vid: 'innerValue.fameFactionId', validation });

			expect(api.errorsI.value).toEqual([ required ]);
		});

		it('shows none for a valid rule', () => {
			const { api } = field({ vid: 'innerValue.name', validation });

			expect(api.errorI.value).toBe(false);
		});

		it('shows none for a vid that names no rule', () => {
			const { api } = field({ vid: 'fameFaction', validation });

			expect(api.errorsI.value).toEqual([]);
		});

		it('adds the errors it is given', () => {
			const server = { $message: 'Taken' };
			const { api } = field({ vid: 'scenarioName', validation, errors: [ server ] });

			expect(api.errorsI.value).toEqual([ server, required ]);
		});

		// a required field says so even while it is filled in and valid
		it('marks the label of a field whose rule is required', () => {
			const rules = { innerValue: { name: { required: { $invalid: false }, $silentErrors: [] }, tagLine: { $silentErrors: [] } } };

			expect(field({ vid: 'innerValue.name', validation: rules }).api.labelI('Name')).toBe('Name *');
			expect(field({ vid: 'innerValue.tagLine', validation: rules }).api.labelI('Tag Line')).toBe('Tag Line');
		});

		it('leaves the label alone without validation', () => {
			expect(field({ vid: 'name' }).api.labelI('Name')).toBe('Name');
			expect(field({ vid: 'innerValue.name', validation }).api.labelI('')).toBe('');
		});

		// a field filled in from a lookup is readonly and can still be required;
		// readonly hid the validation, so nothing said it was missing
		it('shows a readonly field\'s validation, with its readonly errors', () => {
			const readonly = { $message: 'Locked' };
			const { api } = field({ vid: 'scenarioName', validation, readonly: true, errors: [ { $message: 'ignored' } ], errorsReadonly: [ readonly ] });

			expect(api.errorsI.value).toEqual([ readonly, required ]);
		});
	});
});

describe('useBaseLoadingOverlayComponent', () => {
	it('uses the loading message by default', () => {
		// was an Options component extending base.vue, which has no default export
		const { api } = mountComposable(useBaseLoadingOverlayComponent, { props: baseLoadingOverlayProps });

		expect(api.displayMessage.value).toBe('messages.loading');
	});

	it('uses the message it is given', () => {
		const { api } = mountComposable(useBaseLoadingOverlayComponent, { props: baseLoadingOverlayProps, attrs: { message: 'wait' } });

		expect(api.displayMessage.value).toBe('wait');
	});
});

describe('useDisplayDialogBaseComponent names', () => {
	it('carries no edit state', () => {
		const { api } = mountComposable(useDisplayDialogBaseComponent, { props: baseDisplayDialogBaseProps, emits: [ 'cancel', 'ok' ] });

		// a display dialog never saves; it once destructured these from
		// useBaseComponent, which does not return them, and passed on undefined
		expect('isSaving' in api).toBe(false);
		expect('serverErrors' in api).toBe(false);
		expect('setErrors' in api).toBe(false);
	});
});

describe('useBaseAboutComponent', () => {
	it('titles the inquiry email from titles.contact, beside contributing', async () => {
		const { useBaseAboutComponent } = await import('../components/baseAbout.vue');
		const { api } = mountComposable(useBaseAboutComponent, { options: { emails: { contributing: 'c@x', inquiry: 'i@x' } } });

		// looked up titles.inquiry, which the apps never define, so the raw key showed
		expect(api.emailsInquiryTitle.value).toBe('titles.contact.inquiry');
		expect(api.emailsContributingTitle.value).toBe('titles.contact.contributing');
	});
});

describe('useBaseAdminComponent', () => {
	it('toggles the drawer once per event after a second visit', async () => {
		LibraryClientUtility.$EventBus = mitt();

		mountComposable(useBaseAdminComponent).wrapper.unmount();
		const { api } = mountComposable(useBaseAdminComponent);
		const before = api.drawer.value;

		// the first visit's listener stayed: one event flipped it twice
		LibraryClientUtility.$EventBus.emit('toggle-drawer');

		expect(api.drawer.value).toBe(!before);
		expect(LibraryClientUtility.$EventBus.all.get('toggle-drawer')).toHaveLength(1);
	});
});

describe('useBaseSettingsComponent', () => {
	it('turns every space and symbol in a gamer tag, not only the first', async () => {
		services[LibraryClientConstants.InjectorKeys.SERVICE_STORE] = { user: null, getters: { user: { getUserSettings: () => ({}) } } };
		try {
			const { useBaseSettingsComponent } = await import('../components/baseSettings.vue');
			const { api } = mountComposable(useBaseSettingsComponent, { options: {} });
			api.resetAdditionalI('id');

			api.gamerTagDisplay.value = 'a b c\'d\'e';
			await flushPromises();

			// replace() with a string changes only the first match: "a_b c-d'e"
			expect(api.gamerTag.value).toBe('a_b_c-d-e');
		}
		finally {
			delete services[LibraryClientConstants.InjectorKeys.SERVICE_STORE];
		}
	});

	it('keeps the loaded gamer tag and stops following the display once unmounted', async () => {
		services[LibraryClientConstants.InjectorKeys.SERVICE_STORE] = { user: null, getters: { user: { getUserSettings: () => ({ gamerTag: 'saved', gamerTagDisplay: 'shown name' }) } } };
		try {
			const { useBaseSettingsComponent } = await import('../components/baseSettings.vue');
			const { wrapper, api } = mountComposable(useBaseSettingsComponent, { options: {} });
			api.resetAdditionalI('id');
			api.resetAdditionalI('id');
			await flushPromises();
			expect(api.gamerTag.value).toBe('saved');

			api.gamerTagDisplay.value = 'new name';
			await flushPromises();
			expect(api.gamerTag.value).toBe('new_name');

			wrapper.unmount();
			api.gamerTagDisplay.value = 'after unmount';
			await flushPromises();
			expect(api.gamerTag.value).toBe('new_name');
		}
		finally {
			delete services[LibraryClientConstants.InjectorKeys.SERVICE_STORE];
		}
	});
});

describe('useBaseAppComponent', () => {
	it('stops listening for auth-refresh when unmounted', async () => {
		LibraryClientUtility.$EventBus = mitt();
		const { useBaseAppComponent } = await import('../components/baseApp.vue');

		const { wrapper } = mountComposable(useBaseAppComponent);
		await flushPromises();
		expect(LibraryClientUtility.$EventBus.all.get('auth-refresh')).toHaveLength(1);

		wrapper.unmount();

		expect(LibraryClientUtility.$EventBus.all.get('auth-refresh') ?? []).toHaveLength(0);
	});
});

describe('useBasePrivacyComponent', () => {
	const privacy = async (options) => {
		LibraryClientUtility.$trans = {
			t: (key, params = {}) => (key === 'strings.privacy.text1' ? 'The {url} site, {title}.' : 'App').replace(/\{(\w+)\}/g, (m, name) => params[name] ?? m)
		};
		const { useBasePrivacyComponent } = await import('../components/basePrivacy.vue');
		const { api } = mountComposable(useBasePrivacyComponent, { options });
		return api.privacyMarkup.value;
	};

	it('links to the url as markdown', async () => {
		expect(await privacy({ url: 'https://example.com/a b', urlTitle: 'Example' })).toBe('The [Example](https://example.com/a%20b) site, App.');
		expect(await privacy({ url: '/a(b)', urlTitle: 'Example' })).toBe('The [Example](/a%28b%29) site, App.');
	});

	it('drops a url that is not http, https or a path', async () => {
		expect(await privacy({ url: 'javascript:alert(1)', urlTitle: 'Example' })).toBe('The Example site, App.');
	});

	it('escapes html and markdown in the title', async () => {
		expect(await privacy({ url: '/', urlTitle: '<img src=x onerror=alert(1)>](javascript:x)' })).toBe('The [&lt;img src=x onerror=alert\\(1\\)&gt;\\]\\(javascript:x\\)](/) site, App.');
	});
});
