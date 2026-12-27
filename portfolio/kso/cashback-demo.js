{
	const demo = document.querySelector('.kso-prototype')
	const cart = demo.querySelector('.kso-cart')
	const picker = demo.querySelector('.kso-picker')
	const pickerTitle = demo.querySelector('#kso-picker-title')
	const categoryList = demo.querySelector('.kso-picker__categories')
	const scan = demo.querySelector('[data-kso-scan]')
	const bun = demo.querySelector('[data-kso-bun]')
	const chips = demo.querySelector('[data-kso-chips]')
	const offer = demo.querySelector('[data-kso-offer]')
	const categoriesButton = demo.querySelector('[data-kso-categories]')
	const loyalty = demo.querySelector('[data-kso-loyalty]')
	const count = demo.querySelector('[data-kso-count]')
	const save = demo.querySelector('[data-kso-save]')
	const back = demo.querySelector('[data-kso-back]')
	const reset = demo.querySelector('[data-kso-reset]')
	const stepLabel = demo.querySelector('[data-kso-step]')
	const description = demo.querySelector('[data-kso-description]')

	const steps = [
		'Нажмите на сканер под экраном, чтобы добавить булочку в корзину.',
		'Булочка появилась в списке товаров.',
		'Для булочки доступно 10% кешбэка. Нажмите на баннер под товаром.',
		'Открылось окно выбора категорий. Выберите «Выпечка»: товар из этой категории уже в корзине.',
		'Первая категория выбрана. Отметьте «Сосиски, сардельки» или другую категорию.',
		'Нажмите «Сохранить выбор», чтобы закрыть окно и вернуться к корзине.',
	]

	// Coordinates of the food illustrations in the existing case image (3050 × 1992).
	const categories = [
		{ name: 'Выпечка', reward: 10, note: 'В корзине', x: 1959, y: 622 },
		{ name: 'Сосиски, сардельки', reward: 20, note: 'Даже по акции', x: 2327, y: 622 },
		{ name: 'Майонез', reward: 20, x: 1959, y: 814 },
		{ name: 'Сухие завтраки', reward: 20, x: 2327, y: 814 },
		{ name: 'Немолочное детское питание', reward: 10, x: 1959, y: 1006 },
		{ name: 'Сладкая консервация', reward: 10, x: 2327, y: 1006 },
		{ name: 'Консервы овощные, грибные и мясные', reward: 10, x: 1959, y: 1198 },
		{ name: 'Пирожные', reward: 10, x: 2327, y: 1198 },
	]
	const categoryLimit = 5
	const selected = new Set()
	const saved = new Set()
	let cartStep = 1
	let offerTimer
	let opener = categoriesButton

	const cards = categories.map(({ name, reward, note, x, y }) => {
		const card = document.createElement('button')
		card.type = 'button'
		card.className = 'kso-category'
		card.setAttribute('aria-pressed', 'false')
		card.style.setProperty('--food-x', `${x / (3050 - 122) * 100}%`)
		card.style.setProperty('--food-y', `${y / (1992 - 122) * 100}%`)

		const label = document.createElement('span')
		label.className = 'kso-category__name'
		label.textContent = name
		if (note) {
			const detail = document.createElement('small')
			detail.textContent = note
			if (name === 'Выпечка') detail.setAttribute('data-bakery-note', '')
			label.append(detail)
		}

		const percentage = document.createElement('span')
		percentage.className = 'kso-category__reward'
		percentage.textContent = `${reward}%`
		card.append(label, percentage)
		categoryList.append(card)

		card.addEventListener('click', () => {
			if (!selected.delete(card)) selected.add(card)
			renderPicker()
		})
		return card
	})
	const bakeryNote = categoryList.querySelector('[data-bakery-note]')

	function showStep(step, text = steps[step - 1]) {
		stepLabel.textContent = `Шаг ${step} из ${steps.length}`
		description.textContent = text
	}

	function renderPicker() {
		for (const card of cards) {
			const isSelected = selected.has(card)
			card.setAttribute('aria-pressed', String(isSelected))
			card.disabled = selected.size === categoryLimit && !isSelected
		}
		count.textContent = selected.size ? `Выбрано ${selected.size} из ${categoryLimit}` : 'Выберите категории'
		save.disabled = selected.size === 0

		const step = 4 + Math.min(selected.size, 2)
		const earlySelection = cartStep === 1 && step === 4
		showStep(step, earlySelection ? 'Открылось окно выбора категорий. Отметьте товары, за которые хотите получить кешбэк.' : undefined)
	}

	function openPicker(event) {
		opener = event.currentTarget
		selected.clear()
		for (const card of saved) selected.add(card)
		bakeryNote.hidden = cartStep === 1
		picker.hidden = false
		cart.inert = true
		scan.hidden = true
		categoryList.scrollTop = 0
		renderPicker()
		pickerTitle.focus({ preventScroll: true })
	}

	function closePicker() {
		picker.hidden = true
		cart.inert = false
		scan.hidden = cartStep !== 1 || saved.size > 0
		if (saved.size) {
			showStep(6, 'Выбор сохранён. Окно закрылось, и покупатель вернулся к корзине.')
		} else {
			showStep(cartStep)
		}
		opener.focus({ preventScroll: true })
	}

	scan.addEventListener('click', () => {
		cartStep = 2
		bun.hidden = false
		scan.hidden = true
		showStep(cartStep)

		offerTimer = setTimeout(() => {
			cartStep = 3
			chips.hidden = false
			offer.hidden = saved.size > 0
			if (picker.hidden && !saved.size) showStep(cartStep)
		}, 1800)
	})

	categoriesButton.addEventListener('click', openPicker)
	offer.addEventListener('click', openPicker)
	back.addEventListener('click', closePicker)
	picker.addEventListener('keydown', (event) => {
		if (event.key === 'Escape') closePicker()
	})

	save.addEventListener('click', () => {
		saved.clear()
		for (const card of selected) saved.add(card)
		offer.hidden = true
		loyalty.textContent = 'Любимые категории сохранены'
		reset.hidden = false
		opener = categoriesButton
		closePicker()
	})

	reset.addEventListener('click', () => {
		clearTimeout(offerTimer)
		saved.clear()
		cartStep = 1
		bun.hidden = true
		chips.hidden = true
		offer.hidden = true
		reset.hidden = true
		scan.hidden = false
		loyalty.textContent = 'Не забудьте выбрать любимые категории'
		showStep(cartStep)
		scan.focus({ preventScroll: true })
	})
}
