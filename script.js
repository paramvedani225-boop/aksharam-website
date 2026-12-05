// Aksharam site script: header, mobile menu, scroll reveals, policy TOC, delete-request form.
(function () {
  document.documentElement.classList.remove('no-js');

  // Header background after scrolling
  var header = document.querySelector('.top');
  function onScroll() { header && header.classList.toggle('is-scrolled', window.scrollY > 8); }
  onScroll();
  window.addEventListener('scroll', onScroll, { passive: true });

  // Mobile menu
  var menuBtn = document.querySelector('.menu-btn');
  function setMenu(open) {
    document.body.classList.toggle('menu-open', open);
    menuBtn.setAttribute('aria-expanded', open);
    menuBtn.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
  }
  if (menuBtn) {
    menuBtn.addEventListener('click', function () { setMenu(!document.body.classList.contains('menu-open')); });
    document.querySelectorAll('.nav-links a').forEach(function (a) { a.addEventListener('click', function () { setMenu(false); }); });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape') setMenu(false); });
  }

  // Scroll reveals
  var items = document.querySelectorAll('.reveal');
  if ('IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (en.isIntersecting) { en.target.classList.add('is-in'); io.unobserve(en.target); }
      });
    }, { rootMargin: '0px 0px -8% 0px', threshold: 0.08 });
    items.forEach(function (el) { io.observe(el); });
  } else {
    items.forEach(function (el) { el.classList.add('is-in'); });
  }

  // Privacy policy: highlight current section in the contents list
  var tocLinks = document.querySelectorAll('.toc a');
  if (tocLinks.length && 'IntersectionObserver' in window) {
    var map = {};
    tocLinks.forEach(function (a) { map[a.getAttribute('href').slice(1)] = a; });
    var spy = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (en.isIntersecting) {
          tocLinks.forEach(function (a) { a.classList.remove('is-active'); });
          map[en.target.id] && map[en.target.id].classList.add('is-active');
        }
      });
    }, { rootMargin: '-30% 0px -60% 0px' });
    Object.keys(map).forEach(function (id) { var s = document.getElementById(id); s && spy.observe(s); });
  }

  // Delete account: build the email request (same as Option 2, pre-filled)
  var form = document.getElementById('delete-form');
  if (!form) return;

  var mobile = document.getElementById('mobile');
  var accId = document.getElementById('account-id');
  var confirmBox = document.getElementById('confirm');
  var btn = document.getElementById('delete-btn');
  var status = document.getElementById('status');
  var email = form.getAttribute('data-email');
  var subject = 'Delete my Aksharam account';

  function cleanMobile() {
    var d = mobile.value.replace(/\D/g, '');
    if (d.length === 12 && d.indexOf('91') === 0) d = d.slice(2);
    if (d.length === 11 && d.charAt(0) === '0') d = d.slice(1);
    return d;
  }
  function mobileOk() { return /^[6-9]\d{9}$/.test(cleanMobile()); }
  function idOk() { var v = accId.value.trim(); return v === '' || /^(PLR|CLB)-\S+$/i.test(v); }

  function showError(fieldId, input, bad) {
    document.getElementById(fieldId).classList.toggle('has-error', bad);
    input.setAttribute('aria-invalid', bad ? 'true' : 'false');
  }
  function update() { btn.disabled = !(mobileOk() && idOk() && confirmBox.checked); }

  mobile.addEventListener('input', function () { if (mobileOk()) showError('f-mobile', mobile, false); update(); });
  mobile.addEventListener('blur', function () { if (mobile.value) showError('f-mobile', mobile, !mobileOk()); });
  accId.addEventListener('input', function () { if (idOk()) showError('f-id', accId, false); update(); });
  accId.addEventListener('blur', function () { showError('f-id', accId, !idOk()); });
  confirmBox.addEventListener('change', update);

  form.addEventListener('submit', function (e) {
    e.preventDefault();
    var okM = mobileOk(), okI = idOk();
    showError('f-mobile', mobile, !okM);
    showError('f-id', accId, !okI);
    if (!okM) { mobile.focus(); return; }
    if (!okI) { accId.focus(); return; }
    if (!confirmBox.checked) { confirmBox.focus(); return; }

    var body = 'Hello Aksharam team,\n\nPlease delete my Aksharam account and the data linked to it.\n\n' +
      'Registered mobile number: +91 ' + cleanMobile() + '\n' +
      (accId.value.trim() ? 'Account ID: ' + accId.value.trim().toUpperCase() + '\n' : '') +
      '\nThank you.';
    var href = 'mailto:' + email + '?subject=' + encodeURIComponent(subject) + '&body=' + encodeURIComponent(body);

    window.location.href = href;
    status.innerHTML = '<b>Almost done.</b> Your email app should now be open with the request ready. Press <b>Send</b> to submit it. ' +
      'Nothing opened? <a href="' + href + '">Open the email again</a> or write to ' + email + ' with your registered mobile number.';
    status.classList.add('show');
  });
})();
