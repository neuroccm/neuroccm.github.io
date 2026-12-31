(function () {
  'use strict';

  // Obfuscated target address fragments assembled only on trusted user interaction.
  // Never written into static HTML attributes or plain text on load.
  var K = 0x5a;
  var P1 = [2, 19, 60, 55];
  var P2 = [254, 227, 238, 18, 20, 10, 0, 23, 1, 3, 29, 8, 12, 18, 50, 46];
  var P3 = [60, 57];
  var SEP_A = 0x1a;
  var SEP_D = 0x74;

  function decodePart(arr) {
    var out = '';
    for (var i = arr.length - 1; i >= 0; i--) {
      var origIdx = arr.length - 1 - i;
      out += String.fromCharCode(arr[i] ^ (K + origIdx * 3));
    }
    return out;
  }

  function resolveAddress() {
    var at = String.fromCharCode(SEP_A ^ K);
    var dot = String.fromCharCode(SEP_D ^ K);
    return decodePart(P1) + at + decodePart(P2) + dot + decodePart(P3);
  }

  function isValidGithubUrl(value) {
    if (!value) return false;
    var trimmed = value.trim();
    return /^https:\/\/(www\.)?github\.com\/[A-Za-z0-9](?:[A-Za-z0-9-]{0,37}[A-Za-z0-9])?(?:\/[^\s]*)?$/i.test(trimmed);
  }

  function normalizeGithubInput(input) {
    if (!input) return;
    var val = input.value.trim();
    if (!val) return;
    if (/^(www\.)?github\.com\//i.test(val)) {
      input.value = 'https://' + val;
    } else if (/^http:\/\/(www\.)?github\.com\//i.test(val)) {
      input.value = val.replace(/^http:\/\//i, 'https://');
    }
  }

  function initContactComposer() {
    var form = document.getElementById('lab-contact-composer');
    if (!form) return;

    var honeypot = form.querySelector('#contact-website-hp');
    var typeRadios = form.querySelectorAll('input[name="inquiry_type"]');
    var studentFields = document.getElementById('student-required-fields');
    var streamRadios = form.querySelectorAll('input[name="student_stream"]');
    var deadlineNote = document.getElementById('tcairem-deadline-dynamic-note');
    var nameInput = document.getElementById('contact-name');
    var programInput = document.getElementById('contact-program');
    var githubInput = document.getElementById('contact-github');
    var repoInput = document.getElementById('contact-repo');
    var prereqAck = document.getElementById('contact-prereq-ack');
    var summaryInput = document.getElementById('contact-summary');
    var openMailBtn = document.getElementById('btn-open-mail');
    var revealBtn = document.getElementById('btn-reveal-address');
    var revealPanel = document.getElementById('revealed-contact-panel');
    var addressOutput = document.getElementById('revealed-email-output');
    var copyAddrBtn = document.getElementById('btn-copy-address');
    var copyDraftBtn = document.getElementById('btn-copy-draft');
    var draftPreview = document.getElementById('draft-preview-text');
    var statusEl = document.getElementById('composer-status');

    var announcer = document.createElement('div');
    announcer.setAttribute('aria-live', 'polite');
    announcer.className = 'visually-hidden';
    document.body.appendChild(announcer);
    var announceTimer = null;
    var announcedField = null;
    var flagged = new WeakSet();
    var announced = new WeakSet();

    function announce(msg, delay) {
      clearTimeout(announceTimer);
      announcer.textContent = '';
      announceTimer = setTimeout(function () {
        announcer.textContent = msg;
      }, delay || 100);
    }

    function setStatus(msg, isError) {
      if (!statusEl) return;
      statusEl.textContent = msg;
      statusEl.className = 'composer-status ' + (isError ? 'is-error' : 'is-success');
      statusEl.hidden = false;
      announce(msg, 120);
    }

    function linkError(el, shown) {
      var errorId = el.dataset.error;
      if (!errorId) return;
      var ids = (el.getAttribute('aria-describedby') || '')
        .split(/\s+/)
        .filter(function (id) { return id && id !== errorId; });
      if (shown) ids.push(errorId);
      if (ids.length) el.setAttribute('aria-describedby', ids.join(' '));
      else el.removeAttribute('aria-describedby');
    }

    function validateCustomField(el) {
      if (!el || el.disabled) return;
      if (el === githubInput) {
        normalizeGithubInput(el);
        if (el.required && !el.value.trim()) {
          el.setCustomValidity('Please enter your GitHub profile or repository URL.');
        } else if (el.value.trim() && !isValidGithubUrl(el.value)) {
          el.setCustomValidity('Enter a valid GitHub URL starting with https://github.com/your-username.');
        } else {
          el.setCustomValidity('');
        }
      } else if (el === repoInput) {
        normalizeGithubInput(el);
        if (el.value.trim() && !isValidGithubUrl(el.value)) {
          el.setCustomValidity('Enter a valid GitHub repository URL starting with https://github.com/.');
        } else {
          el.setCustomValidity('');
        }
      }
    }

    function supportsUserInvalid() {
      return typeof CSS !== 'undefined' && CSS.supports && CSS.supports('selector(:user-invalid)');
    }

    function syncAria(el, shouldAnnounce) {
      if (!el || !el.matches || !el.matches('input, select, textarea')) return;
      if (el.type === 'radio' || el === honeypot) return;
      validateCustomField(el);
      var nativeInvalid = supportsUserInvalid() && el.matches(':user-invalid');
      var fallbackInvalid = el.classList.contains('user-invalid-fallback') && !el.validity.valid;
      if (el.validity.valid) {
        el.classList.remove('user-invalid-fallback');
      }
      var isInvalid = nativeInvalid || fallbackInvalid;
      var wrapperField = el.closest('.composer-checkbox-field');
      if (wrapperField) wrapperField.classList.toggle('has-checkbox-error', isInvalid);
      if (isInvalid) {
        el.setAttribute('aria-invalid', 'true');
        linkError(el, true);
        flagged.add(el);
        if (shouldAnnounce && !announced.has(el)) {
          var errNode = document.getElementById(el.dataset.error || '');
          if (errNode) {
            announcedField = el;
            announce(errNode.textContent.replace(/\s+/g, ' ').trim(), 450);
          }
          announced.add(el);
        }
      } else if (flagged.has(el) || el.getAttribute('aria-invalid') !== 'true') {
        el.setAttribute('aria-invalid', 'false');
        linkError(el, false);
        flagged.delete(el);
        announced.delete(el);
        if (announcedField === el) {
          clearTimeout(announceTimer);
          announcer.textContent = '';
        }
      }
    }

    function getSelectedValue(radios, fallback) {
      for (var i = 0; i < radios.length; i++) {
        if (radios[i].checked) return radios[i].value;
      }
      return fallback;
    }

    function updateInquiryMode() {
      var mode = getSelectedValue(typeRadios, 'student');
      var isStudent = mode === 'student';
      if (studentFields) {
        studentFields.hidden = !isStudent;
        var controls = studentFields.querySelectorAll('input, select, textarea');
        for (var i = 0; i < controls.length; i++) {
          controls[i].disabled = !isStudent;
        }
      }
      if (githubInput) {
        githubInput.required = isStudent;
        if (!isStudent) {
          githubInput.setCustomValidity('');
          githubInput.classList.remove('user-invalid-fallback', 'user-valid-fallback');
          githubInput.setAttribute('aria-invalid', 'false');
          linkError(githubInput, false);
        }
      }
      if (programInput) {
        programInput.required = isStudent;
      }
      if (prereqAck) {
        prereqAck.required = isStudent;
        if (!isStudent) {
          prereqAck.classList.remove('user-invalid-fallback', 'user-valid-fallback');
          prereqAck.setAttribute('aria-invalid', 'false');
          linkError(prereqAck, false);
          var w = prereqAck.closest('.composer-checkbox-field');
          if (w) w.classList.remove('has-checkbox-error');
        }
      }
      updateDeadlineNote();
    }

    function updateDeadlineNote() {
      if (!deadlineNote) return;
      var mode = getSelectedValue(typeRadios, 'student');
      var stream = getSelectedValue(streamRadios, 'T-CAIREM 2027');
      if (mode !== 'student') {
        deadlineNote.hidden = true;
        return;
      }
      var cutoff = Date.parse('2027-01-08T04:59:59Z');
      var pastCutoff = Date.now() > cutoff;
      if (stream === 'T-CAIREM 2027') {
        deadlineNote.hidden = false;
        deadlineNote.textContent = pastCutoff
          ? 'Notice: The January 7, 2027 cutoff for the T-CAIREM Summer Research Program (the only three-month funded positions considered for 2027) has passed; applications for 2027 are no longer being considered.'
          : '2027 Funded Intake: T-CAIREM Summer Research Program (2027 cutoff: January 7, 2027) is the only funded application stream being considered for 2027, strictly for the three-month duration. Applications will no longer be considered after January 7, 2027.';
      } else {
        deadlineNote.hidden = false;
        deadlineNote.textContent = 'Note: For 2027 funded positions, only T-CAIREM Summer Research Program (2027 cutoff: January 7, 2027) applications for the three-month summer duration are being considered. Inquiries under other streams apply to future cycles only.';
      }
    }

    function buildEmailContent() {
      var mode = getSelectedValue(typeRadios, 'student');
      var name = (nameInput && nameInput.value.trim()) || '';
      var summary = (summaryInput && summaryInput.value.trim()) || '';
      var subject = '[SiLab] ';
      var lines = [];

      if (mode === 'student') {
        var stream = getSelectedValue(streamRadios, 'T-CAIREM 2027');
        var program = (programInput && programInput.value.trim()) || '';
        var gh = (githubInput && githubInput.value.trim()) || '';
        var repo = (repoInput && repoInput.value.trim()) || '';
        subject += 'Student Inquiry (' + stream + ')' + (name ? ' - ' + name : '');
        lines.push('Hello Gemma and Dr. Khosravani,');
        lines.push('');
        lines.push('Name: ' + name);
        lines.push('Stream: ' + stream);
        lines.push('Program & Institution: ' + program);
        lines.push('GitHub Profile / Repository: ' + gh);
        if (repo) lines.push('Featured Repository: ' + repo);
        lines.push('');
        lines.push('Background & Project Interest:');
        lines.push(summary);
      } else if (mode === 'collaboration') {
        subject += 'Research / Clinical Collaboration' + (name ? ' - ' + name : '');
        lines.push('Hello Gemma and Dr. Khosravani,');
        lines.push('');
        lines.push('Name: ' + name);
        lines.push('');
        lines.push('Inquiry:');
        lines.push(summary);
      } else {
        subject += 'General / Education Inquiry' + (name ? ' - ' + name : '');
        lines.push('Hello Gemma and Dr. Khosravani,');
        lines.push('');
        lines.push('Name: ' + name);
        lines.push('');
        lines.push('Message:');
        lines.push(summary);
      }

      return {
        subject: subject,
        body: lines.join('\n')
      };
    }

    function validateAll() {
      if (honeypot && honeypot.value.trim() !== '') {
        return false;
      }
      var controls = form.querySelectorAll('input:not([disabled]), textarea:not([disabled])');
      var firstInvalid = null;
      for (var i = 0; i < controls.length; i++) {
        var el = controls[i];
        if (el === honeypot || el.type === 'radio') continue;
        validateCustomField(el);
        var ok = el.validity.valid;
        el.classList.toggle('user-invalid-fallback', !ok);
        el.classList.toggle('user-valid-fallback', ok);
        var cbWrap = el.closest('.composer-checkbox-field');
        if (cbWrap) cbWrap.classList.toggle('has-checkbox-error', !ok);
        if (!ok) {
          el.setAttribute('aria-invalid', 'true');
          linkError(el, true);
          flagged.add(el);
          if (!firstInvalid) firstInvalid = el;
        } else {
          el.setAttribute('aria-invalid', 'false');
          linkError(el, false);
        }
      }
      if (!form.checkValidity() || firstInvalid) {
        if (firstInvalid) firstInvalid.focus();
        setStatus('Please complete the highlighted required fields (students must include a valid https://github.com/ link and confirm the intake prerequisites).', true);
        return false;
      }
      return true;
    }

    function showRevealedPanel(draft) {
      var addr = resolveAddress();
      if (addressOutput) addressOutput.textContent = addr;
      if (draftPreview) {
        draftPreview.textContent = 'To: ' + addr + '\nSubject: ' + draft.subject + '\n\n' + draft.body;
      }
      if (revealPanel) revealPanel.hidden = false;
      return addr;
    }

    form.querySelectorAll('input, textarea').forEach(function (el) {
      if (el !== honeypot && el.type !== 'radio' && el.type !== 'checkbox') {
        el.setAttribute('aria-invalid', 'false');
      }
    });

    typeRadios.forEach(function (r) {
      r.addEventListener('change', updateInquiryMode);
    });
    streamRadios.forEach(function (r) {
      r.addEventListener('change', updateDeadlineNote);
    });

    form.addEventListener('blur', function (e) {
      var el = e.target;
      if (!el.matches || !el.matches('input, textarea') || el === honeypot) return;
      validateCustomField(el);
      if (!supportsUserInvalid() && el.value.trim() !== '') {
        var ok = el.validity.valid;
        el.classList.toggle('user-invalid-fallback', !ok);
        el.classList.toggle('user-valid-fallback', ok);
      }
      syncAria(el, true);
    }, true);

    form.addEventListener('input', function (e) {
      var el = e.target;
      if (!el.matches || !el.matches('input, textarea') || el === honeypot) return;
      if (el === githubInput || el === repoInput) el.setCustomValidity('');
      if (!supportsUserInvalid() && el.classList.contains('user-invalid-fallback')) {
        validateCustomField(el);
        var ok = el.validity.valid;
        el.classList.toggle('user-invalid-fallback', !ok);
        el.classList.toggle('user-valid-fallback', ok);
      }
      if (el.hasAttribute('aria-invalid')) syncAria(el, false);
    });

    form.addEventListener('change', function (e) {
      var el = e.target;
      if (el === prereqAck) {
        el.classList.toggle('user-invalid-fallback', !el.checked);
        syncAria(el, true);
      }
    });

    form.addEventListener('invalid', function (e) {
      announced.add(e.target);
      syncAria(e.target, false);
    }, true);

    form.addEventListener('submit', function (e) {
      e.preventDefault();
      if (!e.isTrusted) return;
      if (!validateAll()) return;
      var draft = buildEmailContent();
      var addr = showRevealedPanel(draft);
      var mailto = 'mailto:' + addr +
        '?subject=' + encodeURIComponent(draft.subject) +
        '&body=' + encodeURIComponent(draft.body);
      setStatus('Opening your email client. You can also copy the address or formatted draft below.', false);
      window.location.href = mailto;
    });

    if (revealBtn) {
      revealBtn.addEventListener('click', function (e) {
        if (!e.isTrusted) return;
        if (!validateAll()) return;
        var draft = buildEmailContent();
        showRevealedPanel(draft);
        setStatus('Protected address revealed below. Use Copy Address or Copy Draft to paste into webmail.', false);
        if (copyAddrBtn) copyAddrBtn.focus();
      });
    }

    if (copyAddrBtn) {
      copyAddrBtn.addEventListener('click', function (e) {
        if (!e.isTrusted) return;
        var addr = resolveAddress();
        if (navigator.clipboard && navigator.clipboard.writeText) {
          navigator.clipboard.writeText(addr).then(function () {
            setStatus('Email address copied to clipboard.', false);
          }, function () {
            setStatus('Copy failed; please select and copy the address shown above.', true);
          });
        } else {
          setStatus('Please select and copy the address shown above.', false);
        }
      });
    }

    if (copyDraftBtn) {
      copyDraftBtn.addEventListener('click', function (e) {
        if (!e.isTrusted) return;
        if (!validateAll()) return;
        var draft = buildEmailContent();
        var text = 'To: ' + resolveAddress() + '\nSubject: ' + draft.subject + '\n\n' + draft.body;
        if (navigator.clipboard && navigator.clipboard.writeText) {
          navigator.clipboard.writeText(text).then(function () {
            setStatus('Full formatted email draft copied to clipboard.', false);
          }, function () {
            setStatus('Copy failed; please select and copy the draft shown above.', true);
          });
        } else {
          setStatus('Please select and copy the draft shown above.', false);
        }
      });
    }

    if (openMailBtn) {
      openMailBtn.type = 'submit';
    }

    updateInquiryMode();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initContactComposer);
  } else {
    initContactComposer();
  }
})();
