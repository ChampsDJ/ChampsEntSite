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

	// Services submenu: on phones and tablets (while the menu button is showing)
	// a tap opens the submenu; on desktop, hover/focus opens it and a click
	// follows the link to the homepage's services section.
	document.querySelectorAll('.services-link').forEach(function (link) {
		link.addEventListener('click', function (e) {
			if (!toggle || getComputedStyle(toggle).display === 'none') return;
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

	// YouTube thumbnails (built by the `youtube` shortcode): swap in the real player on click
	document.querySelectorAll('.yt-facade').forEach(function (btn) {
		btn.addEventListener('click', function () {
			var iframe = document.createElement('iframe');
			iframe.src = 'https://www.youtube-nocookie.com/embed/' + encodeURIComponent(btn.dataset.yt) + '?autoplay=1&rel=0';
			iframe.title = btn.dataset.title || 'YouTube video';
			iframe.allow = 'accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share';
			iframe.referrerPolicy = 'strict-origin-when-cross-origin';
			iframe.allowFullscreen = true;
			btn.replaceWith(iframe);
			iframe.focus();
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
