# tool-pages-theme

Shared Jekyll remote theme for reusable tool page fragments.

This repository centralizes common includes/layouts used by some derived web tools I use to avoid code duplication and easy maintenance and testing.


## Includes

- `tool_head_meta.html`: title, description, Open Graph and alternate-language metadata.
- `tool_head_bootstrap.html`: trailing-slash redirect and early theme/language setup, so pages do not flash.
- `tool_shared_css.html`, `tool_shared_scripts.html`: shared styles and scripts, the optional ones enabled per page by flags, with a backup address if the site copy fails.
- `tool_header.html`: header with the optional supertitle, title, subtitle, theme toggle and language switch.
- `tool_intro.html`: introduction box of a tool.
- `tool_footer.html`: footer with credits, citing and related work, the funding line (when the site sets `funding:`), and the report-a-problem link.
- `tool_footer_credit.html`, `tool_footer_credits.html`: bilingual credit lines declared in the page front matter (`footer_credits`).
- `tool_analytics.html`: optional Google Analytics, with the cookie banner.
- `tool_webapp_jsonld.html`: structured data (`WebApplication`) for search engines.
- `widgets/`: reusable widgets (content box, panel, tabbed box, section heading, plot card, image card, drop zone, progress bar, color picker, funding block).

## Layouts

- `tool_document.html`
- `tool_redirect.html`

## Consumption

In a consumer repository `_config.yml`:

```yaml
plugins:
  - jekyll-remote-theme
remote_theme: enheragu/tool-pages-theme
```

Then in pages (with front matter enabled):

```liquid
{% include tool_head_meta.html ... %}
```
