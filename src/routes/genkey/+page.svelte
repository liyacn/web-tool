<script lang="ts">
	import { message } from '#lib';
	import { onMount } from 'svelte';

	const PRI = 'PRIVATE',
		PUB = 'PUBLIC';
	const bits = ['1024', '2048', '3072', '4096'];
	const curves = ['P-256', 'P-384', 'P-521'];

	let param = $state('2048'),
		priRow = $state(''),
		priPem = $state(''),
		pubRow = $state(''),
		pubPem = $state(''),
		supported = $state(false),
		generating = $state(false);

	const formatKey = (buf: ArrayBuffer, head: string) => {
		const row = btoa(new Uint8Array(buf).reduce((s, b) => s + String.fromCharCode(b), ''));
		const chunk = [`-----BEGIN ${head} KEY-----`];
		for (let i = 0; i < row.length; i += 64) {
			chunk.push(row.slice(i, i + 64));
		}
		chunk.push(`-----END ${head} KEY-----`);
		const pem = chunk.join('\n');
		return [row, pem];
	};
	const generate = async () => {
		if (generating) return;
		generating = true;
		[priRow, priPem, pubRow, pubPem] = ['', '', '', ''];
		try {
			let keyPair: CryptoKeyPair;
			if (param.startsWith('P')) {
				keyPair = await crypto.subtle.generateKey(
					{
						name: 'ECDSA',
						namedCurve: param
					},
					true,
					['sign', 'verify']
				);
			} else {
				keyPair = await crypto.subtle.generateKey(
					{
						name: 'RSASSA-PKCS1-v1_5',
						modulusLength: Number(param),
						publicExponent: new Uint8Array([1, 0, 1]),
						hash: 'SHA-256'
					},
					true,
					['sign', 'verify']
				);
			}
			const pri = await crypto.subtle.exportKey('pkcs8', keyPair.privateKey);
			[priRow, priPem] = formatKey(pri, PRI);
			const pub = await crypto.subtle.exportKey('spki', keyPair.publicKey);
			[pubRow, pubPem] = formatKey(pub, PUB);
		} catch {
			message.error('密钥生成失败');
		} finally {
			generating = false;
		}
	};
	onMount(() => {
		supported = !!crypto?.subtle;
	});
</script>

{#if supported}
	<div class="form-item">
		<div class="form-label">RSA密钥位数</div>
		<div class="form-content">
			{#each bits as v (v)}
				<label><input type="radio" bind:group={param} value={v} disabled={generating} />{v}</label>
			{/each}
		</div>
		<div class="form-content">
			<small>主流编程语言和工具均支持PKCS8私钥和PKIX公钥，不再建议使用PKCS1格式。</small>
		</div>
	</div>
	<div class="form-item">
		<div class="form-label">ECDSA椭圆曲线</div>
		<div class="form-content">
			{#each curves as v (v)}
				<label><input type="radio" bind:group={param} value={v} disabled={generating} />{v}</label>
			{/each}
		</div>
	</div>
	<div class="form-item">
		<div class="form-content">
			<button type="button" class="btn-primary" disabled={generating} onclick={generate}>
				生成
			</button>
		</div>
	</div>
	<hr />
	<div class="form-item">
		<div class="form-label">私钥</div>
		<div class="form-content">
			<pre>{priRow}</pre>
		</div>
	</div>
	<div class="form-item">
		<div class="form-label"></div>
		<div class="form-content">
			<pre>{priPem}</pre>
		</div>
	</div>
	<div class="form-item">
		<div class="form-label">公钥</div>
		<div class="form-content">
			<pre>{pubRow}</pre>
		</div>
	</div>
	<div class="form-item">
		<div class="form-label"></div>
		<div class="form-content">
			<pre>{pubPem}</pre>
		</div>
	</div>
{:else}
	<p>当前环境不支持浏览器生成密钥</p>
{/if}
