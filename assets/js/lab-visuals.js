(function () {
  'use strict';

  var SVG_NS = 'http://www.w3.org/2000/svg';

  function svgEl(tag, attrs, text) {
    var el = document.createElementNS(SVG_NS, tag);
    if (attrs) {
      for (var k in attrs) {
        if (Object.prototype.hasOwnProperty.call(attrs, k)) {
          el.setAttribute(k, String(attrs[k]));
        }
      }
    }
    if (text !== undefined && text !== null) {
      el.textContent = String(text);
    }
    return el;
  }

  function clearNode(node) {
    while (node && node.firstChild) {
      node.removeChild(node.firstChild);
    }
  }

  // ---------------------------------------------------------------------------
  // 1. Accessible Tabs (MWG tabs + search-hidden-content with beforematch)
  // ---------------------------------------------------------------------------
  function initLabTabs() {
    var tabContainers = document.querySelectorAll('.lab-viz-tabs');
    for (var c = 0; c < tabContainers.length; c++) {
      (function (container) {
        var tablist = container.querySelector('[role="tablist"]');
        if (!tablist) return;
        var tabs = Array.prototype.slice.call(tablist.querySelectorAll('[role="tab"]'));
        var panels = Array.prototype.slice.call(container.querySelectorAll('[role="tabpanel"]'));
        var supportsUntilFound = 'onbeforematch' in HTMLElement.prototype;

        function selectTab(targetTab, shouldFocus) {
          for (var i = 0; i < tabs.length; i++) {
            var tab = tabs[i];
            var isSelected = tab === targetTab;
            tab.setAttribute('aria-selected', isSelected ? 'true' : 'false');
            tab.setAttribute('tabindex', isSelected ? '0' : '-1');
            if (panels[i]) {
              if (isSelected) {
                panels[i].removeAttribute('hidden');
              } else if (supportsUntilFound) {
                panels[i].setAttribute('hidden', 'until-found');
              } else {
                panels[i].setAttribute('hidden', '');
              }
            }
          }
          if (shouldFocus) {
            targetTab.focus();
            if (targetTab.scrollIntoView) {
              targetTab.scrollIntoView({ block: 'nearest', inline: 'nearest' });
            }
          }
          window.dispatchEvent(new CustomEvent('silab:tabchange'));
        }

        for (var i = 0; i < tabs.length; i++) {
          (function (idx) {
            var tab = tabs[idx];
            tab.addEventListener('click', function () {
              selectTab(tab, false);
            });
            tab.addEventListener('keydown', function (e) {
              var nextIdx = -1;
              if (e.key === 'ArrowRight') nextIdx = (idx + 1) % tabs.length;
              else if (e.key === 'ArrowLeft') nextIdx = (idx - 1 + tabs.length) % tabs.length;
              else if (e.key === 'Home') nextIdx = 0;
              else if (e.key === 'End') nextIdx = tabs.length - 1;
              if (nextIdx !== -1) {
                e.preventDefault();
                selectTab(tabs[nextIdx], true);
              }
            });
            if (panels[idx]) {
              panels[idx].addEventListener('beforematch', function () {
                selectTab(tab, false);
              });
            }
          })(i);
        }
      })(tabContainers[c]);
    }
  }

  // ---------------------------------------------------------------------------
  // 2. Visualization 1: Stroke Resuscitation & QI Impact Explorer (Verified Data)
  // ---------------------------------------------------------------------------
  var RESUS_STREAMS = [
    {
      id: 'ed-2019',
      year: '2019',
      shortLabel: 'ED In Situ',
      title: 'Emergency Department In Situ Simulation (from 2019)',
      metric: 'Program origin',
      detail: 'Launched in situ with Emergency Department physicians and nurses, rehearsing the opening minutes of hyperacute code stroke activations and uncovering latent process gaps.'
    },
    {
      id: 'pcs-2020',
      year: '2020',
      shortLabel: 'Protected CS',
      title: 'Protected Code Stroke & CRM Framework (2020)',
      metric: '47,945 downloads, 171 citations',
      detail: 'First reframing of Crisis Resource Management for acute stroke care and the Protected Code Stroke protocol (AHA Stroke, Aug 2026 publisher metrics), adopted into national and international guidelines.'
    },
    {
      id: 'bootcamp',
      year: '2020-25',
      shortLabel: 'Boot Camp',
      title: 'Stroke Boot Camp for Incoming PGY1 Residents (2020-2025)',
      metric: '6 annual city-wide cohorts',
      detail: 'Annual July orientation at one of the Toronto academic hospitals for incoming University of Toronto neurology residents, run before residency begins and grown into full academic hospital simulation centre sessions.'
    },
    {
      id: 'csrn-dtct',
      year: 'Ongoing',
      shortLabel: 'CSRN & DT-CT',
      title: 'Code Stroke RN Simulation & Door-to-CT QI',
      metric: 'DTN 38.5 -> 29 min (-25%)',
      detail: 'Interprofessional code stroke nursing simulation paired with PDSA-cycle process redesign and Door-to-CT QI, achieving a durable 25% median door-to-needle reduction across 1,000+ code strokes/year.'
    },
    {
      id: 'src-to',
      year: 'Apr 2024',
      shortLabel: 'SRC-TO',
      title: 'Stroke Resuscitation Course Toronto (April 2024)',
      metric: "Canada's first local SRC",
      detail: 'Canada\'s first local Stroke Resuscitation Course, delivered in Toronto with NICE collaboration and funded through the Slamen-Fast New Initiatives in Neurology program.'
    },
    {
      id: 'src-fu',
      year: 'Jan 2025',
      shortLabel: 'SRC-FU',
      title: 'SRC Toronto Follow-Up & Acute Stroke POCUS (January 2025)',
      metric: 'POCUS + EVT complications',
      detail: 'Innovative curriculum for neurology residents integrating point-of-care ultrasound (cardiac, ONSD, pupillary, carotid, LP), simulation centre scenarios, and endovascular complications.'
    },
    {
      id: 'src-ottawa',
      year: 'Jun 2025',
      shortLabel: 'SRC-Ottawa',
      title: 'National Stroke Resuscitation Course (June 2025)',
      metric: 'First national CNSF delivery',
      detail: 'Canada\'s first national Stroke Resuscitation Course at the CNSF Annual Meeting (Dr. Khosravani, Course Director), alongside Endovascular Escapades on CNSF Stroke Day.'
    },
    {
      id: 'nvu-evt',
      year: 'In-House',
      shortLabel: 'B4 NVU & EVT',
      title: 'B4 Neurovascular Unit Skills Days & EVT Sedation Simulation',
      metric: '91% NVU participation',
      detail: 'Inpatient neurovascular nursing skills days (91% participation, measured confidence gains) plus Canada\'s first joint physician-nursing EVT sedation/airway simulation with anesthesia and endovascular teams.'
    },
    {
      id: 'psr-2026',
      year: 'May 2026',
      shortLabel: 'PSR 2026',
      title: 'Provincial Stroke Rounds & Regional Spread (May 2026)',
      metric: 'Requested for provincial distribution',
      detail: 'Presented at Provincial Stroke Rounds by Drs. Khosravani and Hawkes (44-slide deck & 58-min talk), supported by an educational platform with 25,000+ page-user instances across 9,100+ unique users.'
    }
  ];

  function initResusVisualizer() {
    var root = document.getElementById('silab-resus-viz');
    if (!root) return;

    var dtnChartHost = root.querySelector('[data-dtn-chart]');
    var dtnModeButtons = root.querySelectorAll('[data-dtn-mode]');
    var timelineHost = root.querySelector('[data-stream-timeline]');
    var detailTitle = root.querySelector('[data-stream-title]');
    var detailMeta = root.querySelector('[data-stream-meta]');
    var detailText = root.querySelector('[data-stream-detail]');

    var dtnMode = 'minutes';

    function renderDtnChart() {
      if (!dtnChartHost) return;
      clearNode(dtnChartHost);

      var rows = dtnMode === 'minutes'
        ? [
            { label: 'Pre-CRM Baseline', value: 38.5, unit: ' min', max: 45, kind: 'baseline', note: 'Before CRM simulation + PDSA' },
            { label: 'Post-CRM + PDSA', value: 29.0, unit: ' min', max: 45, kind: 'primary', note: '25% faster, durable >11 months' },
            { label: 'Sustained Current', value: 30.0, unit: ' min', max: 45, kind: 'sustained', note: 'Holding near 30 min (1,000+ codes/yr)' }
          ]
        : [
            { label: 'Pre-CRM Baseline', value: 100, unit: '%', max: 110, kind: 'baseline', note: 'Reference baseline (38.5 min)' },
            { label: 'Post-CRM + PDSA', value: 75.3, unit: '%', max: 110, kind: 'primary', note: '-24.7% median door-to-needle time' },
            { label: 'Sustained Current', value: 77.9, unit: '%', max: 110, kind: 'sustained', note: '-22.1% sustained reduction' }
          ];

      var width = 680;
      var height = 186;
      var labelW = 148;
      var barMaxW = 365;
      var topPad = 18;
      var rowH = 48;

      var svg = svgEl('svg', {
        viewBox: '0 0 ' + width + ' ' + height,
        class: 'viz-svg-chart',
        role: 'img',
        'aria-label': 'Toronto academic hospital median door-to-needle time comparison showing a 25 percent reduction from 38.5 minutes to 29.0 minutes after Crisis Resource Management simulation and PDSA redesign'
      });

      var defs = svgEl('defs');
      var pat = svgEl('pattern', {
        id: 'silab-hatch',
        width: '6',
        height: '6',
        patternUnits: 'userSpaceOnUse',
        patternTransform: 'rotate(45)'
      });
      pat.appendChild(svgEl('line', { x1: '0', y1: '0', x2: '0', y2: '6', class: 'viz-hatch-line' }));
      defs.appendChild(pat);
      svg.appendChild(defs);

      var ticks = dtnMode === 'minutes' ? [0, 15, 30, 45] : [0, 25, 50, 75, 100];
      for (var t = 0; t < ticks.length; t++) {
        var gx = labelW + (ticks[t] / rows[0].max) * barMaxW;
        svg.appendChild(svgEl('line', {
          x1: gx,
          y1: topPad - 6,
          x2: gx,
          y2: topPad + rowH * rows.length - 8,
          class: 'viz-grid-line'
        }));
        svg.appendChild(svgEl('text', {
          x: gx,
          y: height - 6,
          'text-anchor': 'middle',
          class: 'viz-axis-label'
        }, ticks[t] + (dtnMode === 'minutes' ? 'm' : '%')));
      }

      for (var i = 0; i < rows.length; i++) {
        var r = rows[i];
        var y = topPad + i * rowH;
        var bw = Math.max(8, (r.value / r.max) * barMaxW);

        svg.appendChild(svgEl('text', {
          x: labelW - 10,
          y: y + 18,
          'text-anchor': 'end',
          class: 'viz-row-label'
        }, r.label));

        svg.appendChild(svgEl('rect', {
          x: labelW,
          y: y + 4,
          width: bw,
          height: 22,
          rx: 2,
          class: 'viz-bar viz-bar-' + r.kind
        }));

        if (r.kind === 'baseline') {
          svg.appendChild(svgEl('rect', {
            x: labelW,
            y: y + 4,
            width: bw,
            height: 22,
            rx: 2,
            fill: 'url(#silab-hatch)',
            class: 'viz-bar-pattern-overlay'
          }));
        }

        svg.appendChild(svgEl('text', {
          x: labelW + bw + 8,
          y: y + 19,
          class: 'viz-value-label'
        }, r.value + r.unit));

        svg.appendChild(svgEl('text', {
          x: labelW,
          y: y + 39,
          class: 'viz-sub-note'
        }, r.note));
      }

      dtnChartHost.appendChild(svg);
    }

    for (var b = 0; b < dtnModeButtons.length; b++) {
      (function (btn) {
        btn.addEventListener('click', function () {
          dtnMode = btn.dataset.dtnMode || 'minutes';
          for (var j = 0; j < dtnModeButtons.length; j++) {
            var active = dtnModeButtons[j] === btn;
            dtnModeButtons[j].classList.toggle('is-active', active);
            dtnModeButtons[j].setAttribute('aria-pressed', active ? 'true' : 'false');
          }
          renderDtnChart();
        });
      })(dtnModeButtons[b]);
    }

    function selectStream(stream) {
      if (detailTitle) detailTitle.textContent = stream.title;
      if (detailMeta) detailMeta.textContent = stream.year + ' \u00b7 ' + stream.metric;
      if (detailText) detailText.textContent = stream.detail;
      if (!timelineHost) return;
      var btns = timelineHost.querySelectorAll('.viz-stream-node');
      for (var i = 0; i < btns.length; i++) {
        var active = btns[i].dataset.streamId === stream.id;
        btns[i].classList.toggle('is-active', active);
        btns[i].setAttribute('aria-pressed', active ? 'true' : 'false');
      }
    }

    if (timelineHost) {
      clearNode(timelineHost);
      for (var s = 0; s < RESUS_STREAMS.length; s++) {
        (function (stream) {
          var btn = document.createElement('button');
          btn.type = 'button';
          btn.className = 'viz-stream-node';
          btn.dataset.streamId = stream.id;
          btn.setAttribute('aria-pressed', 'false');

          var yr = document.createElement('span');
          yr.className = 'viz-stream-year';
          yr.textContent = stream.year;

          var lbl = document.createElement('span');
          lbl.className = 'viz-stream-label';
          lbl.textContent = stream.shortLabel;

          btn.appendChild(yr);
          btn.appendChild(lbl);
          btn.addEventListener('click', function () {
            selectStream(stream);
          });
          timelineHost.appendChild(btn);
        })(RESUS_STREAMS[s]);
      }
      selectStream(RESUS_STREAMS[3]);
    }

    renderDtnChart();
  }

  // ---------------------------------------------------------------------------
  // 3. Visualization 2: Acoustic Biomarker / Sonic Diagnosis Pipeline (MASA)
  // ---------------------------------------------------------------------------
  function initSonicVisualizer() {
    var root = document.getElementById('silab-sonic-viz');
    if (!root) return;

    var canvas = root.querySelector('[data-sonic-canvas]');
    var modeBtns = root.querySelectorAll('[data-sonic-mode]');
    var probeSlider = root.querySelector('[data-sonic-probe]');
    var probeOut = root.querySelector('[data-sonic-probe-out]');
    var sweepBtn = root.querySelector('[data-sonic-sweep]');
    var readoutF0 = root.querySelector('[data-readout-f0]');
    var readoutHnr = root.querySelector('[data-readout-hnr]');
    var readoutAttn = root.querySelector('[data-readout-attn]');
    var modeSummary = root.querySelector('[data-sonic-summary]');

    if (!canvas || !canvas.getContext) return;
    var ctx = canvas.getContext('2d');
    var mode = 'baseline';
    var probeT = 0.45;
    var animId = null;
    var isPlaying = false;

    var modeDescriptions = {
      baseline: 'Harmonic baseline: stable fundamental frequency (F0) and clean upper formants (F1-F3) with minimal inter-harmonic acoustic turbulence.',
      perturbed: 'Acoustic perturbation regime (conceptual): elevated pitch shimmer/jitter, subharmonic energy, and upper-band spectral noise characteristic of wet phonation.',
      attention: 'CNN / Vision Transformer patch attention overlay: highlights the time-frequency spectral patches weighted most strongly during swallowing-risk classification.'
    };

    function colorForIntensity(v, isDark) {
      var t = Math.max(0, Math.min(1, v));
      var r, g, b;
      if (t < 0.5) {
        var u = t * 2;
        if (isDark) {
          r = Math.round(18 + u * 20);
          g = Math.round(24 + u * 112);
          b = Math.round(38 + u * 124);
        } else {
          r = Math.round(240 - u * 195);
          g = Math.round(242 - u * 110);
          b = Math.round(245 - u * 75);
        }
      } else {
        var w = (t - 0.5) * 2;
        if (isDark) {
          r = Math.round(38 + w * 206);
          g = Math.round(136 + w * 78);
          b = Math.round(162 - w * 114);
        } else {
          r = Math.round(45 + w * 165);
          g = Math.round(132 - w * 38);
          b = Math.round(170 - w * 145);
        }
      }
      return 'rgb(' + r + ',' + g + ',' + b + ')';
    }

    function pseudoNoise(x, y) {
      var s = Math.sin(x * 12.9898 + y * 78.233) * 43758.5453;
      return s - Math.floor(s);
    }

    function drawSpectrogram() {
      var dpr = Math.min(window.devicePixelRatio || 1, 2);
      var cssW = canvas.clientWidth || 640;
      var cssH = 220;
      if (canvas.width !== Math.round(cssW * dpr) || canvas.height !== Math.round(cssH * dpr)) {
        canvas.width = Math.round(cssW * dpr);
        canvas.height = Math.round(cssH * dpr);
      }
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      var rootTheme = document.documentElement.getAttribute('data-theme');
      var sysDark = window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches;
      var isDark = rootTheme === 'dark' || (!rootTheme && sysDark);

      var padL = 46;
      var padR = 14;
      var padT = 16;
      var padB = 30;
      var plotW = cssW - padL - padR;
      var plotH = cssH - padT - padB;

      ctx.fillStyle = isDark ? '#17191d' : '#f8f9fb';
      ctx.fillRect(0, 0, cssW, cssH);

      var cols = 72;
      var rows = 28;
      var cellW = plotW / cols;
      var cellH = plotH / rows;
      var isPerturbed = mode === 'perturbed' || mode === 'attention';

      for (var ix = 0; ix < cols; ix++) {
        var tNorm = ix / (cols - 1);
        var vibrato = isPerturbed ? Math.sin(tNorm * 28) * 0.045 : Math.sin(tNorm * 10) * 0.012;
        for (var iy = 0; iy < rows; iy++) {
          var fNorm = 1 - iy / (rows - 1);
          var fKhz = fNorm * 4.0;
          var e0 = Math.exp(-Math.pow((fKhz - (0.16 + vibrato)) / 0.14, 2)) * 0.92;
          var e1 = Math.exp(-Math.pow((fKhz - (0.76 + vibrato * 2.2)) / 0.24, 2)) * 0.86;
          var e2 = Math.exp(-Math.pow((fKhz - (1.42 - vibrato * 2.5)) / 0.30, 2)) * 0.68;
          var e3 = Math.exp(-Math.pow((fKhz - (2.58 + vibrato * 1.8)) / 0.36, 2)) * 0.44;
          var energy = Math.max(e0, e1, e2, e3);
          energy *= 0.86 + 0.14 * Math.sin(fKhz * 16 + tNorm * 5);

          if (isPerturbed) {
            var burst = Math.exp(-Math.pow((tNorm - 0.52) / 0.28, 2));
            var subh = Math.exp(-Math.pow((fKhz - 0.44) / 0.16, 2)) * 0.58 * burst;
            var turb = (fKhz > 1.7 ? 0.38 : 0.14) * burst * pseudoNoise(ix, iy);
            energy = Math.min(1, energy * (1 - 0.18 * burst) + subh + turb);
          } else {
            energy = Math.min(1, energy + 0.04 * pseudoNoise(ix, iy));
          }

          ctx.fillStyle = colorForIntensity(energy, isDark);
          ctx.fillRect(
            padL + ix * cellW,
            padT + iy * cellH,
            Math.ceil(cellW) + 0.3,
            Math.ceil(cellH) + 0.3
          );
        }
      }

      if (mode === 'attention') {
        var pCols = 12;
        var pRows = 4;
        var pw = plotW / pCols;
        var ph = plotH / pRows;
        for (var pc = 0; pc < pCols; pc++) {
          for (var pr = 0; pr < pRows; pr++) {
            var cx = (pc + 0.5) / pCols;
            var cy = 1 - (pr + 0.5) / pRows;
            var wCenter = Math.exp(-Math.pow((cx - 0.52) / 0.24, 2));
            var wBand = (cy > 0.45 || (cy > 0.1 && cy < 0.35)) ? 1 : 0.35;
            var attn = wCenter * wBand;
            ctx.strokeStyle = isDark ? 'rgba(255,255,255,0.28)' : 'rgba(15,42,68,0.28)';
            ctx.lineWidth = 1;
            ctx.strokeRect(padL + pc * pw, padT + pr * ph, pw, ph);
            if (attn > 0.48) {
              ctx.fillStyle = 'rgba(220, 76, 54, ' + (attn * 0.32).toFixed(2) + ')';
              ctx.fillRect(padL + pc * pw + 1, padT + pr * ph + 1, pw - 2, ph - 2);
              ctx.strokeStyle = isDark ? '#ffb4a2' : '#9e1c10';
              ctx.lineWidth = 1.6;
              ctx.strokeRect(padL + pc * pw + 1, padT + pr * ph + 1, pw - 2, ph - 2);
            }
          }
        }
      }

      ctx.strokeStyle = isDark ? '#6f7785' : '#4a5568';
      ctx.lineWidth = 1;
      ctx.strokeRect(padL, padT, plotW, plotH);

      ctx.fillStyle = isDark ? '#c6ccd6' : '#333b48';
      ctx.font = '11px -apple-system, BlinkMacSystemFont, "Helvetica Neue", Arial, sans-serif';
      ctx.textAlign = 'right';
      ctx.textBaseline = 'middle';
      var freqTicks = [4, 3, 2, 1, 0];
      for (var ft = 0; ft < freqTicks.length; ft++) {
        var fy = padT + (ft / (freqTicks.length - 1)) * plotH;
        ctx.fillText(freqTicks[ft] + ' kHz', padL - 6, fy);
      }

      ctx.textAlign = 'center';
      ctx.textBaseline = 'top';
      var timeTicks = [0.0, 0.5, 1.0, 1.5, 2.0];
      for (var tt = 0; tt < timeTicks.length; tt++) {
        var tx = padL + (tt / (timeTicks.length - 1)) * plotW;
        ctx.fillText(timeTicks[tt].toFixed(1) + 's', tx, padT + plotH + 6);
      }

      var probeX = padL + probeT * plotW;
      ctx.beginPath();
      ctx.setLineDash([4, 3]);
      ctx.moveTo(probeX, padT);
      ctx.lineTo(probeX, padT + plotH);
      ctx.strokeStyle = isDark ? '#ffffff' : '#0f2a44';
      ctx.lineWidth = 1.8;
      ctx.stroke();
      ctx.setLineDash([]);

      var sec = (probeT * 2.0).toFixed(2);
      if (probeOut) probeOut.textContent = sec + ' s';
      var burstVal = Math.exp(-Math.pow((probeT - 0.52) / 0.28, 2));
      var f0Est = isPerturbed ? Math.round(138 + Math.sin(probeT * 28) * 14) : Math.round(136 + Math.sin(probeT * 10) * 3);
      var hnrEst = isPerturbed ? (11.4 - 4.8 * burstVal).toFixed(1) : (21.6 - 0.9 * Math.abs(Math.sin(probeT * 6))).toFixed(1);
      var attnScore = isPerturbed ? (0.34 + 0.58 * burstVal).toFixed(2) : (0.14 + 0.08 * burstVal).toFixed(2);

      if (readoutF0) readoutF0.textContent = f0Est + ' Hz';
      if (readoutHnr) readoutHnr.textContent = hnrEst + ' dB';
      if (readoutAttn) readoutAttn.textContent = attnScore;
      if (modeSummary) modeSummary.textContent = modeDescriptions[mode] || '';
    }

    for (var i = 0; i < modeBtns.length; i++) {
      (function (btn) {
        btn.addEventListener('click', function () {
          mode = btn.dataset.sonicMode || 'baseline';
          for (var j = 0; j < modeBtns.length; j++) {
            var active = modeBtns[j] === btn;
            modeBtns[j].classList.toggle('is-active', active);
            modeBtns[j].setAttribute('aria-pressed', active ? 'true' : 'false');
          }
          drawSpectrogram();
        });
      })(modeBtns[i]);
    }

    if (probeSlider) {
      probeSlider.addEventListener('input', function () {
        probeT = parseFloat(probeSlider.value) || 0;
        drawSpectrogram();
      });
    }

    function stopSweep() {
      isPlaying = false;
      if (animId) cancelAnimationFrame(animId);
      animId = null;
      if (sweepBtn) sweepBtn.textContent = 'Animate Sweep';
    }

    if (sweepBtn) {
      var prefersReduced = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      if (prefersReduced) {
        sweepBtn.hidden = true;
      } else {
        sweepBtn.addEventListener('click', function () {
          if (isPlaying) {
            stopSweep();
            return;
          }
          isPlaying = true;
          sweepBtn.textContent = 'Pause Sweep';
          var lastTs = null;
          function tick(ts) {
            if (!isPlaying) return;
            if (lastTs !== null) {
              var dt = (ts - lastTs) / 1000;
              probeT = (probeT + dt * 0.22) % 1;
              if (probeSlider) probeSlider.value = probeT.toFixed(2);
              drawSpectrogram();
            }
            lastTs = ts;
            animId = requestAnimationFrame(tick);
          }
          animId = requestAnimationFrame(tick);
        });
      }
    }

    window.addEventListener('resize', drawSpectrogram);
    window.addEventListener('silab:tabchange', drawSpectrogram);
    if (typeof MutationObserver !== 'undefined') {
      new MutationObserver(drawSpectrogram).observe(document.documentElement, {
        attributes: true,
        attributeFilter: ['data-theme']
      });
    }

    drawSpectrogram();
  }

  // ---------------------------------------------------------------------------
  // 4. Visualization 3: Three-Pillar Translational Ecosystem Map
  // ---------------------------------------------------------------------------
  var ECOSYSTEM_DATA = {
    ai4qi: {
      title: 'Pillar 1: #AI4QI / ML4QI & Sonic Diagnosis',
      subtitle: 'Bedside physiologic audio, deep learning & clinical NLP',
      summary: 'Applies CNNs, Vision Transformers, acoustic signal processing, and clinical LLMs to real-world stroke and inpatient neurology workflows for measurable quality improvement.',
      projects: [
        'Project MASA (Machine Learning Assisted Swallowing Assessment, TOR-BSST)',
        'Pal-MASA (Voice biomarkers for dysphagia screening beyond stroke; T-CAIREM 2026)',
        'SEE2SOUND (Spatial audio generation, accepted at SIGGRAPH 2025)',
        '1stroke & Project APEX (LLMs for EHR workflows, stroke pathways & academic evaluation)'
      ],
      partners: 'T-CAIREM · Toronto Academic Hospital Research Institute · NQIL · University of Toronto Neurology'
    },
    resus: {
      title: 'Pillar 2: Stroke Resuscitation & CRM Simulation',
      subtitle: 'Interprofessional resuscitation science & human factors (NICE)',
      summary: 'Originators of the "stroke resuscitation" concept and Protected Code Stroke protocol, embedding Crisis Resource Management and multi-stream simulation across hyperacute stroke care.',
      projects: [
        'Protected Code Stroke (47,945 downloads, 171 citations; national & international guidelines)',
        'Multi-stream Toronto academic hospital simulation: ED In Situ, CSRN, Boot Camp, B4 NVU (91%), EVT Sedation',
        'Stroke Resuscitation Courses: SRC-TO (2024), SRC-FU POCUS (2025), SRC-Ottawa National (2025)',
        '25% median door-to-needle reduction (38.5 to 29 min across 1,000+ code strokes/yr)'
      ],
      partners: 'NICE (@neuroresuslab) · Toronto Academic Hospital Simulation Centre · Toronto Stroke Networks'
    },
    palliative: {
      title: 'Pillar 3: Integrative Stroke Palliative Care & Education',
      subtitle: 'Compassionate acute stroke pathways & open medical education',
      summary: 'Develops evidence-based protocols integrating palliative medicine alongside maximal acute stroke intervention, complemented by open resident and clinician education.',
      projects: [
        'Routine integration of palliative care in acute stroke & Pal-MASA clinical translation',
        'EEG Physics for Residents (8 interactive volume-conduction lessons & practice cases)',
        'Stroke FM Podcast (Official podcast of the Canadian Stroke Consortium)',
        'Educational platform reaching 25,000+ page-user instances across 9,100+ unique users'
      ],
      partners: 'Division of Neurology, U of T · Canadian Stroke Consortium · NORSE Institute'
    }
  };

  function initEcosystemVisualizer() {
    var root = document.getElementById('silab-ecosystem-viz');
    if (!root) return;

    var buttons = root.querySelectorAll('[data-pillar]');
    var titleEl = root.querySelector('[data-eco-title]');
    var subEl = root.querySelector('[data-eco-sub]');
    var sumEl = root.querySelector('[data-eco-summary]');
    var listEl = root.querySelector('[data-eco-list]');
    var partnerEl = root.querySelector('[data-eco-partners]');
    var svgNodes = root.querySelectorAll('[data-svg-pillar]');

    function selectPillar(key) {
      var data = ECOSYSTEM_DATA[key] || ECOSYSTEM_DATA.ai4qi;
      if (titleEl) titleEl.textContent = data.title;
      if (subEl) subEl.textContent = data.subtitle;
      if (sumEl) sumEl.textContent = data.summary;
      if (partnerEl) partnerEl.textContent = 'Collaborating ecosystem: ' + data.partners;
      if (listEl) {
        clearNode(listEl);
        for (var i = 0; i < data.projects.length; i++) {
          var li = document.createElement('li');
          li.textContent = data.projects[i];
          listEl.appendChild(li);
        }
      }
      for (var b = 0; b < buttons.length; b++) {
        var active = buttons[b].dataset.pillar === key;
        buttons[b].classList.toggle('is-active', active);
        buttons[b].setAttribute('aria-pressed', active ? 'true' : 'false');
      }
      for (var n = 0; n < svgNodes.length; n++) {
        var match = svgNodes[n].dataset.svgPillar === key;
        svgNodes[n].classList.toggle('is-selected', match);
      }
    }

    for (var i = 0; i < buttons.length; i++) {
      (function (btn) {
        btn.addEventListener('click', function () {
          selectPillar(btn.dataset.pillar);
        });
      })(buttons[i]);
    }
    selectPillar('ai4qi');
  }

  // ---------------------------------------------------------------------------
  // 5. Visualization 4: Publications Interactive SVG Chart
  // ---------------------------------------------------------------------------
  function initPublicationsChart() {
    var vintageHost = document.getElementById('vintage-pub-chart');
    var vintageContent = document.getElementById('vintage-pub-content');
    if (!vintageHost || !vintageContent) return;

    var groups = [
      { key: 'recent', label: 'Stroke & Resuscitation (2020-2023)' },
      { key: 'neuro', label: 'Epilepsy & Neurophysiology' },
      { key: 'critical', label: 'Critical Care & Imaging' },
      { key: 'theses', label: 'Theses & Open Code' }
    ];
    var counts = [];
    var maxC = 1;
    for (var k = 0; k < groups.length; k++) {
      var sec = vintageContent.querySelector('[data-pub-group="' + groups[k].key + '"]');
      var leafCount = 0;
      if (sec) {
        var lis = sec.querySelectorAll('li');
        for (var li = 0; li < lis.length; li++) {
          if (!lis[li].querySelector('ul, ol')) leafCount++;
        }
      }
      if (leafCount > maxC) maxC = leafCount;
      counts.push({ key: groups[k].key, label: groups[k].label, count: leafCount });
    }

    clearNode(vintageHost);
    var w = 660;
    var h = 152;
    var lblW = 240;
    var maxBarW = 340;
    var svg2 = svgEl('svg', {
      viewBox: '0 0 ' + w + ' ' + h,
      class: 'viz-svg-chart pub-chart-svg',
      role: 'img',
      'aria-label': 'Interactive publication archive composition by research area'
    });

    for (var r = 0; r < counts.length; r++) {
      (function (item, rowIdx) {
        var y = 14 + rowIdx * 34;
        var bw = Math.max(10, (item.count / maxC) * maxBarW);
        var g = svgEl('g', {
          class: 'pub-bar-group',
          tabindex: '0',
          role: 'button',
          'data-bar-section': item.key,
          'aria-label': 'Filter ' + item.label + ' (' + item.count + ' items)'
        });

        g.appendChild(svgEl('rect', {
          x: 0,
          y: y - 4,
          width: w,
          height: 30,
          fill: 'transparent'
        }));

        g.appendChild(svgEl('text', {
          x: lblW - 10,
          y: y + 15,
          'text-anchor': 'end',
          class: 'viz-row-label'
        }, item.label));

        g.appendChild(svgEl('rect', {
          x: lblW,
          y: y + 2,
          width: bw,
          height: 20,
          rx: 2,
          class: 'viz-bar viz-bar-primary'
        }));

        g.appendChild(svgEl('text', {
          x: lblW + bw + 8,
          y: y + 16,
          class: 'viz-value-label'
        }, item.count + (item.count === 1 ? ' item' : ' items')));

        function activateSection() {
          var btn = document.querySelector('#vintage-pub-filter [data-pub-section="' + item.key + '"]');
          if (btn) btn.click();
        }

        g.addEventListener('click', activateSection);
        g.addEventListener('keydown', function (e) {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            activateSection();
          }
        });
        svg2.appendChild(g);
      })(counts[r], r);
    }
    vintageHost.appendChild(svg2);
  }

  function initAll() {
    initLabTabs();
    initResusVisualizer();
    initSonicVisualizer();
    initEcosystemVisualizer();
    initPublicationsChart();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initAll);
  } else {
    initAll();
  }
})();
