/* ============================================================
   Varsity Pest 1 - main.js
   No dependencies. Everything degrades gracefully if it fails.
   ============================================================ */
(function () {
  'use strict';

  var BUSINESS_EMAIL = 'varsitypest1@gmail.com';

  /* ---------- footer year ---------- */
  var yr = document.getElementById('yr');
  if (yr) yr.textContent = new Date().getFullYear();

  /* ---------- sticky header shadow ---------- */
  var hdr = document.getElementById('hdr');
  if (hdr) {
    var onScroll = function () {
      hdr.classList.toggle('hdr--stuck', window.scrollY > 8);
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
  }

  /* ---------- mobile navigation ---------- */
  var burger = document.getElementById('burger');
  var nav = document.getElementById('nav');

  function closeNav() {
    if (!nav || !burger) return;
    nav.classList.remove('open');
    burger.setAttribute('aria-expanded', 'false');
    burger.setAttribute('aria-label', 'Open menu');
  }

  if (burger && nav) {
    burger.addEventListener('click', function () {
      var open = nav.classList.toggle('open');
      burger.setAttribute('aria-expanded', String(open));
      burger.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
    });

    nav.addEventListener('click', function (e) {
      if (e.target.closest('a')) closeNav();
    });

    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && nav.classList.contains('open')) {
        closeNav();
        burger.focus();
      }
    });

    document.addEventListener('click', function (e) {
      if (!nav.classList.contains('open')) return;
      if (!nav.contains(e.target) && !burger.contains(e.target)) closeNav();
    });
  }

  /* ---------- reveal on scroll ---------- */
  var reveals = document.querySelectorAll('.reveal');
  var reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  if (!('IntersectionObserver' in window) || reduceMotion) {
    // No observer support (or the visitor asked for less motion): show everything now.
    Array.prototype.forEach.call(reveals, function (el) { el.classList.add('in'); });
  } else {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (!entry.isIntersecting) return;
        entry.target.classList.add('in');
        io.unobserve(entry.target);
      });
    }, { rootMargin: '0px 0px -8% 0px', threshold: 0.08 });
    Array.prototype.forEach.call(reveals, function (el) { io.observe(el); });
  }

  /* ---------- active nav link ---------- */
  var sections = document.querySelectorAll('main section[id]');
  var navLinks = nav ? nav.querySelectorAll('a[href^="#"]') : [];

  if (sections.length && navLinks.length && 'IntersectionObserver' in window) {
    var spy = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (!entry.isIntersecting) return;
        var id = '#' + entry.target.id;
        Array.prototype.forEach.call(navLinks, function (a) {
          a.classList.toggle('active', a.getAttribute('href') === id);
        });
      });
    }, { rootMargin: '-45% 0px -50% 0px' });
    Array.prototype.forEach.call(sections, function (s) { spy.observe(s); });
  }

  /* ============================================================
     QUOTE FORM -> mailto:
     The form does not post anywhere. It composes a pre-written
     email and hands it to the visitor's mail client.

     TO UPGRADE LATER (recommended - mailto: loses leads from
     anyone without a configured mail app):
       1. Sign up at https://web3forms.com (free) with varsitypest1@gmail.com
       2. Put your access key in ACCESS_KEY below
       3. Replace the body of sendForm() with a fetch() POST to
          https://api.web3forms.com/submit
     See README.md for the drop-in snippet.
     ============================================================ */

  var form = document.getElementById('quoteForm');
  if (!form) return;

  var panel   = document.getElementById('sentPanel');
  var preview = document.getElementById('sentText');
  var copyBtn = document.getElementById('copyBtn');

  var RULES = [
    { id: 'f-name',  label: 'Name',            msg: 'Please tell us your name.' },
    { id: 'f-phone', label: 'Phone',           msg: 'We need a phone number to reach you.' },
    { id: 'f-city',  label: 'Address or city', msg: 'Where is the property located?' }
  ];

  function setError(input, message) {
    var slot = form.querySelector('[data-err-for="' + input.id + '"]');
    if (message) {
      input.setAttribute('aria-invalid', 'true');
      if (slot) { slot.textContent = message; slot.hidden = false; }
    } else {
      input.removeAttribute('aria-invalid');
      if (slot) { slot.textContent = ''; slot.hidden = true; }
    }
  }

  function validate() {
    var firstBad = null;

    RULES.forEach(function (rule) {
      var input = document.getElementById(rule.id);
      if (!input) return;
      if (input.value.trim() === '') {
        setError(input, rule.msg);
        if (!firstBad) firstBad = input;
      } else {
        setError(input, '');
      }
    });

    var email = document.getElementById('f-email');
    if (email) {
      var v = email.value.trim();
      if (v !== '' && !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v)) {
        setError(email, 'That email address does not look right.');
        if (!firstBad) firstBad = email;
      } else {
        setError(email, '');
      }
    }

    if (firstBad) {
      firstBad.focus();
      return false;
    }
    return true;
  }

  function val(id) {
    var el = document.getElementById(id);
    return el ? el.value.trim() : '';
  }

  function buildMessage() {
    var lines = [
      'New quote request from varsitypest1.com',
      '',
      'Name:    ' + val('f-name'),
      'Phone:   ' + val('f-phone'),
      'Email:   ' + (val('f-email') || '(not given)'),
      'Address: ' + val('f-city'),
      'Pest:    ' + val('f-pest')
    ];

    var details = val('f-msg');
    if (details) lines.push('', 'Details:', details);

    lines.push('', 'Sent ' + new Date().toLocaleString());
    return lines.join('\n');
  }

  form.addEventListener('submit', function (e) {
    e.preventDefault();
    if (!validate()) return;

    var body = buildMessage();
    var subject = 'Quote Request - ' + val('f-name') + ' - ' + val('f-pest');

    // Some mail clients truncate long mailto: URLs. Trim the body to stay safe.
    var safeBody = body.length > 1700 ? body.slice(0, 1700) + '\n\n[message trimmed]' : body;

    var href = 'mailto:' + BUSINESS_EMAIL +
               '?subject=' + encodeURIComponent(subject) +
               '&body=' + encodeURIComponent(safeBody);

    // Reveal the fallback FIRST. Opening a mailto: can throw (sandboxed frames,
    // locked-down browsers, no registered mail handler) and an exception here
    // would otherwise kill the very fallback the visitor needs.
    if (panel && preview) {
      preview.textContent = body;
      panel.hidden = false;
    }

    try {
      window.location.href = href;
    } catch (err) {
      // No mail client available - the panel above is already showing the message.
    }

    if (panel && !panel.hidden) panel.focus();
  });

  /* ---------- copy-to-clipboard fallback ---------- */
  if (copyBtn && preview) {
    copyBtn.addEventListener('click', function () {
      var text = preview.textContent;
      var done = function () {
        copyBtn.textContent = 'Copied';
        setTimeout(function () { copyBtn.textContent = 'Copy message'; }, 2000);
      };

      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(text).then(done, function () {
          copyBtn.textContent = 'Press Ctrl+C to copy';
        });
      } else {
        // Older browsers: select the text so Ctrl+C works.
        var range = document.createRange();
        range.selectNodeContents(preview);
        var sel = window.getSelection();
        sel.removeAllRanges();
        sel.addRange(range);
        copyBtn.textContent = 'Press Ctrl+C to copy';
      }
    });
  }

  /* ---------- clear an error as soon as the visitor fixes it ---------- */
  form.addEventListener('input', function (e) {
    var t = e.target;
    if (t.hasAttribute && t.hasAttribute('aria-invalid') && t.value.trim() !== '') {
      setError(t, '');
    }
  });

})();
