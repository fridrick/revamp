# How to publish a blog post

1. Write only the article. No header, footer or menu. Save it in this folder, e.g. `posts/ai-risk-for-boards.html`.
   The file name becomes the web address: `en/ai-risk-for-boards.html`.
2. Put the picture (optional) in `assets/blog/`.
3. Publish: double-click `tools/publish-blog.bat` (or run `powershell -ExecutionPolicy Bypass -File tools/build-news.ps1`), then upload/push the site as usual.

The newest article (by date and time) automatically becomes "Latest article" on News & Insights, the older ones move down,
and the header, footer and "Recent posts" are added for you.

## File format

```html
<!--
title: AI risk for boards
date: 2026-12-20 09:30
category: AI risk
summary: One sentence shown on the cards and in search results.
image: ai-risk.jpg
featured: 1
-->
<p>Your first paragraph...</p>
<h2>A heading</h2>
<p>More text...</p>
```

Only the content below the comment is required. Everything in the comment is optional:

| Field | If left out |
|---|---|
| title | first `<h1>` in the text, else the file name |
| date | when the file was added (Git commit time, else file time). Format `YYYY-MM-DD HH:MM`, India time. A future time stays hidden until then |
| category | "Insights" |
| summary | first paragraph, shortened |
| image | first `<img>` in the text is used as the hero and card picture and removed from the body. File name only means `assets/blog/<name>` |
| featured | not featured. Use 1, 2, 3 for this month's most-read articles; remove the numbers next month |

A caption: write the picture as `<figure><img src="x.jpg" alt=""><figcaption>Caption</figcaption></figure>` and the caption is shown under the hero picture.
Do not edit `en/*.html` or `assets/news-data.js`: they are regenerated every time.

## You can also upload a complete page

A full standalone HTML file (with its own `<html>`, `<style>`, hero, scripts, like a blog written elsewhere) works too. On publish:
- the site header, footer and "Recent posts" are added around it;
- its `<style>` is scoped so it cannot change the site header or footer, and its font-family settings are dropped so the site font is used;
- inline `<script>` is moved to `assets/blog/<name>.post.js` (the site's security policy blocks inline scripts);
- title comes from `<title>` (a trailing "| Fridrick Cyber Tech" is removed), summary from the meta description, category from the first badge/eyebrow label, card image from the first `<img>` (else the hero background image);
- remote images (for example Unsplash) are allowed on that page; for your own pictures, put the file in `assets/blog/` and write just the file name in `src`.
- Stylesheet links to other sites (Google Fonts, Font Awesome) are ignored.
