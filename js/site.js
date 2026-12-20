/* Champs Entertainment — shared site behavior (nav, submenu, FAQ, footer year).
   Loaded with `defer` on every page. */
(function () {
	// Hamburger menu
	var toggle = document.querySelector('.menu-toggle');
	var navbar = document.querySelector('.navbar');
	if (toggle && navbar) {
		toggle.addEventListener('click', function () {
			var open = navbar.classList.toggle('show');
			toggle.setAttribute('aria-expanded', open ? 'true' : 'false');
		});
	}

	// Services submenu (tap/click to open on mobile + tablet; hover/focus handles desktop)
	document.querySelectorAll('.services-link').forEach(function (link) {
		link.addEventListener('click', function (e) {
			e.preventDefault();
			var parent = link.closest('.has-submenu');
			var open = parent.classList.toggle('open');
			link.setAttribute('aria-expanded', open ? 'true' : 'false');
		});
	});

	// FAQ accordion
	document.querySelectorAll('.faq-question').forEach(function (btn) {
		btn.addEventListener('click', function () {
			var open = btn.closest('.faq-item').classList.toggle('open');
			btn.setAttribute('aria-expanded', open ? 'true' : 'false');
		});
	});

	// Respect "reduce motion": stop background hero videos and show the poster frame
	if (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
		document.querySelectorAll('video.hero-video').forEach(function (v) {
			v.removeAttribute('autoplay');
			v.pause();
		});
	}

	// Keep the footer copyright year current
	document.querySelectorAll('.js-year').forEach(function (el) {
		el.textContent = new Date().getFullYear();
	});
})();
