/* =============================================================================
Adapted from Image Zoom JS v0.0.1 | MIT License | https://github.com/alecrios/image-zoom-js
============================================================================= */

{
	const images = document.querySelectorAll('img[data-zoom-image], .case-visual--image img')
	const backdrop = document.createElement('div')
	backdrop.setAttribute('data-zoom-backdrop', '')
	backdrop.setAttribute('aria-hidden', 'true')
	document.body.append(backdrop)

	const motionPreference = window.matchMedia('(prefers-reduced-motion: reduce)')
	let activeZoom

	function animateImage(preview, from, to) {
		return preview.animate([{ transform: from }, { transform: to }], {
			duration: motionPreference.matches ? 0 : 400,
			easing: 'ease',
			fill: 'forwards',
		})
	}

	function closeZoom() {
		if (!activeZoom || activeZoom.closing) return
		const { image, preview, originalRect, opening } = activeZoom
		activeZoom.closing = true
		backdrop.setAttribute('data-zoom-backdrop', '')

		const rect = image.getBoundingClientRect()
		const moveX = (rect.left + rect.width / 2) - (originalRect.left + originalRect.width / 2)
		const moveY = (rect.top + rect.height / 2) - (originalRect.top + originalRect.height / 2)
		const scale = rect.width / originalRect.width
		const closing = animateImage(preview, getComputedStyle(preview).transform,
			`translate3d(${moveX}px, ${moveY}px, 0) scale(${scale})`)
		opening.cancel()

		closing.finished.then(() => {
			preview.remove()
			image.setAttribute('data-zoom-image', '')
			image.setAttribute('aria-expanded', 'false')
			activeZoom = undefined
		})
	}

	function toggleZoom(image) {
		if (activeZoom) {
			if (activeZoom.image === image) closeZoom()
			return
		}

		const originalRect = image.getBoundingClientRect()
		const { left, top, width, height } = originalRect
		if (!image.naturalWidth || !width || !height) return

		const preview = document.createElement('img')
		preview.src = image.currentSrc || image.src
		preview.alt = ''
		preview.setAttribute('data-zoom-preview', '')
		preview.setAttribute('aria-hidden', 'true')
		Object.assign(preview.style, {
			left: `${left}px`,
			top: `${top}px`,
			width: `${width}px`,
			height: `${height}px`,
		})
		preview.addEventListener('click', closeZoom)
		document.body.append(preview)
		image.setAttribute('data-zoom-image', 'active')
		image.setAttribute('aria-expanded', 'true')
		backdrop.setAttribute('data-zoom-backdrop', 'active')

		const viewportWidth = document.documentElement.clientWidth
		const viewportHeight = window.innerHeight
		const fitWidth = viewportWidth / width
		const fitHeight = (viewportHeight - 70) / height
		const scale = Math.min(fitWidth, Math.max(1.06, fitHeight))
		const moveX = (viewportWidth - width) / 2 - left
		const moveY = (viewportHeight - height) / 2 - top
		const opening = animateImage(preview, 'none',
			`translate3d(${moveX}px, ${moveY}px, 0) scale(${scale})`)
		activeZoom = { image, preview, originalRect, opening }
	}

	for (const image of images) {
		image.setAttribute('data-zoom-image', '')
		image.setAttribute('role', 'button')
		image.setAttribute('aria-label', image.alt ? `Увеличить изображение. ${image.alt}` : 'Увеличить изображение')
		image.setAttribute('aria-expanded', 'false')
		image.tabIndex = 0
		image.addEventListener('click', () => toggleZoom(image))
		image.addEventListener('keydown', (event) => {
			if (event.key !== 'Enter' && event.key !== ' ') return
			event.preventDefault()
			if (!event.repeat) toggleZoom(image)
		})
	}

	backdrop.addEventListener('click', closeZoom)
	document.addEventListener('keydown', (event) => {
		if (event.key === 'Escape') closeZoom()
	})
	window.addEventListener('scroll', closeZoom, { passive: true })
	window.addEventListener('resize', closeZoom)
}
