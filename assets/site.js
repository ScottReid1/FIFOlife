/* FIFOlife — shared site behaviour */
(function () {
  // Mobile nav
  var toggle = document.querySelector('.nav-toggle');
  var links = document.getElementById('nav-links');
  if (toggle && links) {
    toggle.addEventListener('click', function () {
      var open = links.classList.toggle('is-open');
      toggle.setAttribute('aria-expanded', open ? 'true' : 'false');
    });
    links.addEventListener('click', function (e) {
      if (e.target.closest('a')) { links.classList.remove('is-open'); toggle.setAttribute('aria-expanded', 'false'); }
    });
  }

  // Header border once the page scrolls
  var header = document.querySelector('.site-header');
  if (header) {
    var onScroll = function () { header.classList.toggle('is-scrolled', window.scrollY > 8); };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
  }

  // Lead forms (Netlify Forms, submitted in the background)
  document.querySelectorAll('form[data-lead-form]').forEach(function (form) {
    form.addEventListener('submit', async function (e) {
      e.preventDefault();
      var btn = form.querySelector('[type="submit"]');
      var label = btn ? btn.innerHTML : '';
      if (btn) { btn.disabled = true; btn.textContent = 'Sending…'; }

      var cover = Array.prototype.slice.call(form.querySelectorAll('input[data-cover]:checked')).map(function (i) { return i.value; });
      if (form.coverage_interested) form.coverage_interested.value = cover.join(', ');
      if (form.submitted_at) form.submitted_at.value = new Date().toISOString();

      try {
        var res = await fetch('/', {
          method: 'POST',
          headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
          body: new URLSearchParams(new FormData(form)).toString()
        });
        if (!res.ok) throw new Error('Form submission failed: ' + res.status);
        if (typeof gtag === 'function') gtag('event', 'generate_lead', { method: form.getAttribute('name') });
        form.hidden = true;
        var done = document.getElementById(form.dataset.success);
        if (done) { done.hidden = false; done.focus && done.focus(); }
      } catch (err) {
        console.error(err);
        if (btn) { btn.disabled = false; btn.innerHTML = label; }
        alert('Sorry, something went wrong sending your details. Please try again.');
      }
    });
  });
})();
