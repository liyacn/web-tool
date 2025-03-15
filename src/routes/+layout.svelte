<script lang="ts">
	import { resolve } from '$app/paths';
	import { page } from '$app/state';
	import type { RouteId } from '$app/types';
	import type { LayoutProps } from './$types';

	const menu = new Map<RouteId, string>([
		['/', ''],
		['/hash', 'Hash：MD5、SHA1、HMAC等'],
		['/base64', 'Base64：编码、解码、媒体预览'],
		['/ades', '对称加解密：AES、DES、3DES'],
		['/genkey', '密钥对生成：RSA、ECDSA'],
		['/json', 'JSON：展开、压缩、去除转义'],
		['/datetime', '日期时间转换计算'],
		['/random', '随机生成器']
	]);

	let { children }: LayoutProps = $props();
	const currentPath = $derived(page.url.pathname);
</script>

<svelte:head>
	<title>{menu.get(page.route.id ?? '/') || '实用在线工具'}</title>
</svelte:head>

<nav>
	<ul>
		{#each menu as [k, v] (k)}
			<li data-current={currentPath === k}>
				<a href={resolve(k)} aria-current={currentPath === k ? 'page' : undefined}>
					<span aria-hidden="true">{k === '/' ? '🏠' : '🔖'}</span>
					{v}
				</a>
			</li>
		{/each}
	</ul>
</nav>
<main>
	<section>
		{@render children()}
	</section>
</main>

<style>
	nav {
		position: fixed;
		width: 290px;
		height: 100vh;
		border-right: 1px solid var(--border-light);
		overflow: hidden auto;
		scrollbar-width: none;
		&:hover {
			scrollbar-width: thin;
		}
		& > ul > li {
			line-height: 48px;
			white-space: nowrap;
			transition: 0.3s;
			&:hover {
				color: var(--blue);
			}
			&[data-current='true'] {
				color: var(--blue);
				background-color: var(--blue-fill);
			}
			& > a {
				display: inline-block;
				width: 100%;
				text-indent: 12px;
			}
		}
	}
	main {
		position: absolute;
		right: 0;
		width: calc(100% - 291px);
		min-height: 100vh;
		& > section {
			margin: 16px;
		}
	}
	@media (max-width: 768px) {
		nav {
			position: static;
			width: 100%;
			height: auto;
			border-right: none;
			border-bottom: 1px solid var(--border-light);
			& > ul > li {
				line-height: 36px;
			}
		}
		main {
			position: static;
			width: 100%;
			min-height: auto;
			& > section {
				margin: 16px 8px;
			}
		}
	}
</style>
