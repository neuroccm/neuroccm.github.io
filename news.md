---
layout: page
permalink: /news/
title: News
comments: FALSE
---

<div class="lab-bulletin lab-bulletin-deadline" role="note" aria-label="T-CAIREM 2027 funded intake and application cutoff">
  <div class="lab-bulletin-badge">Bulletin &middot; 2027 Funded Intake</div>
  <p><strong>T-CAIREM Summer Research Program (2027 cutoff: January 7, 2027):</strong> For 2027, these are the <strong>only funded student applications being considered</strong>, and <strong>only for the three-month summer duration</strong>. Applications will no longer be considered after <strong>January 7, 2027</strong>, given the high number of applicants and project requirements. Students contacting the lab must include links to their GitHub repositories. <a href="/contact/">Contact &amp; requirements &rarr;</a></p>
</div>

<search id="posts-filter-bar" class="filter-toolbar" aria-label="Filter lab news">
  <div class="filter-row">
    <div class="filter-search-wrap">
      <label for="posts-search-input" class="visually-hidden">Search news announcements</label>
      <input type="search" id="posts-search-input" class="filter-search-input" placeholder="Filter news by keyword or year..." autocomplete="off" spellcheck="false">
    </div>
  </div>
  <div class="filter-meta-row">
    <span id="posts-filter-count" class="filter-count" aria-live="polite"></span>
    <button type="button" id="posts-clear-btn" class="filter-clear-btn" hidden>Clear filter</button>
  </div>
</search>

<ul id="filterable-post-list" class="post-list">
  {% assign news_posts = site.posts | where_exp: "post", "post.categories contains 'News'" %}
  {% for post in news_posts %}
    {% assign words = post.content | number_of_words %}
    {% assign read_mins = words | divided_by: 180 | plus: 1 %}
    <li data-categories="{{ post.categories | join: ',' | downcase }}">
      <span class="post-meta">{{ post.date | date: "%b %-d, %Y" }} &middot; {{ read_mins }} min read</span>
      <h2>
        <a class="post-link" href="{{ post.url | prepend: site.baseurl }}">{{ post.title }}</a>
      </h2>
    </li>
  {% endfor %}
</ul>

News and announcements from the Stroke Innovation Lab. For more, visit [strokeinnovationlab.ca](https://www.strokeinnovationlab.ca/).
