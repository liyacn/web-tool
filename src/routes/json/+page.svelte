<script lang="ts">
	import { copy } from '#lib';
	import { JSONEditor } from 'svelte-jsoneditor';

	type JsonValue = string | number | boolean | null | JsonValue[] | { [key: string]: JsonValue };

	let input = $state(''),
		content = $state.raw<{ json: JsonValue }>({ json: null }),
		pretty = $state(false),
		tip = $state('');

	const check = () => {
		if (!input) {
			content = { json: null };
			return;
		}
		try {
			const obj = JSON.parse(input) as JsonValue;
			content = { json: obj };
			tip = '';
		} catch (err) {
			content = { json: null };
			tip = err instanceof Error ? err.message : String(err);
		}
	};
	const spread = () => {
		if (!content.json) return;
		input = JSON.stringify(content.json, null, 2);
		pretty = true;
	};
	const compress = () => {
		if (!content.json) return;
		input = JSON.stringify(content.json);
		pretty = false;
	};
	function unwrap(v: JsonValue): JsonValue {
		if (!v) return v;
		switch (typeof v) {
			case 'string':
				return unString(v);
			case 'object':
				return unObject(v);
		}
		return v;
	}
	function unString(v: string): JsonValue {
		if ((v.startsWith('[') && v.endsWith(']')) || (v.startsWith('{') && v.endsWith('}'))) {
			try {
				const obj = JSON.parse(v) as JsonValue;
				return unObject(obj);
			} catch {
				return v;
			}
		}
		return v;
	}
	function unObject(v: JsonValue): JsonValue {
		if (Array.isArray(v)) {
			return v.map((item) => unwrap(item));
		} else if (v && typeof v === 'object') {
			return Object.fromEntries(Object.entries(v).map(([k, val]) => [k, unwrap(val)]));
		}
		return v;
	}
	const unescapeJson = () => {
		if (content.json) {
			const v = unObject(content.json);
			content = { json: v };
			input = JSON.stringify(v, null, pretty ? 2 : undefined);
		}
	};
	const clear = () => {
		input = '';
		content = { json: null };
		pretty = false;
		tip = '';
	};
</script>

<div class="row">
	<button type="button" class="btn-primary" disabled={!input} onclick={spread}>格式化</button>
	<button type="button" disabled={!input} onclick={compress}>压缩</button>
	<button type="button" class="btn-warning" disabled={!input} onclick={unescapeJson}>去转义</button>
	<button type="button" class="btn-success" disabled={!input} onclick={() => copy(input)}>
		复制
	</button>
	<button type="button" class="btn-danger" disabled={!input} onclick={clear}>清空</button>
</div>
<div class="row" hidden={!tip}>
	<span class="text-error">{tip}</span>
</div>
<div class="row">
	<div class="col">
		<textarea rows="9" placeholder="在此粘贴或输入" bind:value={input} onchange={check}></textarea>
	</div>
	<div class="col">
		<JSONEditor {content} mainMenuBar={false} navigationBar={false} readOnly />
	</div>
</div>
