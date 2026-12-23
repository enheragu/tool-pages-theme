# Changelog

All notable changes to this project are documented in this file. The format follows the spirit of
[Keep a Changelog](https://keepachangelog.com/en/1.1.0/): an `[Unreleased]` section plus
versioned, dated entries in reverse-chronological order (SemVer), with changes listed as
flat bullets prefixed by type (`Feature:`, `Bugfix:`, `UI:`, `Refactor:`, `Docs:`, `Cleanup:`) rather
than grouped into Added/Changed/Fixed sections. Each release links to its git tag. The versions before
this file existed were reconstructed from the git history.

Versioning note: minor releases mark visible feature jumps; patch releases cover bugfixes and
maintenance updates, including text and style polish that does not change behavior.

## [Unreleased]
- Feature: one list of tools per site, in its configuration. The landing page, the menu, the sitemap, and the name of the site over each title come from it, so a new tool is added in one place.
- Feature: one window for charts and any other content, and one picture viewer. They close with Escape, keep the focus inside, and give it back when they close. The viewer uses the whole window, instead of 900 px at most.
- Feature: shared pieces for what each tool wrote by itself: number fields with their limits, sliders, switches, run button with progress and export, sortable tables, key figures, and notices.
- Feature: every chart can open in a window with zoom, with its legend out of the canvas. Charts use the font of the page, and a decimal point in every browser.
- Feature: the Python runtime works with several workers and reports its progress. If it cannot load, for example without connection, it says so and can try again without reloading the page.
- Feature: a page without a program of its own has its Spanish texts next to the English ones, as the landing and About pages do.
- Bugfix: histograms piled up the values beyond their axis in the last bar, which looked like a second peak. They now leave them out and say how many they are, and the marks of the axis are round numbers.
- Bugfix: the button to cite a publication gave a generic entry, without volume or pages. It now gives the complete BibTeX entry of the CV.
- Bugfix: some pages declared the address of another one, or a preview image that did not exist. The theme now works out the address, the languages, the icon, and the preview of each page from the place where it is.
- Bugfix: after a deployment, a new page could run for some minutes with the files that the browser kept from the previous version.
- Bugfix: a page stayed blank if an external script did not load. Now only the pages that open in Spanish wait for their translation, two seconds at most.
- Bugfix: on phones, the tabs made the page wider than the screen, the title went under the language selector, and the landing page squeezed its cards into two columns.
- Bugfix: some pages opened in the dark theme with the theme switch and the language selector as in the light one, until the first click.
- Feature: the footer has a link to change the choice about cookies, which could not be changed once made. Rejecting them also deletes the ones already stored.
- UI: in the dark theme, each color of the palette has its own lightness, so the series of a chart are easier to tell apart, above all with color blindness, and the red is red again instead of salmon.
- UI: the color picker offers the colors of the current palette, and the bar of the phone browser takes its blue.
- UI: in the dark theme, the text of the buttons and of the selected options is dark, because white was hard to read on them.
- UI: in the light theme, secondary text, statuses, and notices are darker, because they were hard to read on white.
- UI: wide tables can be read on phones. The names stay in view while the rest scrolls, or each row becomes a list.
- UI: tabs, sortable columns, sliders, and file boxes work with the keyboard and have a name for screen readers.
- UI: the box of references has the same wording in every tool, and the link to report a problem fills in the address of the page.
- Change: pages set fewer options. The ones that the theme now works out by itself, or that had no effect, are gone.
- Refactor: the styles and scripts that only the CV used are now in the CV.
- UI: the cookie banner says in plain words what the cookies are for (traffic and usage, through Google Analytics).
- UI: the author credit of the footer reads "Developed by:" ("Desarrollado por:").
- Feature: funding block for the research projects that fund a tool, declared in `funding:` of its `_config.yml`: full on the About page (text, project timeline and funder logos with their color keys) and one line under the related work of every other page, in both languages, as the funders ask for in the web pages that disseminate their results.
- Bugfix: shared parts of the page (page language, theme and language switches, cookie banner, color picker, publication badges) stayed in English in the Spanish version of the tools. They now follow the page language.
- Feature: footer credits are declared in each page and shown in the page language, instead of fixed English text.
- Bugfix: tools that customize the drop hint of an image card could not translate it, nor mark the card once an image was loaded.
- Feature: About pages can also translate the header subtitle and the page title.
- Feature: histograms can fit a lognormal instead of the normal, for right-skewed metrics bounded at zero such as an error.
- Bugfix: chart cards appended a suffix to the element ids that a page set for them, so the page scripts could not find those elements.
- Bugfix: the Spanish redirect pages are written with accents («Español» instead of «Espanol»), and two Spanish texts of the related work are corrected.

## [0.12.3](https://github.com/enheragu/tool-pages-theme/releases/tag/v0.12.3) - 2026-11-19
- UI: the side menu casts its shadow only while open, so a faint shadow no longer shows on the right edge of every page.

## [0.12.2](https://github.com/enheragu/tool-pages-theme/releases/tag/v0.12.2) - 2026-10-26
- Bugfix: the landing and About pages were blank in production, because the tools loaded their scripts from a path that does not exist on the published sites. The theme now loads them on the pages that ask for them. The backup address of the cookie banner had the same problem and is fixed.

## [0.12.1](https://github.com/enheragu/tool-pages-theme/releases/tag/v0.12.1) - 2026-07-27
- UI: the accent colors are the same in the light and dark themes again, for a consistent identity. The darker light-theme accents of 0.12.0 are turned off, at the cost of lower contrast on white.

## [0.12.0](https://github.com/enheragu/tool-pages-theme/releases/tag/v0.12.0) - 2026-07-24
- Feature: shared landing page, with the tool cards by section and the related work, and shared About page, taken from the tools to remove duplicated code.
- UI: the expanded chart view takes its size, backdrop and title style from the theme.
- UI: in the light theme, the blue and purple accents are darker so they keep enough contrast on white.
- Bugfix: GitHub repository cards show the last known data when GitHub does not answer (for example, over its rate limit), instead of an error card.
- Bugfix: by default, each tool reads its related work from its own files instead of a fixed path of the statistics tools, and the shared data files load from the address set for the site, so local previews find them too.

## [0.11.0](https://github.com/enheragu/tool-pages-theme/releases/tag/v0.11.0) - 2026-07-23
- Feature: cookie banner for analytics, in English and Spanish. Google Analytics runs without cookies until the visitor accepts them, and the choice is remembered.

## [0.10.0](https://github.com/enheragu/tool-pages-theme/releases/tag/v0.10.0) - 2026-06-25
- Feature: histograms can limit the view to a set number of standard deviations around the fit, clipping outliers so the bulk of the distributions stays readable.
- Refactor: pages can enable the shared Python runtime like the other optional components.

## [0.9.0](https://github.com/enheragu/tool-pages-theme/releases/tag/v0.9.0) - 2026-06-24
- Feature: on/off switch control for binary options.
- Feature: the color picker can also set the opacity.
- Refactor: the theme handles the report-a-problem link of the footer, which opens the issue in the repository set for each site, replacing the copy each tool kept.
- UI: new colors for raised panels and warnings.

## [0.8.0](https://github.com/enheragu/tool-pages-theme/releases/tag/v0.8.0) - 2026-06-08
- Feature: shared color picker (color map, hue, RGB and HEX fields, palette), file drop zone and progress bar, taken from the tools so that all of them use the same ones.
- Feature: image cards accept HEIC photos, which are converted in the browser.
- Refactor: shared runtime for the tools that run Python in the browser with Pyodide, to replace the copy each tool kept.

## [0.7.0](https://github.com/enheragu/tool-pages-theme/releases/tag/v0.7.0) - 2026-05-29
- Feature: optional short line above the page title in the header.
- UI: larger and more consistent text sizes and title weights across the widgets, larger page titles, and links in the accent color inside content areas.
- UI: the back button of the header is larger and no longer pushes the title aside.
- UI: the citing part of the related work section has its own subheading.

## [0.6.0](https://github.com/enheragu/tool-pages-theme/releases/tag/v0.6.0) - 2026-05-02
- Feature: the citing and related work section can list the references of a tool, with a type badge, authors, year, venue and DOI or link.
- UI: the introduction shows the formatting of its translated text (links, emphasis) by default.
- UI: numeric results tables align their headers to the right, like the values.

## [0.5.0](https://github.com/enheragu/tool-pages-theme/releases/tag/v0.5.0) - 2026-04-27
- UI: charts can be read-only in their card, so the page scrolls normally over them, and keep pan, zoom and reset in the expanded view.
- Bugfix: the redirect that adds the final slash to a page address used a fixed path. It now keeps the address the visitor opened, which avoids the redirect problems reported by Google Search Console.

## [0.4.1](https://github.com/enheragu/tool-pages-theme/releases/tag/v0.4.1) - 2026-04-20
- UI: the introduction can hold lists and subheadings, styled like the rest of the page.

## [0.4.0](https://github.com/enheragu/tool-pages-theme/releases/tag/v0.4.0) - 2026-04-18
- Feature: status line for long computations such as simulations, with a spinner and a busy cursor while they run.

## [0.3.0](https://github.com/enheragu/tool-pages-theme/releases/tag/v0.3.0) - 2026-04-06
- Feature: range slider with two handles to select an interval.
- Feature: charts can zoom and pan on the vertical axis only, and reset returns to the automatic vertical range when no fixed range is set.
- UI: styles for chart legends placed outside the plot, with hidden series dimmed and struck through, and badges for the link and DOI of publications.
- Bugfix: hovering a chart legend no longer makes semi-transparent series opaque, and the theme toggle is aligned with the language switch.
- Refactor: all tools load the same base styles and enable the optional ones (image lightbox, analysis panels, side menu, checkbox lists) per page, and the alternate-language metadata follows the language setup of the page instead of a fixed tool.

## [0.2.0](https://github.com/enheragu/tool-pages-theme/releases/tag/v0.2.0) - 2026-03-22
- Feature: new shared widgets: content boxes with title styles, image cards (load by click, drag and drop or URL, with expand and clear buttons) and tabbed boxes.
- Feature: the citing and related work section appears in its own box in the footer and can list GitHub repositories with their description, which is cached for a day to limit calls to GitHub.
- UI: hovering a legend entry highlights its series in charts and histograms and fades the others, charts with many series get more distinct colors, and clicking a chart to expand it only reacts inside the plot area, which shows a zoom cursor.
- UI: pages stay hidden until their translations are applied, so Spanish pages no longer flash English text.
- Bugfix: the publication list was read from a branch that does not exist in the website repository.
- Refactor: each page enables the optional shared components it needs, instead of the theme keeping a fixed list per tool, so new tools can use the theme without changing it.

## [0.1.0](https://github.com/enheragu/tool-pages-theme/releases/tag/v0.1.0) - 2026-03-20
- First version, with the shared parts taken from the personal website: page layout (header, introduction, footer with credits, citations and problem reports), light and dark themes, English/Spanish switch, menu between tools, interactive charts, publication lists and optional analytics.
