(() => {
	const demo = document.querySelector('.call-demo');
	if (!demo) return;
	const find = (selector) => demo.querySelector(selector);
	const viewport = find('.call-viewport');
	const phone = find('.call-phone');
	const order = find('.call-order');
	const startButton = find('.call-action');
	const footer = find('.call-footer');
	const sheet = find('.call-dialer');
	const collapseButton = find('.call-collapse');
	const banner = find('.call-banner');
	const clocks = demo.querySelectorAll('[data-call-clock]');
	const toggles = demo.querySelectorAll('[data-toggle]');
	const caption = find('.call-caption');
	const prompt = find('.call-prompt');
	const log = find('.call-log');
	const dialogue = [
		['Сборщик', 'Здравствуйте, Константин! Это сборщик из Магнита. Удобно говорить?'],
		['Клиент', 'Здравствуйте, да'],
		['Сборщик', 'Вы заказали три бутылки молока «Кубанская бурёнка» 2,5%. На полке осталась одна. Можно взять ещё две такой же жирности другой марки?'],
		['Клиент', 'Да, замените, пожалуйста'],
		['Сборщик', 'Хорошо, добавлю две на замену. Спасибо!'],
	];
	let phase = 'idle';
	let minimized = false;
	let connectedAt = 0;
	let connectionTimer, replyTimer, clockTimer;

	function resizePhone() {
		phone.style.setProperty('--call-scale', viewport.clientWidth / 360);
	}
	resizePhone();
	new ResizeObserver(resizePhone).observe(viewport);

	function updateClock() {
		const elapsed = Math.floor((Date.now() - connectedAt) / 1000);
		const minutes = String(Math.floor(elapsed / 60)).padStart(2, '0');
		const seconds = String(elapsed % 60).padStart(2, '0');
		clocks.forEach(clock => { clock.textContent = minutes + ':' + seconds; });
	}

	function render() {
		const calling = phase !== 'idle';
		const expanded = calling && !minimized;
		sheet.hidden = !expanded;
		find('.call-shade').hidden = !expanded;
		order.inert = expanded;
		banner.hidden = !minimized;
		footer.hidden = minimized;
		find('.call-order-timer img').hidden = !minimized;
		find('.call-connection').hidden = phase !== 'connecting';
		find('.call-duration').hidden = phase !== 'connected';
		if (minimized) {
			caption.textContent = 'Звонок свёрнут. Нажмите на зелёный баннер, чтобы снова открыть шторку';
		} else if (phase === 'connecting') {
			caption.textContent = 'Поверх заказа открылась шторка звонка. Идёт соединение';
		} else if (phase === 'connected') {
			caption.textContent = 'Разговор начался. Нажмите на крестик, чтобы свернуть шторку и посмотреть заказ';
		} else {
			caption.textContent = log.childElementCount ? 'Звонок завершён. Можно позвонить ещё раз' : 'Нажмите «Звонок клиенту» в заказе';
		}
	}

	function finish() {
		clearTimeout(connectionTimer);
		clearTimeout(replyTimer);
		clearInterval(clockTimer);
		const focusWasOnPhone = phone.contains(document.activeElement);
		phase = 'idle';
		minimized = false;
		render();
		caption.textContent = 'Звонок завершён. Можно позвонить ещё раз';
		if (!log.childElementCount) {
			prompt.hidden = false;
			prompt.textContent = 'Звонок завершился до начала разговора';
		}
		if (focusWasOnPhone) startButton.focus({ preventScroll: true });
	}

	function showReply(index) {
		const [speaker, words] = dialogue[index];
		const message = document.createElement('p');
		const label = document.createElement('small');
		label.textContent = speaker;
		if (speaker === 'Клиент') message.classList.add('client');
		message.append(label, words);
		log.append(message);
		log.scrollTop = log.scrollHeight;
		if (index + 1 < dialogue.length) {
			replyTimer = setTimeout(() => showReply(index + 1), Math.max(2200, words.length * 50));
		} else {
			replyTimer = setTimeout(finish, 8000);
		}
	}

	function minimize() {
		minimized = true;
		render();
		banner.focus({ preventScroll: true });
	}

	startButton.addEventListener('click', () => {
		if (phase !== 'idle') return;
		phase = 'connecting';
		log.replaceChildren();
		prompt.hidden = false;
		prompt.textContent = 'Идёт соединение…';
		clocks.forEach(clock => { clock.textContent = '00:00'; });
		toggles.forEach(toggle => toggle.setAttribute('aria-pressed', 'false'));
		render();
		collapseButton.focus({ preventScroll: true });
		connectionTimer = setTimeout(() => {
			phase = 'connected';
			connectedAt = Date.now();
			updateClock();
			clockTimer = setInterval(updateClock, 1000);
			prompt.hidden = true;
			render();
			showReply(0);
		}, 2000);
	});

	collapseButton.addEventListener('click', minimize);
	sheet.addEventListener('keydown', (event) => {
		if (event.key === 'Escape') minimize();
	});
	banner.addEventListener('click', () => {
		minimized = false;
		render();
		collapseButton.focus({ preventScroll: true });
	});
	find('.call-end').addEventListener('click', finish);
	toggles.forEach(toggle => toggle.addEventListener('click', () => {
		toggle.setAttribute('aria-pressed', String(toggle.getAttribute('aria-pressed') !== 'true'));
	}));
})();
