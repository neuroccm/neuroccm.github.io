---
layout: page
title: Contact
permalink: /contact/
comments: FALSE
contact_page: true
---

## Contact the Lab

<div class="lab-bulletin lab-bulletin-deadline" role="note" aria-label="T-CAIREM 2027 funded intake and application cutoff">
  <div class="lab-bulletin-badge">Bulletin &middot; 2027 Funded Intake</div>
  <p><strong>T-CAIREM Summer Research Program (2027 cutoff: January 7, 2027):</strong> These are the <strong>only funded student applications being considered for 2027</strong>, and <strong>only for the three-month summer duration</strong>. Given the high number of applicants and project requirements, applications will <strong>no longer be considered after January 7, 2027</strong>.</p>
</div>

> **Students, please read this first.** For 2027, **[T-CAIREM Summer Research Program](https://tcairem.utoronto.ca/summer-research-program) (2027 cutoff: January 7, 2027)** applications are the **only funded student positions being considered**, and **only for the three-month summer duration** (May to August). The lab takes **a maximum of 1-2 students once per year**, strictly over the summer. Other funded streams (such as [CREMS](https://md.utoronto.ca/crems-summer-research-program) in alternate years) and off-cycle or multi-term funded positions are not being considered for 2027. Once the cycle's places are filled or the January 7, 2027 cutoff passes, we are unable to consider further requests until the next cycle. Dates, stipends, and eligibility are set by T-CAIREM, not by the lab, and are subject to change; please confirm current timelines and eligibility on the T-CAIREM page before writing.

{% include student_technical_bar.html %}

Thank you for your interest in the Stroke Innovation Lab (SiLab). Our lab assistant, **Gemma**, manages all incoming inquiries and will get back to you.

**If you are writing outside these windows:** thank you for thinking of the lab. The interest is genuinely appreciated and every message is read, though replies may be delayed. We are best placed to respond when an inquiry arrives during one of the funding cycles above, when there is a live opportunity to act on it.

---

### Prepare a Protected Lab Inquiry

<p class="contact-privacy-note">To protect the lab inbox from automated scrapers and harvesters, the email address is never published in page HTML. This inquiry builder runs strictly in your browser with no third-party form services, cookies, or trackers: complete the fields below to open a pre-filled draft in your email client or reveal and copy the address.</p>

<form id="lab-contact-composer" class="contact-composer" novalidate aria-labelledby="composer-heading">
  <h4 id="composer-heading" class="visually-hidden">Lab inquiry builder</h4>

  <div class="hp-field" aria-hidden="true">
    <label for="contact-website-hp">Leave this field blank</label>
    <input type="text" id="contact-website-hp" name="website" tabindex="-1" autocomplete="off">
  </div>

  <fieldset class="composer-fieldset">
    <legend>Inquiry type</legend>
    <div class="radio-group">
      <div class="radio-option">
        <input type="radio" id="type-student" name="inquiry_type" value="student" checked>
        <label for="type-student">Student inquiry (2027 funded intake: T-CAIREM Summer Research Program only, 3-month duration)</label>
      </div>
      <div class="radio-option">
        <input type="radio" id="type-collab" name="inquiry_type" value="collaboration">
        <label for="type-collab">Clinical or research collaboration</label>
      </div>
      <div class="radio-option">
        <input type="radio" id="type-general" name="inquiry_type" value="general">
        <label for="type-general">Education, podcast, or general inquiry</label>
      </div>
    </div>
  </fieldset>

  <div class="composer-field">
    <label for="contact-name">Full name <span class="req-mark" aria-hidden="true">*</span></label>
    <input type="text" id="contact-name" name="name" autocomplete="name" required data-error="contact-name-error">
    <div id="contact-name-error" class="field-error">Error: Please enter your full name.</div>
  </div>

  <div id="student-required-fields">
    <fieldset class="composer-fieldset">
      <legend>Funding route / program stream (2027: T-CAIREM only, 3-month duration)</legend>
      <div class="radio-group">
        <div class="radio-option radio-option-featured">
          <input type="radio" id="stream-tcairem" name="student_stream" value="T-CAIREM 2027" checked>
          <label for="stream-tcairem">
            <span class="stream-featured-title">T-CAIREM Summer Research Program (2027 cutoff: January 7, 2027)</span>
            <span class="stream-only-badge">Only 2027 Funded Intake &middot; 3-Month Duration</span>
            <span class="stream-featured-detail">The only funded student applications being considered for 2027, strictly for the three-month summer duration.</span>
          </label>
        </div>
        <div class="radio-option radio-option-secondary">
          <input type="radio" id="stream-crems" name="student_stream" value="CREMS">
          <label for="stream-crems">CREMS Summer Research Program (not considered for 2027 funded positions; future cycles only)</label>
        </div>
        <div class="radio-option radio-option-secondary">
          <input type="radio" id="stream-other" name="student_stream" value="Future cycle / Other">
          <label for="stream-other">Future summer cycle inquiry (2028+; no other funded positions for 2027)</label>
        </div>
      </div>
      <p id="tcairem-deadline-dynamic-note" class="composer-inline-notice"></p>
    </fieldset>

    <div class="composer-field">
      <label for="contact-program">Program, year, and institution <span class="req-mark" aria-hidden="true">*</span></label>
      <span id="contact-program-hint" class="field-hint">Example: 3rd-year Computer Science, University of Toronto</span>
      <input type="text" id="contact-program" name="program" required aria-describedby="contact-program-hint" data-error="contact-program-error">
      <div id="contact-program-error" class="field-error">Error: Please state your academic program, year, and institution.</div>
    </div>

    <div class="composer-field">
      <label for="contact-github">GitHub profile or repository URL <span class="req-mark" aria-hidden="true">*</span></label>
      <span id="contact-github-hint" class="field-hint">Required for all student inquiries. Format: https://github.com/your-username</span>
      <input
        type="url"
        id="contact-github"
        name="github_url"
        required
        autocomplete="url"
        autocorrect="off"
        autocapitalize="none"
        spellcheck="false"
        inputmode="url"
        aria-describedby="contact-github-hint"
        data-error="contact-github-error"
      >
      <div id="contact-github-error" class="field-error">Error: Enter a valid GitHub link in the format https://github.com/your-username (or a specific repository URL).</div>
    </div>

    <div class="composer-field">
      <label for="contact-repo">Featured GitHub repository URL (optional)</label>
      <span id="contact-repo-hint" class="field-hint">Optional link to a specific repository that best shows your work.</span>
      <input
        type="url"
        id="contact-repo"
        name="featured_repo"
        autocorrect="off"
        autocapitalize="none"
        spellcheck="false"
        inputmode="url"
        aria-describedby="contact-repo-hint"
        data-error="contact-repo-error"
      >
      <div id="contact-repo-error" class="field-error">Error: Enter a valid GitHub URL starting with https://github.com/ or leave this field blank.</div>
    </div>

    <div class="composer-field composer-checkbox-field">
      <div class="checkbox-option">
        <input type="checkbox" id="contact-prereq-ack" name="prereq_ack" required data-error="contact-prereq-error">
        <label for="contact-prereq-ack">I confirm that I have reviewed the technical prerequisites above, understand that for 2027 only three-month funded T-CAIREM Summer Research Program applications (cutoff: January 7, 2027) are being considered, and have included my GitHub repositories. <span class="req-mark" aria-hidden="true">*</span></label>
      </div>
      <div id="contact-prereq-error" class="field-error">Error: Please confirm that you have reviewed the annual intake window, technical prerequisites, and GitHub requirement.</div>
    </div>
  </div>

  <div class="composer-field">
    <label for="contact-summary">Brief note on your background and interest <span class="req-mark" aria-hidden="true">*</span></label>
    <span id="contact-summary-hint" class="field-hint">Two to four sentences on your coding or clinical research experience and which lab area interests you. Do not include personal health information.</span>
    <textarea id="contact-summary" name="summary" rows="4" required minlength="15" aria-describedby="contact-summary-hint" data-error="contact-summary-error"></textarea>
    <div id="contact-summary-error" class="field-error">Error: Please include a brief summary (at least 15 characters) of your background and interest.</div>
  </div>

  <div class="composer-actions">
    <button type="submit" id="btn-open-mail" class="contact-email-button">
      Open Pre-Filled Email
    </button>
    <button type="button" id="btn-reveal-address" class="contact-secondary-button">
      Reveal Protected Address &amp; Draft
    </button>
  </div>

  <div id="composer-status" class="composer-status" role="status" hidden></div>

  <div id="revealed-contact-panel" class="revealed-contact-panel" hidden>
    <div class="revealed-address-row">
      <span class="revealed-label">Protected lab address:</span>
      <output id="revealed-email-output" class="revealed-email-output" for="lab-contact-composer"></output>
      <button type="button" id="btn-copy-address" class="contact-small-button">Copy Address</button>
      <button type="button" id="btn-copy-draft" class="contact-small-button">Copy Full Draft</button>
    </div>
    <details class="draft-preview-details">
      <summary>Preview formatted email draft</summary>
      <div class="draft-preview-wrap" role="region" aria-label="Formatted email draft preview" tabindex="0"><code id="draft-preview-text" class="draft-preview-pre">Complete the required fields above to preview your formatted email draft.</code></div>
    </details>
  </div>
</form>

<noscript>
  <div class="lab-bulletin" role="note">
    <p><strong>JavaScript is currently disabled.</strong> To shield our inbox from automated harvesters, the interactive inquiry builder and email reveal require JavaScript. Please enable JavaScript on this page to reveal the lab contact address and prepare your inquiry (students must include their GitHub repositories).</p>
  </div>
</noscript>
