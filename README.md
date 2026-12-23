# tool-pages-theme

Shared Jekyll theme of the web tools and the personal page at https://enheragu.github.io/. It has their layouts,
widgets, styles, and scripts, so that a fix or an improvement reaches all of them.

## Layouts

- `tool_document.html`: page of a tool, landing page of a site, or its About page. A page writes only its content, and
  the layout adds the rest. The comment at the top lists the options of the front matter.
- `tool_redirect.html`: address of a tool in one language, for the search engines.
- `tool_sitemap.xml`: sitemap of a site, from its list of tools.

## Includes

`tool_document.html` puts together all of these except the widgets, which each page includes in its content:

- `tool_head_meta.html`, `tool_webapp_jsonld.html`: title, description, preview image, and structured data, for the
  search engines and the social networks.
- `tool_head_bootstrap.html`: light or dark theme and language before the page is drawn, so that it does not flash.
- `tool_shared_css.html`, `tool_shared_scripts.html`: styles and scripts of every page.
- `tool_pieces.html`: styles and scripts of the optional pieces. A page asks for each one with its option
  `with_…: true`.
- `tool_header.html`, `tool_intro.html`: title with the theme and language switches, and introduction.
- `tool_footer.html`, `tool_footer_credit.html`: references, funding, credits, and the link to report a problem.
- `tool_analytics.html`: Google Analytics with a consent banner, if the site sets `google_analytics`.
- `tool_address.html`, `theme_address.html`, `load_file.html`: addresses of the page, of the theme, and of each file.
  Those of the theme have a second address, in case the first one fails.
- `widgets/`: boxes, tabs, windows, fields, charts, pictures, and the cards of a landing page. The comment at the top of
  each file explains its parameters.

## Use

In the `_config.yml` of the site:

```yaml
plugins:
  - jekyll-remote-theme
remote_theme: enheragu/tool-pages-theme
```

In a page:

```liquid
---
layout: tool_document
meta_description: What the tool does, in one sentence.
header_title: My tool
header_subtitle: A short subtitle
custom_css:
  - css/style.css
custom_js:
  - js/app.js
---
<div class="content-shell">
  {% include widgets/widget_content_box.html title='Setup' body='<p>The content of the box.</p>' %}
</div>
```

The script of the page calls `SharedToolPageShell.initToolPage()`, which starts the theme and language switches.
