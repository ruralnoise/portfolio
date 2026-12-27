(() => {
	const targets = document.querySelectorAll('.case-hero__mark, .project-preview');
	const motion = matchMedia('(any-hover: hover) and (any-pointer: fine) and (prefers-reduced-motion: no-preference)');

	for (const target of targets) {
		const maxAngle = target.classList.contains('project-preview') ? 5 : 22;
		function reset() {
			target.style.removeProperty('--tilt-x');
			target.style.removeProperty('--tilt-y');
			target.style.removeProperty('--tilt-angle');
		}

		target.addEventListener('pointermove', (event) => {
			if (event.pointerType !== 'mouse' || !motion.matches) return;
			const bounds = target.getBoundingClientRect();
			const x = 2 * (event.clientX - bounds.left) / bounds.width - 1;
			const y = 2 * (event.clientY - bounds.top) / bounds.height - 1;
			const angle = maxAngle * Math.min(1, Math.hypot(x, y));
			target.style.setProperty('--tilt-x', -y);
			target.style.setProperty('--tilt-y', x);
			target.style.setProperty('--tilt-angle', angle + 'deg');
		});

		target.addEventListener('pointerleave', reset);
		target.addEventListener('pointercancel', reset);
		motion.addEventListener('change', reset);
	}
})();
