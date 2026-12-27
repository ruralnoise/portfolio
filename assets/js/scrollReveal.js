document.documentElement.classList.add('has-reveal')

const revealItems = document.querySelectorAll('.case-page .case-block, .case-page .case-section, .case-page article, .case-page .case-next')

if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
	revealItems.forEach((item) => item.classList.add('is-visible'))
} else {
	revealItems.forEach((item) => item.classList.add('reveal'))

	const observer = new IntersectionObserver((entries, currentObserver) => {
		entries.forEach((entry) => {
			if (!entry.isIntersecting) return
			entry.target.classList.add('is-visible')
			currentObserver.unobserve(entry.target)
		})
	}, { threshold: 0.12 })

	revealItems.forEach((item) => observer.observe(item))
}
