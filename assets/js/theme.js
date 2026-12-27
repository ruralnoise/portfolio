(function () {
	const systemTheme = window.matchMedia ? window.matchMedia('(prefers-color-scheme: dark)') : null;
	const storageKey = 'portfolio-theme';
	const forceDarkTheme = true;
	let manualTheme = null;

	try {
		const storedTheme = window.localStorage.getItem(storageKey);
		if (storedTheme === 'dark' || storedTheme === 'light') manualTheme = storedTheme;
	} catch (error) {
		manualTheme = null;
	}

	function updateTheme() {
		const hour = new Date().getHours();
		const isNight = hour >= 20 || hour < 7;
		const theme = forceDarkTheme ? 'dark' : (manualTheme || (isNight || systemTheme?.matches ? 'dark' : 'light'));
		document.documentElement.dataset.theme = theme;

		const button = document.querySelector('.theme-toggle');
		if (button) {
			const nextTheme = theme === 'dark' ? 'светлую' : 'тёмную';
			button.setAttribute('aria-label', `Включить ${nextTheme} тему`);
			button.setAttribute('title', `Включить ${nextTheme} тему`);
		}
	}

	function toggleTheme() {
		manualTheme = document.documentElement.dataset.theme === 'dark' ? 'light' : 'dark';
		try {
			window.localStorage.setItem(storageKey, manualTheme);
		} catch (error) {
			// The theme still works for the current page when storage is unavailable.
		}
		updateTheme();
	}

	updateTheme();
	systemTheme?.addEventListener('change', updateTheme);
	window.setInterval(updateTheme, 15 * 60 * 1000);
	document.addEventListener('DOMContentLoaded', () => {
		const button = document.querySelector('.theme-toggle');
		button?.addEventListener('click', toggleTheme);
		updateTheme();
	});
})();
