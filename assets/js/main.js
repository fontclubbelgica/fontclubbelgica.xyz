document.addEventListener('DOMContentLoaded', function() {

	// navigation

	const navs = document.querySelectorAll('nav');
	navs.forEach((nav)=> {
		// Mouse events
		nav.addEventListener('mouseover', (event) => {
			const element = event.target
			const parent = element.closest('nav')
			if (parent) {
				parent.classList.add('open')
			}
		})
		nav.addEventListener('mouseout', (event) => {
			const element = event.target;
			const parent = element.closest('nav')
			if (parent) {
				parent.classList.remove('open')
			}
		})

	})

	// lottie animations

	if (window.lottie) {
		document.querySelectorAll('[data-lottie]').forEach((element)=> {
			lottie.loadAnimation({
				container: element,
				renderer: 'svg',
				loop: true,
				autoplay: true,
				path: element.dataset.lottie
			})
		})
	}

	// font tester

	const control_select_font = document.querySelectorAll('.select-font select')

	function apply_control_select_font(element) {
		preview = element.parentElement.parentElement.nextElementSibling;
		if ( preview.classList.contains("characterSets-viewer") ) {
			for (var i = 0; i < preview.children.length; i++) {
				subitem = preview.children[i]
				// compare the data attribute: browsers serialize style.fontFamily with or without quotes
				if ( subitem.dataset.fontStyle == element.value ) {
					subitem.style.display = "flex"
				}
				else {
					subitem.style.display = "none"
				}
			}
		}
		else {
			preview.style.fontFamily = "'"+element.value+"', 'AdobeBlank'"
		}
	}

	// "Generate instance" link: opens the instance portal with the current style and axis values
	function update_instance_link(tester) {
		const link = tester ? tester.querySelector('.fontVariation-generate') : null
		if ( !link ) return
		const params = new URLSearchParams()
		const styleSelect = tester.querySelector('.select-font select')
		if ( styleSelect ) params.set('style', styleSelect.value)
		tester.querySelectorAll('.select-fontVariation-form input[data-font-variation-tag]').forEach((slider) => {
			params.set(slider.dataset.fontVariationTag, String(Math.round(Number(slider.value) * 1000) / 1000))
		})
		link.href = link.dataset.instanceBase + '?' + params.toString()
	}

	control_select_font.forEach((element)=> {
		element.addEventListener("change", (event) => {
			apply_control_select_font(element)
			sync_instances(element.closest('.tester'))   // <- nieuw
			update_instance_link(element.closest('.tester'))
		})
		apply_control_select_font(element)
	})

	// when the font changes: rebuild the instance list for that font and
	// pick the matching instance (same name, otherwise same relative position)
	function sync_instances(tester) {
		if ( !tester ) return   // the glyphs-sheet select is not inside a .tester
		const instanceSelect = tester.querySelector('.select-fontInstances select')
		if ( !instanceSelect ) return

		const style = tester.querySelector('.select-font select').value
		const names = Object.keys(font_instances_by_style[style] || {})

		const oldNames = Array.from(instanceSelect.options)
			.filter(o => !o.classList.contains('fontInstance-custom-value'))
			.map(o => o.value)
		const oldName = instanceSelect.value
		const oldIndex = oldNames.indexOf(oldName)   // -1 = "-" (custom)

		instanceSelect.length = 1   // keep only the "-" option
		names.forEach(name => instanceSelect.add(new Option(name, name)))

		// custom (sliders moved by hand): leave the sliders alone
		if ( oldIndex === -1 || !names.length ) { instanceSelect.value = '-'; return }

		let target = names.indexOf(oldName)
		if ( target === -1 ) {
			target = oldNames.length > 1
				? Math.round(oldIndex / (oldNames.length - 1) * (names.length - 1))
				: 0
		}
		instanceSelect.selectedIndex = target + 1   // +1 because of the "-" option
		instanceSelect.dispatchEvent(new Event('change', { bubbles: true }))
	}

	control_select_font.forEach((element)=> {
		element.addEventListener("change", (event) => {
			apply_control_select_font(element)
			update_instance_link(element.closest('.tester'))
		})
		apply_control_select_font(element)
	})

	const control_select_fontColorPalettes = document.querySelectorAll('.select-fontColorPalettes select')

	function apply_control_select_fontColorPalettes(element) {
		preview = element.parentElement.parentElement.nextElementSibling
		preview.style.fontPalette = "--" + element.value
	}

	control_select_fontColorPalettes.forEach((element)=> {
		element.addEventListener("change", (event) => {
			apply_control_select_fontColorPalettes(element)
		})
		apply_control_select_fontColorPalettes(element)
	})

	const control_select_fontInstances = document.querySelectorAll('.select-fontInstances select')

	function apply_control_select_fontInstances(element) {
		fontVariationForm = element.parentElement.parentElement.getElementsByClassName("select-fontVariation-form")[0]
		const tester = element.closest('.tester')
		const style = tester.querySelector('.select-font select').value
		instanceLocation = (font_instances_by_style[style] || {})[element.value]
		if ( !instanceLocation ) return   // de "-" optie heeft geen locatie
		for ( tag in instanceLocation ) {
			value = instanceLocation[tag]
			sliders = fontVariationForm.querySelectorAll("[data-font-variation-tag='" + tag + "']")
			if ( sliders.length ) {
				slider = sliders[0]
				slider.value = value
			}
		}
		apply_control_select_fontVariation(fontVariationForm, updateInstances=false)
	}

	control_select_fontInstances.forEach((element)=> {
		element.addEventListener("change", (event) => {
			apply_control_select_fontInstances(element)
		})
		// dont apply instances while loading
		// apply_control_select_fontInstances(element)
	})

	const control_select_feature = document.querySelectorAll('.select-feature form')

	function apply_control_select_feature(element) {
		const inputs = element.querySelectorAll('input')
		const featureSettings = []
		for (var index = 0; index < inputs.length; index++) {
			input = inputs[index]
			if ( input.checked ) {
				featureSettings.push("'" + input.value + "'")
			}
		}
		preview = element.parentElement.parentElement.nextElementSibling;
		preview.style.fontFeatureSettings = featureSettings.join()
	};

	control_select_feature.forEach((element)=> {
		element.addEventListener("change", (event) => {
			apply_control_select_feature(element)
		})
		apply_control_select_feature(element)
	})

	const control_select_fontVariation = document.querySelectorAll('.select-fontVariation form')

	function apply_control_select_fontVariation(element, updateInstances=true) {
		const inputs = element.querySelectorAll('input')
		const fontVariationSettings = []
		for (var index = 0; index < inputs.length; index++) {
			input = inputs[index]
			fontVariationSettings.push("'" + input.dataset.fontVariationTag + "' " + input.value )
		}

		preview = element.parentElement.parentElement.nextElementSibling;
		preview.style.fontVariationSettings = fontVariationSettings.join()
		update_instance_link(element.closest('.tester'))

		if (updateInstances) {
			customInstances = element.parentElement.parentElement.getElementsByClassName("fontInstance-custom-value")
			for (var index = 0; index < customInstances.length; index++) {
				customInstance = customInstances[index]
				customInstance.selected = true
			}
		}
	}

	control_select_fontVariation.forEach((element)=> {
		element.addEventListener("input", (event) => {
			apply_control_select_fontVariation(element)
		})
		apply_control_select_fontVariation(element, updateInstances=false)
	})

	const control_select_size = document.querySelectorAll('.select-size input')

	function apply_control_select_size(element) {
		preview = element.parentElement.parentElement.nextElementSibling;
		if (element.value > 85 ) {
		  	preview.style.height = element.value * 1.5 + 'px'
		  	preview.className = "t-large preview"
	  	}
	  	else if( element.value > 40 ) {
		  	preview.style.height = element.value * 1.5 * 3 + 'px'
		 	preview.className = "t-medium preview"
	  	}
	 	else if( element.value > 20 ) {
			preview.style.height = element.value * 1.5 * 5 + 'px'
			preview.className = "t-small preview"
		}
		else {
			preview.style.height = element.value * 1.5 * 8 + 'px'
			preview.className = "t-xsmall preview";
		}
		preview.style.fontSize = element.value + 'px'
	}

	control_select_size.forEach((element) => {
		element.addEventListener("input", (event) => {
			apply_control_select_size(element)
		})
		apply_control_select_size(element)
	})

	document.querySelectorAll('.fontVariation-reset').forEach((element) => {
		element.addEventListener("click", (event) => {
			form = element.parentElement.parentElement
			inputs = form.querySelectorAll('input')
			for (var index = 0; index < inputs.length; index++) {
				input = inputs[index]
				input.value = input.dataset.defaultValue
			}
			apply_control_select_fontVariation(form)
		})
	})

	// characeterset popup

	document.querySelectorAll('.glyph').forEach((element) => {
		element.addEventListener("mouseenter", (event) => {
			character = element.innerText

			container = document.createElement("div")
			container.classList.add("glyph-popup")

			e = document.createElement("div")
			e.classList.add("glyph-popup-top")
			e.textContent = character
			if ( element.style.fontFeatureSettings ) {
				featureTag = document.createElement("span")
				featureTag.classList.add("glyph-popup-top-feature")
				featureTag.textContent = (element.style.fontFeatureSettings.match(/[\w ]{4}/) || [''])[0]
				e.appendChild(featureTag)
			}
			container.appendChild(e)

			e = document.createElement("div")
			e.classList.add("letter")
			e.textContent = character
			container.appendChild(e)

			e = document.createElement("div")
			e.classList.add("all")

			value = document.createElement("div")
			value.textContent = "Decimal Value: " + character.charCodeAt(0).toString()
			e.appendChild(value)

			value = document.createElement("div")
			value.textContent = "UTF-8 HEX Value: " + character.charCodeAt(0).toString(16).toUpperCase()
			e.appendChild(value)

			container.appendChild(e)

			element.appendChild(container)

			// position the fixed popup under the glyph and keep it inside the window
			const glyphRect = element.getBoundingClientRect()
			const top = Math.max(10, Math.min(glyphRect.bottom, window.innerHeight - container.offsetHeight - 10))
			container.style.setProperty('--popup-top', top + 'px')
		})
		element.addEventListener("mouseleave", (event) => {
			container = element.lastElementChild
			if ( container.classList.contains("glyph-popup") ) {
				element.removeChild(container)
			}
		})
	})
	// showcase

	const zonecontainer = document.querySelector('#zones')
    const zonefontname = document.querySelector('#zone-fontname')
    const zones = document.querySelectorAll('.zone')

    if (zonecontainer) {
    	currentZoneIndex = 0
	    function zoneInterval() {
	    	// Preload next font
	    	const nextIndex = (currentZoneIndex + 1) >= font_styles.length ? 0 : currentZoneIndex + 1;
	    	const nextFont = font_styles[nextIndex];

	    	// Create a temporary element to load the next font
	    	const preloadElement = document.createElement('div');
	    	preloadElement.style.fontFamily = "'" + nextFont + "'";
	    	preloadElement.style.position = 'absolute';
	    	preloadElement.style.visibility = 'hidden';
			preloadElement.style.height = '0px';
			preloadElement.style.overflow = 'hidden';
	    	preloadElement.textContent = 'Preload';
	    	document.body.appendChild(preloadElement);

	    	// Switch to current font
	    	zonecontainer.style.fontFamily = "'"+font_styles[currentZoneIndex]+"'"
	    	zonefontname.textContent = font_styles[currentZoneIndex]

	    	// Remove preload element after a short delay
	    	setTimeout(() => {
	    		document.body.removeChild(preloadElement);
	    	}, 200);

	    	currentZoneIndex = nextIndex;
	    }
	    setInterval(zoneInterval, 1000)
	}
	// expand glyphs sheet
	document.querySelectorAll('.expand').forEach((element) => {
		element.addEventListener("click", (event) => {
			event.preventDefault();
			element.parentElement.classList.add('open');
		})
	})
    // library overview

	const libray_stack = document.querySelectorAll('.stack')

    var canUpdate = true
    var libray_delta = 0

    function flip_child(event, element) {
    	if (event.deltaY == 0) { libray_delta = event.deltaX }
    	else { libray_delta = event.deltaY }

    	if ( canUpdate ) {

    		if ( libray_delta < 0 ) {
    			child = element.lastElementChild
    			if (child) {
					element.removeChild(child)
					element.insertBefore(child, element.firstElementChild)
				}
    		}
    		else {
    			child = element.firstElementChild
    			if (child) {
					element.removeChild(child)
					element.appendChild(child)
				}
    		}

    		setTimeout(() => {
	    		canUpdate = true
    		}, 60)
    	}
    	canUpdate = false;
    }

    libray_stack.forEach((element)=> {
    	element.addEventListener("wheel", (event) => {
    		flip_child(event, element)
    		event.preventDefault()
    	})
   	})
})



// Tester texts: the HTML only holds the first words of each tester, the full texts come from
// /assets/testers/<typeface>.json. That folder is blocked in robots.txt, so search engines
// index the page's own copy instead of the sample texts.
;(function() {
	const section = document.querySelector('section.testers[data-tester-texts]')
	if (!section) return
	const previews = [...section.querySelectorAll('.tester .preview p[contenteditable]')]
	// Don't overwrite a tester someone already typed in
	previews.forEach((p) => p.addEventListener('input', () => { p.dataset.edited = 'true' }, { once: true }))

	fetch(section.dataset.testerTexts)
		.then((response) => response.ok ? response.json() : [])
		.then((texts) => {
			previews.forEach((p, i) => {
				if (typeof texts[i] === 'string' && !p.dataset.edited) p.textContent = texts[i]
			})
		})
		.catch(() => {}) // keep the short texts from the HTML
})()



// Matomo: record the clicks and tester use that lead to a sale.
// Shows up in Matomo under Behaviour > Events, and can be turned into Goals.
;(function() {
	function track(category, action, name) {
		window._paq = window._paq || []
		window._paq.push(['trackEvent', category, action, name])
	}
	// Typeface name of the current page, e.g. "FC Bol" ("Home" outside typeface pages)
	function pageName() {
		return document.title.split(' | ')[0]
	}

	document.addEventListener('click', (event) => {
		const link = event.target.closest('a[href]')
		if (!link) return
		const href = link.href
		const where = link.closest('header') ? 'Header' : (link.closest('.buy') ? 'Get it' : 'Page')

		if (/shop\.fontclubbelgica\.com\/trials/.test(href)) {
			track('Typeface', 'Get trials', pageName())
		} else if (/shop\.fontclubbelgica\.com\/instance/.test(href)) {
			track('Typeface', 'Instance generator', pageName())
		} else if (/shop\.fontclubbelgica\.com\/?(#|$)/.test(href)) {
			track('Typeface', 'Buy click', pageName() + ' (' + where + ')')
		} else if (/future-fonts\.com/.test(href)) {
			track('Typeface', 'Buy click Future Fonts', pageName() + ' (' + where + ')')
		} else if (/\.pdf($|\?)/i.test(href)) {
			track('Typeface', 'Specimen download', pageName())
		}
	})

	// Once per page: someone typed in a tester, or moved a variable-font slider
	const used = {}
	function trackOnce(action) {
		if (used[action]) return
		used[action] = true
		track('Typeface', action, pageName())
	}
	document.addEventListener('input', (event) => {
		if (!event.target.closest || !event.target.closest('.tester')) return
		if (event.target.matches('[contenteditable]')) trackOnce('Tester typed')
		else if (event.target.matches('input[type=range][data-font-variation-tag]')) trackOnce('Variable axes moved')
		else if (event.target.closest('.select-size')) trackOnce('Tester size changed')
	})
	document.addEventListener('change', (event) => {
		if (!event.target.closest || !event.target.closest('.tester')) return
		if (event.target.matches('select, input[type=checkbox]')) trackOnce('Tester style or feature changed')
	})
})()
