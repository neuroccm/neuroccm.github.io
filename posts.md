---
layout: page
permalink: /posts/
title: Posts
comments: FALSE
---

<search id="posts-filter-bar" class="filter-toolbar" aria-label="Filter posts">
  <div class="filter-row">
    <div class="filter-search-wrap">
      <label for="posts-search-input" class="visually-hidden">Search posts by title, topic, or year</label>
      <input type="search" id="posts-search-input" class="filter-search-input" placeholder="Search posts by title, topic, or year..." autocomplete="off" spellcheck="false">
    </div>
  </div>
  <div class="filter-pills" role="group" aria-label="Filter posts by category">
    <button type="button" class="filter-pill is-active" data-filter-cat="all" aria-pressed="true">All</button>
    <button type="button" class="filter-pill" data-filter-cat="news" aria-pressed="false">News</button>
    <button type="button" class="filter-pill" data-filter-cat="ai" aria-pressed="false">AI / ML</button>
    <button type="button" class="filter-pill" data-filter-cat="stroke" aria-pressed="false">Stroke</button>
    <button type="button" class="filter-pill" data-filter-cat="icu" aria-pressed="false">ICU</button>
    <button type="button" class="filter-pill" data-filter-cat="computing" aria-pressed="false">Computing</button>
    <button type="button" class="filter-pill" data-filter-cat="palliative" aria-pressed="false">Palliative Care</button>
  </div>
  <div class="filter-meta-row">
    <span id="posts-filter-count" class="filter-count" aria-live="polite"></span>
    <button type="button" id="posts-clear-btn" class="filter-clear-btn" hidden>Clear filters</button>
  </div>
</search>

<ul id="filterable-post-list" class="post-list">
  {% for post in site.posts %}
    {% assign words = post.content | number_of_words %}
    {% assign read_mins = words | divided_by: 180 | plus: 1 %}
    <li data-categories="{{ post.categories | join: ' ' | downcase }}">
      <span class="post-meta">{{ post.date | date: "%b %-d, %Y" }} &middot; {{ read_mins }} min read{% if post.categories.size > 0 %} &middot; {{ post.categories | join: ", " | replace: ",,", "," }}{% endif %}</span>
      <h2>
        <a class="post-link" href="{{ post.url | prepend: site.baseurl }}">{{ post.title }}</a>
      </h2>
    </li>
  {% endfor %}
</ul>

These posts are a work in progress. I will try to post more regularly, and post more often! Links, topics, and posts discussed on this site are for educational purposes only. There is no duty of care and none of the content is meant to be used for or instead of expert clinical advice. This also reflects the personal opinion and perspective of a stroke/critical care physician/neuroscientist and not of my place of employment or academic affiliation or department/division.

<p class="rss-subscribe">Subscribe <a href="{{ '/feed.xml' | prepend: site.baseurl }}">via RSS</a></p>
