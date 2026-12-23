import { describe, expect, it } from 'vitest';

import { h } from 'vue';

import { mount } from '@vue/test-utils';

import { useDisplayDialogBaseComponent } from '../components/baseDisplayDialog.vue';
import { baseDisplayDialogBaseProps } from '../components/baseDisplayDialogProps.js';
import { useBaseMarkdownComponent } from '../components/markup/baseMarkdown.vue';
import baseMarkdownEditor from '../components/markup/baseMarkdownEditor.vue';

import LibraryClientVueUtility from '../utility/index.js';

import { mountComposable } from './mount.js';

const payload = '<b>x</b><img src=x onerror="alert(1)"><a href="javascript:alert(1)">y</a><script>alert(1)</script><a href="https://example.com" target="_blank" rel="noopener noreferrer">z</a>';

const safe = { bold: true, script: false, target: true, rel: true };

const summary = (html) => ({
	bold: html.includes('<b>x</b>'),
	script: /onerror|javascript:|<script/i.test(html),
	target: html.includes('target="_blank"'),
	rel: html.includes('rel="noopener noreferrer"')
});

describe('sanitizeMarkup', () => {
	it('drops script and keeps link targets', () => {
		expect(summary(LibraryClientVueUtility.sanitizeMarkup(payload))).toEqual(safe);
	});

	it('passes empty values through', () => {
		expect(LibraryClientVueUtility.sanitizeMarkup(null)).toBeNull();
		expect(LibraryClientVueUtility.sanitizeMarkup('')).toBe('');
	});
});

describe('markdown producers sanitize what the parser returns', () => {
	it('useBaseMarkdownComponent', () => {
		const { api } = mountComposable(useBaseMarkdownComponent, {
			props: { modelValue: String, useGithub: Boolean },
			attrs: { modelValue: payload }
		});

		expect(summary(api.display.value)).toEqual(safe);
	});

	it('useDisplayDialogBaseComponent', () => {
		const { api } = mountComposable(useDisplayDialogBaseComponent, {
			props: baseDisplayDialogBaseProps,
			emits: [ 'cancel', 'ok' ],
			attrs: { markup: payload }
		});

		expect(summary(api.markup.value)).toEqual(safe);
	});

	it('baseMarkdownEditor', () => {
		const wrapper = mount({ ...baseMarkdownEditor, render: () => h('div') }, { props: { modelValue: payload } });

		expect(summary(wrapper.vm.preview)).toEqual(safe);
	});
});
