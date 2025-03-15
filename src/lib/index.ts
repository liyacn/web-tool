const msg = (text: string, theme: string, duration?: number): void => {
	const node = document.createElement('div');
	node.role = 'status';
	node.ariaLive = 'polite';
	node.className = `msg ${theme}`;
	node.textContent = text;
	document.body.appendChild(node);
	const remove = () => node.remove();
	if (duration === undefined) {
		node.addEventListener('animationend', remove, { once: true });
		setTimeout(remove, 3000);
	} else {
		setTimeout(remove, duration);
	}
};

const message = {
	success: (text: string, duration?: number) => msg(text, 'success', duration),
	info: (text: string, duration?: number) => msg(text, 'info', duration),
	warning: (text: string, duration?: number) => msg(text, 'warning', duration),
	error: (text: string, duration?: number) => msg(text, 'error', duration)
};

const copy = async (text: string) => {
	if (!navigator.clipboard) {
		message.warning('当前环境不支持一键复制，请手动复制');
		return;
	}
	try {
		await navigator.clipboard.writeText(text);
		message.success('复制成功');
	} catch {
		message.error('复制失败，请手动复制');
	}
};

export { message, copy };
