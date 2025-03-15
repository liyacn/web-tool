<script lang="ts">
	import { message } from '#lib';
	import { onMount } from 'svelte';

	const maxStamp = 253402185600;
	const weekdays = ['日', '一', '二', '三', '四', '五', '六'];

	let stamp = $state(0),
		text = $state(''),
		local = $state(''),
		week = $state(0),
		standard = $state(''),
		utc = $state(''),
		date1 = $state(''),
		date2 = $state(''),
		dateDiff = $state(0),
		dateBegin = $state(''),
		dateAdd = $state(0),
		dateResult = $state('');

	const stampValid = $derived(Number.isFinite(stamp) && stamp >= -maxStamp && stamp <= maxStamp);
	const pad = (n: number) => n.toString().padStart(2, '0');
	const format = (d: Date) =>
		`${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())} ${pad(d.getHours())}:${pad(d.getMinutes())}:${pad(d.getSeconds())}`;
	const render = (t: number) => {
		const d = new Date(t);
		stamp = Math.trunc(t / 1000);
		text = format(d);
		local = d.toLocaleString();
		week = d.getDay();
		standard = d.toString();
		utc = d.toUTCString();
	};
	const setStamp = () => {
		if (!stampValid) {
			message.warning('请输入有效时间戳');
			return;
		}
		render(stamp * 1000);
	};
	const setText = () => {
		const t = Date.parse(text.trim());
		if (Number.isNaN(t)) {
			message.warning('时间日期格式错误');
			return;
		}
		render(t);
	};
	const calcDiff = () => {
		const t1 = Date.parse(date1),
			t2 = Date.parse(date2);
		if (Number.isNaN(t1) || Number.isNaN(t2)) {
			message.warning('日期格式错误');
			return;
		}
		dateDiff = Math.round((t2 - t1) / 86400000);
	};
	const calcDate = () => {
		const t = Date.parse(dateBegin);
		if (Number.isNaN(t)) {
			message.warning('日期格式错误');
			return;
		}
		const d = new Date(t + dateAdd * 86400000);
		dateResult = `${d.getUTCFullYear()}-${pad(d.getUTCMonth() + 1)}-${pad(d.getUTCDate())}`;
	};
	const setNow = () => render(Date.now());
	onMount(setNow);
</script>

<div class="form-item">
	<div class="form-content">
		<button type="button" class="btn-primary" onclick={setNow}>刷新当前</button>
	</div>
</div>
<div class="form-item">
	<div class="form-label">时间戳（秒）</div>
	<div class="form-content">
		<input
			type="number"
			min={-maxStamp}
			max={maxStamp}
			bind:value={stamp}
			onchange={() => (stamp = Math.trunc(stamp))}
		/>
		<button type="button" onclick={setStamp} disabled={!stampValid}> 转换 </button>
	</div>
</div>
<div class="form-item">
	<div class="form-label">本地时间</div>
	<div class="form-content">
		<input type="text" bind:value={text} data-scale />
		<button type="button" onclick={setText} disabled={!text}>转换</button>
	</div>
</div>
<div class="form-item">
	<div class="form-content">
		{local} &nbsp;星期{weekdays[week]}<br />{standard}
	</div>
</div>
<div class="form-item">
	<div class="form-label">UTC时间</div>
	<div class="form-content">
		{utc}
	</div>
</div>
<hr />
<div class="form-item">
	<div class="form-label">计算日期差</div>
	<div class="form-content">
		<input type="date" bind:value={date1} />
		<span>距离</span>
		<input type="date" bind:value={date2} />
		<button type="button" disabled={!date1 || !date2} onclick={calcDiff}>相差 ⇒</button>
		<span> {dateDiff} 天</span>
	</div>
</div>
<div class="form-item">
	<div class="form-content">
		<input type="date" bind:value={dateBegin} />
		<span>+</span>
		<input
			type="number"
			min="-50000"
			max="50000"
			style="width: 80px"
			bind:value={dateAdd}
			onchange={() => (dateAdd = Math.trunc(dateAdd))}
		/>
		<span>天<small>（负数表示向前）</small></span>
		<button type="button" disabled={!dateBegin || !dateAdd} onclick={calcDate}>=</button>
		<span>{dateResult}</span>
	</div>
</div>
