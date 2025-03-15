<script lang="ts">
	import { copy } from '#lib';
	import { onMount } from 'svelte';

	const chars = new Map([
		['0~9', '0123456789'],
		['a~z', 'abcdefghijklmnopqrstuvwxyz'],
		['A~Z', 'ABCDEFGHIJKLMNOPQRSTUVWXYZ']
	]);

	let char = $state([...chars.values()]),
		length = $state(16),
		count = $state(1),
		result = $state(''),
		num = $state(1),
		nodash = $state(false),
		uuid = $state(''),
		hasRandomValues = $state(false),
		hasRandomUUID = $state(false);

	const genOneString = (pool: string, len: number) => {
		if (hasRandomValues) {
			const arr = new Uint32Array(len);
			crypto.getRandomValues(arr);
			return Array.from(arr, (v) => pool[v % pool.length]).join('');
		}
		let res = '';
		for (let i = 0; i < len; i++) {
			res += pool[(Math.random() * pool.length) | 0];
		}
		return res;
	};
	const genString = () => {
		const pool = char.join('');
		const items = Array.from({ length: count }, () => genOneString(pool, length));
		result = count === 1 ? items[0] : JSON.stringify(items);
	};
	const genOneUUID = (rm = false) => {
		const uid = crypto.randomUUID();
		return rm ? uid.replaceAll('-', '') : uid;
	};
	const genUUID = () => {
		const items = Array.from({ length: num }, () => genOneUUID(nodash));
		uuid = num === 1 ? items[0] : JSON.stringify(items);
	};
	onMount(() => {
		hasRandomValues = typeof crypto?.getRandomValues === 'function';
		hasRandomUUID = typeof crypto?.randomUUID === 'function';
	});
</script>

<div class="form-item">
	<div class="form-label">字符集</div>
	<div class="form-content">
		{#each chars as [k, v] (k)}
			<label><input type="checkbox" value={v} bind:group={char} />{k}</label>
		{/each}
	</div>
</div>
<div class="form-item">
	<div class="form-label">长度 / 数量</div>
	<div class="form-content">
		<input
			type="number"
			style="width: 80px"
			min="1"
			max="128"
			bind:value={length}
			onchange={() => (length = Math.trunc(length))}
		/>
		字符 &nbsp;
		<input
			type="number"
			style="width: 80px"
			min="1"
			max="1000"
			bind:value={count}
			onchange={() => (count = Math.trunc(count))}
		/>
		个
		<small>（最大支持单个128字符，批量生成1000个）</small>
	</div>
</div>
<div class="form-item">
	<div class="form-content">
		<button
			type="button"
			class="btn-primary"
			disabled={char.length === 0 ||
				!Number.isInteger(length) ||
				length < 1 ||
				length > 128 ||
				!Number.isInteger(count) ||
				count < 1 ||
				count > 1000}
			onclick={genString}
		>
			生成
		</button>
		<button type="button" class="btn-success" disabled={!result} onclick={() => copy(result)}>
			复制
		</button>
		<small>基于{hasRandomValues ? '系统' : 'Math类伪'}随机数生成</small>
	</div>
</div>
<div class="form-item">
	<div class="form-content">
		<pre>{result}</pre>
	</div>
</div>
{#if hasRandomUUID}
	<hr />
	<div class="form-item">
		<div class="form-label">UUID</div>
		<div class="form-content">
			<label>
				<input
					type="number"
					style="width: 80px"
					min="1"
					max="1000"
					bind:value={num}
					onchange={() => (num = Math.trunc(num))}
				/> 个
			</label>
			<small>（最大支持批量生成1000个）</small>
			<label><input type="checkbox" bind:checked={nodash} />去除“-”号</label>
		</div>
	</div>
	<div class="form-item">
		<div class="form-content">
			<button
				type="button"
				class="btn-primary"
				disabled={!Number.isInteger(num) || num < 1 || num > 1000}
				onclick={genUUID}
			>
				生成
			</button>
			<button type="button" class="btn-success" disabled={!uuid} onclick={() => copy(uuid)}>
				复制
			</button>
			<small>基于系统随机数生成（v4版本）</small>
		</div>
	</div>
	<div class="form-item">
		<div class="form-content">
			<pre>{uuid}</pre>
		</div>
	</div>
{/if}
