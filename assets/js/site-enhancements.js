(function () {
  'use strict';

  function getSystemScheme() {
    return window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches
      ? 'dark'
      : 'light';
  }

  function getStoredScheme() {
    try {
      var val = localStorage.getItem('color-scheme');
      return val === 'light' || val === 'dark' ? val : null;
    } catch (e) {
      return null;
    }
  }

  function applyScheme(stored) {
    var meta = document.querySelector('meta[name="color-scheme"]');
    if (meta) meta.setAttribute('content', stored || 'light dark');
    if (stored === 'light' || stored === 'dark') {
      document.documentElement.setAttribute('data-theme', stored);
    } else {
      document.documentElement.removeAttribute('data-theme');
    }
    var btn = document.getElementById('theme-toggle');
    if (btn) {
      var effective = stored || getSystemScheme();
      btn.setAttribute('aria-pressed', stored ? 'true' : 'false');
      btn.setAttribute('data-effective-scheme', effective);
    }
  }

  function initThemeToggle() {
    var btn = document.getElementById('theme-toggle');
    applyScheme(getStoredScheme());

    if (btn) {
      btn.addEventListener('click', function () {
        var current = getStoredScheme() || getSystemScheme();
        var target = current === 'dark' ? 'light' : 'dark';
        var sys = getSystemScheme();
        try {
          if (target === sys) {
            localStorage.removeItem('color-scheme');
            applyScheme(null);
          } else {
            localStorage.setItem('color-scheme', target);
            applyScheme(target);
          }
        } catch (e) {
          applyScheme(target);
        }
      });
    }

    window.addEventListener('storage', function (e) {
      if (e.key === 'color-scheme') {
        applyScheme(getStoredScheme());
      }
    });

    if (window.matchMedia) {
      var mq = window.matchMedia('(prefers-color-scheme: dark)');
      var onChange = function () {
        if (!getStoredScheme()) applyScheme(null);
      };
      if (mq.addEventListener) mq.addEventListener('change', onChange);
      else if (mq.addListener) mq.addListener(onChange);
    }
  }

  function copyText(text, btn, doneLabel) {
    if (!text) return;
    var original = btn.textContent;
    function done() {
      btn.textContent = doneLabel || 'Copied';
      setTimeout(function () {
        btn.textContent = original;
      }, 2000);
    }
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).then(done, function () {});
    }
  }

  function initPostListFilter() {
    var bar = document.getElementById('posts-filter-bar');
    var list = document.getElementById('filterable-post-list');
    if (!bar || !list) return;

    var input = document.getElementById('posts-search-input');
    var pills = bar.querySelectorAll('[data-filter-cat]');
    var countEl = document.getElementById('posts-filter-count');
    var clearBtn = document.getElementById('posts-clear-btn');
    var items = Array.prototype.slice.call(list.querySelectorAll(':scope > li'));
    var activeCat = 'all';

    function runFilter() {
      var q = input ? input.value.trim().toLowerCase() : '';
      var shown = 0;
      for (var i = 0; i < items.length; i++) {
        var li = items[i];
        var txt = (li.textContent || '').toLowerCase();
        var cats = (li.dataset.categories || '').toLowerCase();
        var okQ = !q || txt.indexOf(q) !== -1;
        var okC = activeCat === 'all' || cats.indexOf(activeCat) !== -1;
        var vis = okQ && okC;
        li.hidden = !vis;
        if (vis) shown++;
      }
      var hasFilter = q !== '' || activeCat !== 'all';
      if (clearBtn) clearBtn.hidden = !hasFilter;
      if (countEl) {
        countEl.textContent = hasFilter
          ? 'Showing ' + shown + ' of ' + items.length + ' entries'
          : items.length + ' entries';
      }
    }

    if (input) input.addEventListener('input', runFilter);
    for (var i = 0; i < pills.length; i++) {
      (function (pill) {
        pill.addEventListener('click', function () {
          activeCat = (pill.dataset.filterCat || 'all').toLowerCase();
          for (var j = 0; j < pills.length; j++) {
            var active = pills[j] === pill;
            pills[j].classList.toggle('is-active', active);
            pills[j].setAttribute('aria-pressed', active ? 'true' : 'false');
          }
          runFilter();
        });
      })(pills[i]);
    }
    if (clearBtn) {
      clearBtn.addEventListener('click', function () {
        if (input) input.value = '';
        activeCat = 'all';
        for (var j = 0; j < pills.length; j++) {
          var isAll = pills[j].dataset.filterCat === 'all';
          pills[j].classList.toggle('is-active', isAll);
          pills[j].setAttribute('aria-pressed', isAll ? 'true' : 'false');
        }
        runFilter();
        if (input) input.focus();
      });
    }
    runFilter();
  }

  function initPublicationsFilter() {
    var bar = document.getElementById('vintage-pub-filter');
    var container = document.getElementById('vintage-pub-content');
    if (!bar || !container) return;

    var input = document.getElementById('vintage-pub-search');
    var pills = bar.querySelectorAll('[data-pub-section]');
    var countEl = document.getElementById('vintage-pub-count');
    var clearBtn = document.getElementById('vintage-pub-clear');
    var sections = Array.prototype.slice.call(container.querySelectorAll('[data-pub-group]'));
    var activeGroup = 'all';

    // Add unobtrusive copy-title buttons on leaf publication items
    var allItems = Array.prototype.slice.call(container.querySelectorAll('[data-pub-group] li'));
    var leafItems = [];
    for (var i = 0; i < allItems.length; i++) {
      var li = allItems[i];
      if (li.querySelector('ul, ol')) continue;
      leafItems.push(li);
      var link = li.querySelector('a');
      var refText = li.textContent.replace(/\s+/g, ' ').trim();
      if (link && link.href && refText.length > 20) {
        var btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'inline-copy-btn';
        btn.textContent = 'Copy citation';
        btn.dataset.copyPayload = refText + ' (' + link.href + ')';
        btn.addEventListener('click', function () {
          copyText(this.dataset.copyPayload, this, 'Copied');
        });
        li.appendChild(document.createTextNode(' '));
        li.appendChild(btn);
      }
    }

    function runFilter() {
      var q = input ? input.value.trim().toLowerCase() : '';
      var shown = 0;
      for (var s = 0; s < sections.length; s++) {
        var sec = sections[s];
        var grp = sec.dataset.pubGroup || '';
        var groupMatch = activeGroup === 'all' || grp === activeGroup;
        var secLeaves = Array.prototype.slice.call(sec.querySelectorAll('li')).filter(function (el) {
          return !el.querySelector('ul, ol');
        });
        var secShown = 0;
        for (var k = 0; k < secLeaves.length; k++) {
          var item = secLeaves[k];
          var txt = (item.textContent || '').toLowerCase();
          var ok = groupMatch && (!q || txt.indexOf(q) !== -1);
          item.hidden = !ok;
          if (ok) {
            secShown++;
            shown++;
          }
        }
        sec.hidden = !groupMatch || (q !== '' && secShown === 0);
      }
      var hasFilter = q !== '' || activeGroup !== 'all';
      if (clearBtn) clearBtn.hidden = !hasFilter;
      if (countEl) {
        countEl.textContent = hasFilter
          ? 'Showing ' + shown + ' of ' + leafItems.length + ' listed items'
          : leafItems.length + ' listed publications & theses';
      }
    }

    if (input) input.addEventListener('input', runFilter);
    for (var p = 0; p < pills.length; p++) {
      (function (pill) {
        pill.addEventListener('click', function () {
          activeGroup = pill.dataset.pubSection || 'all';
          for (var j = 0; j < pills.length; j++) {
            var active = pills[j] === pill;
            pills[j].classList.toggle('is-active', active);
            pills[j].setAttribute('aria-pressed', active ? 'true' : 'false');
          }
          runFilter();
        });
      })(pills[p]);
    }
    if (clearBtn) {
      clearBtn.addEventListener('click', function () {
        if (input) input.value = '';
        activeGroup = 'all';
        for (var j = 0; j < pills.length; j++) {
          var isAll = pills[j].dataset.pubSection === 'all';
          pills[j].classList.toggle('is-active', isAll);
          pills[j].setAttribute('aria-pressed', isAll ? 'true' : 'false');
        }
        runFilter();
        if (input) input.focus();
      });
    }
    runFilter();
  }

  function initScrollAndTop() {
    var progressBar = document.getElementById('scroll-progress');
    var backToTop = document.getElementById('back-to-top');
    var supportsTimeline =
      typeof CSS !== 'undefined' &&
      CSS.supports &&
      CSS.supports('animation-timeline', 'scroll()');
    var reducedMotion =
      window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    var ticking = false;
    function onScroll() {
      if (ticking) return;
      ticking = true;
      window.requestAnimationFrame(function () {
        var y = window.scrollY || document.documentElement.scrollTop || 0;
        if (progressBar && !supportsTimeline && !reducedMotion) {
          var max = document.documentElement.scrollHeight - window.innerHeight;
          var pct = max > 0 ? Math.min(1, Math.max(0, y / max)) : 0;
          progressBar.style.transform = 'scaleX(' + pct + ')';
        }
        if (backToTop) {
          backToTop.hidden = y < 420;
        }
        ticking = false;
      });
    }

    if ((progressBar && !supportsTimeline) || backToTop) {
      window.addEventListener('scroll', onScroll, { passive: true });
      onScroll();
    }

    if (backToTop) {
      backToTop.addEventListener('click', function () {
        window.scrollTo({
          top: 0,
          behavior: reducedMotion ? 'auto' : 'smooth'
        });
      });
    }
  }

  function initEducationFilter() {
    var bar = document.getElementById('edu-filter-bar');
    var grid = document.getElementById('edu-gallery-grid');
    if (!bar || !grid) return;

    var pills = bar.querySelectorAll('[data-edu-filter]');
    var countEl = document.getElementById('edu-filter-count');
    var cards = Array.prototype.slice.call(grid.querySelectorAll('.edu-card'));

    function applyFilter(cat) {
      var shown = 0;
      for (var i = 0; i < cards.length; i++) {
        var cats = (cards[i].dataset.eduCats || '').split(/\s+/);
        var match = cat === 'all' || cats.indexOf(cat) !== -1;
        cards[i].hidden = !match;
        if (match) shown++;
      }
      if (countEl) {
        countEl.textContent =
          cat === 'all'
            ? 'Showing ' + shown + ' educational resources'
            : 'Showing ' + shown + ' of ' + cards.length + ' educational resources';
      }
    }

    for (var j = 0; j < pills.length; j++) {
      (function (pill) {
        pill.addEventListener('click', function () {
          var target = pill.dataset.eduFilter || 'all';
          for (var k = 0; k < pills.length; k++) {
            var active = pills[k] === pill;
            pills[k].classList.toggle('is-active', active);
            pills[k].setAttribute('aria-pressed', active ? 'true' : 'false');
          }
          applyFilter(target);
        });
      })(pills[j]);
    }
  }

  function init() {
    initThemeToggle();
    initPostListFilter();
    initPublicationsFilter();
    initEducationFilter();
    initScrollAndTop();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
