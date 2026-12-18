/* Builds the whole page from data/portfolio.json.
   Edit the JSON to change content; no HTML changes needed. */

(function () {
  'use strict';

  var DATA_URL = 'data/portfolio.json';
  var SVG_NS = 'http://www.w3.org/2000/svg';

  /* ---------- Icons (inline SVG, 24x24 stroke icons) ---------- */
  var ICONS = {
    linkedin: '<path d="M16 8a6 6 0 0 1 6 6v7h-4v-7a2 2 0 0 0-4 0v7h-4v-7a6 6 0 0 1 6-6z"/><rect x="2" y="9" width="4" height="12"/><circle cx="4" cy="4" r="2"/>',
    github: '<path d="M9 19c-5 1.5-5-2.5-7-3m14 6v-3.87a3.37 3.37 0 0 0-.94-2.61c3.14-.35 6.44-1.54 6.44-7A5.44 5.44 0 0 0 20 4.77 5.07 5.07 0 0 0 19.91 1S18.73.65 16 2.48a13.38 13.38 0 0 0-7 0C6.27.65 5.09 1 5.09 1A5.07 5.07 0 0 0 5 4.77a5.44 5.44 0 0 0-1.5 3.78c0 5.42 3.3 6.61 6.44 7A3.37 3.37 0 0 0 9 18.13V22"/>',
    mail: '<rect x="2" y="4" width="20" height="16" rx="2"/><path d="m22 7-10 6L2 7"/>',
    external: '<path d="M15 3h6v6"/><path d="M10 14 21 3"/><path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6"/>',
    pin: '<path d="M20 10c0 6-8 12-8 12S4 16 4 10a8 8 0 0 1 16 0z"/><circle cx="12" cy="10" r="3"/>',
    moon: '<path d="M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8z"/>',
    sun: '<circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/>',
    menu: '<path d="M4 6h16M4 12h16M4 18h16"/>',
    close: '<path d="M18 6 6 18M6 6l12 12"/>',
    file: '<path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><path d="M14 2v6h6M8 13h8M8 17h8"/>'
  };

  function icon(name) {
    var svg = document.createElementNS(SVG_NS, 'svg');
    svg.setAttribute('viewBox', '0 0 24 24');
    svg.setAttribute('fill', 'none');
    svg.setAttribute('stroke', 'currentColor');
    svg.setAttribute('stroke-width', '2');
    svg.setAttribute('stroke-linecap', 'round');
    svg.setAttribute('stroke-linejoin', 'round');
    svg.setAttribute('aria-hidden', 'true');
    svg.innerHTML = ICONS[name] || ICONS.external; /* ICONS is a trusted, hard-coded map */
    return svg;
  }

  /* ---------- Tiny DOM helper: h('div', {class:'x'}, child, 'text') ---------- */
  function h(tag, attrs) {
    var el = document.createElement(tag);
    if (attrs) {
      Object.keys(attrs).forEach(function (k) {
        var v = attrs[k];
        if (v === null || v === undefined || v === false) return;
        if (k === 'class') el.className = v;
        else el.setAttribute(k, v);
      });
    }
    for (var i = 2; i < arguments.length; i++) append(el, arguments[i]);
    return el;
  }
  function append(el, child) {
    if (child === null || child === undefined || child === false) return;
    if (Array.isArray(child)) { child.forEach(function (c) { append(el, c); }); return; }
    el.appendChild(typeof child === 'string' ? document.createTextNode(child) : child);
  }

  function isExternal(url) { return /^https?:\/\//i.test(url); }
  function link(url, attrs) {
    var a = h('a', Object.assign({ href: url }, attrs || {}));
    if (isExternal(url)) { a.target = '_blank'; a.rel = 'noopener'; }
    return a;
  }
  function button(label, url, style, iconName) {
    var a = link(url, { class: 'btn btn-sm' + (style === 'primary' ? ' btn-primary' : '') });
    if (iconName) a.appendChild(icon(iconName));
    a.appendChild(document.createTextNode(label));
    return a;
  }
  function tagList(tags) {
    if (!tags || !tags.length) return null;
    return h('ul', { class: 'tags' }, tags.map(function (t) { return h('li', { class: 'tag' }, t); }));
  }
  function section(id, className) { return h('section', { id: id, class: className || '' }, null); }

  /* ---------- Section builders ---------- */
  function buildHero(p) {
    var avatar = p.photo
      ? h('img', { class: 'avatar', src: p.photo, alt: p.name })
      : h('div', { class: 'avatar', role: 'img', 'aria-label': p.name }, p.initials || p.name.charAt(0));

    var links = h('div', { class: 'hero-links' }, (p.links || []).map(function (l) {
      return button(l.label, l.url, null, l.icon);
    }));

    var where = p.location ? h('p', { class: 'where' }, icon('pin'), p.location) : null;

    var s = section('home');
    s.appendChild(h('div', { class: 'container hero' },
      h('div', { class: 'avatar-wrap' }, avatar),
      h('div', { class: 'hero-text' },
        h('h1', null, 'Hey \uD83D\uDC4B, I\u2019m ' + p.firstName),
        h('p', { class: 'role' }, p.role),
        where,
        h('p', { class: 'bio' }, p.bio),
        links
      )
    ));
    return s;
  }

  function buildTimelineItem(title, orgNode, when, meta, bullets, desc) {
    return h('div', { class: 't-item' },
      h('h3', null, title),
      orgNode,
      when ? h('div', { class: 'when' }, when) : null,
      meta ? h('div', { class: 'meta' }, meta) : null,
      desc ? h('p', { class: 'desc' }, desc) : null,
      bullets && bullets.length
        ? [h('h4', null, 'Key responsibilities:'), h('ul', null, bullets.map(function (b) { return h('li', null, b); }))]
        : null
    );
  }

  function buildLiveCard(item) {
    return h('article', { class: 'card' },
      h('a', { class: 'card-media', href: item.url, target: '_blank', rel: 'noopener', 'aria-label': 'Open ' + item.title },
        h('img', { src: item.image, alt: item.imageAlt || item.title, loading: 'lazy' })),
      h('div', { class: 'card-body' },
        h('h3', null, item.title),
        item.subtitle ? h('p', { class: 'subtitle' }, item.subtitle) : null,
        tagList(item.tags),
        h('p', { class: 'desc' }, item.description),
        h('div', { class: 'card-actions' }, button('Open live site', item.url, 'primary', 'external'))
      )
    );
  }

  function buildExperience(x) {
    var s = section('experience');
    var c = h('div', { class: 'container' }, h('h2', { class: 'section-title' }, x.heading));

    c.appendChild(h('div', { class: 'timeline' }, x.entries.map(function (e) {
      var org = e.url ? link(e.url) : null;
      var orgNode = h('div', { class: 'org' }, e.company);
      if (org) { org.appendChild(document.createTextNode(e.company)); orgNode = h('div', { class: 'org' }, org); }
      return buildTimelineItem(e.role, orgNode, e.period, e.meta, e.points);
    })));

    if (x.liveWork && x.liveWork.items && x.liveWork.items.length) {
      c.appendChild(h('h3', { class: 'sub-title' }, x.liveWork.heading));
      if (x.liveWork.intro) c.appendChild(h('p', { class: 'sub-intro' }, x.liveWork.intro));
      c.appendChild(h('div', { class: 'card-grid two' }, x.liveWork.items.map(buildLiveCard)));
    }
    s.appendChild(c);
    return s;
  }

  function buildProjects(x) {
    var s = section('projects');
    s.appendChild(h('div', { class: 'container' },
      h('h2', { class: 'section-title' }, x.heading),
      h('div', { class: 'project-list' }, x.items.map(function (p) {
        return h('article', { class: 'card' },
          p.image ? h('div', { class: 'card-media' }, h('img', { src: p.image, alt: p.title, loading: 'lazy' })) : null,
          h('div', { class: 'card-body' },
            h('h3', null, p.title),
            p.subtitle ? h('p', { class: 'subtitle' }, p.subtitle) : null,
            tagList(p.tags),
            h('p', { class: 'desc' }, p.description),
            p.points && p.points.length ? h('ul', { class: 'points' }, p.points.map(function (t) { return h('li', null, t); })) : null,
            p.buttons && p.buttons.length
              ? h('div', { class: 'card-actions' }, p.buttons.map(function (b) { return button(b.label, b.url, b.style, 'external'); }))
              : null
          )
        );
      }))
    ));
    return s;
  }

  function buildEducation(x) {
    var s = section('education');
    s.appendChild(h('div', { class: 'container' },
      h('h2', { class: 'section-title' }, x.heading),
      h('div', { class: 'timeline' }, x.entries.map(function (e) {
        return buildTimelineItem(e.title, h('div', { class: 'org' }, e.institution), e.period, null, null, e.description);
      }))
    ));
    return s;
  }

  function buildSkills(x) {
    var s = section('skills');
    s.appendChild(h('div', { class: 'container' },
      h('h2', { class: 'section-title' }, x.heading),
      h('div', { class: 'skill-grid' }, x.groups.map(function (g) {
        return h('div', { class: 'skill-group' }, h('h3', null, g.name), tagList(g.items));
      })),
      x.competencies && x.competencies.length
        ? h('div', { class: 'competencies' }, h('h3', null, 'Key competencies'), tagList(x.competencies))
        : null
    ));
    return s;
  }

  function buildContact(x, profile) {
    var s = section('contact');
    s.appendChild(h('div', { class: 'container contact' },
      h('h2', { class: 'section-title' }, x.heading),
      h('p', null, x.text),
      h('div', { class: 'hero-links' }, (profile.links || []).map(function (l, i) {
        return button(l.label, l.url, i === 0 ? 'primary' : null, l.icon);
      }))
    ));
    return s;
  }

  /* ---------- Theme + mobile menu ---------- */
  function setupTheme() {
    var btn = document.getElementById('theme-toggle');
    var root = document.documentElement;
    function paint() {
      var dark = root.getAttribute('data-theme') === 'dark';
      btn.replaceChildren(icon(dark ? 'sun' : 'moon'));
      btn.setAttribute('aria-label', dark ? 'Switch to light mode' : 'Switch to dark mode');
    }
    btn.addEventListener('click', function () {
      var next = root.getAttribute('data-theme') === 'dark' ? 'light' : 'dark';
      root.setAttribute('data-theme', next);
      try { localStorage.setItem('theme', next); } catch (e) {}
      paint();
    });
    paint();
  }

  function setupMenu() {
    var btn = document.getElementById('menu-toggle');
    var nav = document.getElementById('nav');
    function set(open) {
      nav.classList.toggle('open', open);
      btn.setAttribute('aria-expanded', String(open));
      btn.replaceChildren(icon(open ? 'close' : 'menu'));
    }
    btn.addEventListener('click', function () { set(!nav.classList.contains('open')); });
    nav.addEventListener('click', function (e) { if (e.target.tagName === 'A') set(false); });
    set(false);
  }

  /* Highlight the nav link of the section currently in view + fade sections in. */
  function setupObservers() {
    var links = {};
    document.querySelectorAll('#nav a').forEach(function (a) { links[a.getAttribute('href').slice(1)] = a; });
    if (!('IntersectionObserver' in window)) {
      document.querySelectorAll('.reveal').forEach(function (el) { el.classList.add('visible'); });
      return;
    }
    var reveal = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) { if (en.isIntersecting) { en.target.classList.add('visible'); reveal.unobserve(en.target); } });
    }, { threshold: 0.08 });
    document.querySelectorAll('.reveal').forEach(function (el) { reveal.observe(el); });

    var spy = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (!en.isIntersecting) return;
        Object.keys(links).forEach(function (k) { links[k].classList.toggle('active', k === en.target.id); });
      });
    }, { rootMargin: '-45% 0px -50% 0px' });
    document.querySelectorAll('main > section').forEach(function (el) { spy.observe(el); });
  }

  /* ---------- Boot ---------- */
  function showError(msg, detail) {
    var app = document.getElementById('app');
    app.replaceChildren(h('section', null, h('div', { class: 'container' },
      h('h2', { class: 'section-title' }, 'Could not load the portfolio'),
      h('p', { class: 'sub-intro' }, msg),
      detail ? h('p', { class: 'sub-intro' }, detail) : null
    )));
  }

  function render(data) {
    document.title = data.site.title;
    var p = data.profile;
    document.getElementById('brand-name').textContent = p.name;
    document.getElementById('brand-mark').textContent = p.initials || p.name.charAt(0);
    document.getElementById('footer-text').textContent =
      '\u00A9 ' + new Date().getFullYear() + ' ' + p.name + '. All rights reserved.';

    var app = document.getElementById('app');
    app.replaceChildren(
      buildHero(p),
      buildExperience(data.experience),
      buildProjects(data.projects),
      buildEducation(data.education),
      buildSkills(data.skills),
      buildContact(data.contact, p)
    );
    app.querySelectorAll('section').forEach(function (s, i) { if (i > 0) s.classList.add('reveal'); });

    setupObservers();
    if (location.hash) {
      var target = document.getElementById(location.hash.slice(1));
      if (target) target.scrollIntoView();
    }
  }

  setupTheme();
  setupMenu();

  if (location.protocol === 'file:') {
    showError(
      'Browsers block loading the JSON file when a page is opened straight from disk (file://).',
      'Start a local server in this folder instead, for example: python -m http.server 5500 and then open http://localhost:5500'
    );
    return;
  }

  fetch(DATA_URL)
    .then(function (r) { if (!r.ok) throw new Error('HTTP ' + r.status); return r.json(); })
    .then(render)
    .catch(function (err) { showError('Failed to read ' + DATA_URL + ' (' + err.message + ').'); });
})();
