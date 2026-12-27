const button = document.querySelector('.back-to-top')
const scrollDuration = 420
let scrollFrame

function stopScrollToTop() {
	cancelAnimationFrame(scrollFrame)
	scrollFrame = undefined
}

button.addEventListener('click', () => {
	stopScrollToTop()
	const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches
	if (reduceMotion) {
		window.scrollTo(0, 0)
		return
	}

	const startY = window.scrollY
	const startTime = performance.now()

	function scrollStep(timestamp) {
		scrollFrame = undefined
		const elapsed = Math.max(0, timestamp - startTime)
		const progress = Math.min(elapsed / scrollDuration, 1)
		const easedProgress = progress * progress * (3 - 2 * progress)
		window.scrollTo(0, startY * (1 - easedProgress))

		if (progress < 1) scrollFrame = requestAnimationFrame(scrollStep)
	}

	scrollFrame = requestAnimationFrame(scrollStep)
})

window.addEventListener('wheel', stopScrollToTop, { passive: true })
window.addEventListener('pointerdown', stopScrollToTop, { passive: true })
window.addEventListener('keydown', stopScrollToTop)

document.addEventListener('scroll', ()=>{
	if (window.scrollY >=600) {
		button.classList.add('active')
	} else {
		button.classList.remove('active')
	}
})
