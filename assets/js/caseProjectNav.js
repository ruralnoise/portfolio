{
	const backLink = document.querySelector('.case-nav .back')
	const portfolioUrl = backLink.href
	const currentPage = new URL('./', location.href).href
	const projectLinks = [
		['magnitsborshik/', 'Магнит Сборщик'],
		['magnittrud/', 'Магнит Труд'],
		['kso/', 'КСО Магнит'],
		['rosbank/', 'РОСБАНК Малый бизнес'],
		['everest/', 'Compel'],
	]

	const projects = document.createElement('div')
	projects.className = 'case-nav__projects'
	const dropdown = document.createElement('div')
	dropdown.className = 'case-nav__dropdown'
	const list = document.createElement('ul')
	list.className = 'case-nav__list'
	list.setAttribute('aria-label', 'Проекты')

	for (const [path, name] of projectLinks) {
		const item = document.createElement('li')
		const link = document.createElement('a')
		link.href = new URL(path, portfolioUrl).href
		link.textContent = name
		if (link.href === currentPage) link.setAttribute('aria-current', 'page')
		item.append(link)
		list.append(item)
	}

	dropdown.append(list)
	backLink.before(projects)
	projects.append(backLink, dropdown)

	projects.addEventListener('pointerenter', () => {
		projects.removeAttribute('data-dismissed')
	})
	projects.addEventListener('focusin', (event) => {
		if (!projects.contains(event.relatedTarget)) projects.removeAttribute('data-dismissed')
	})
	document.addEventListener('keydown', (event) => {
		if (event.key !== 'Escape' || getComputedStyle(dropdown).pointerEvents === 'none') return

		if (dropdown.contains(document.activeElement)) backLink.focus()
		projects.setAttribute('data-dismissed', '')
	})
}
