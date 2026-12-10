# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Users

- **Readers of a host site** (primary for the visible widget): they leave comments, replies, votes and emoji reactions on a blog or small site they are visiting. Most comment as guests with a name and email; some sign in with an emailed 6-digit code to have their comments verified.
- **Site owners** (indie bloggers and developers running personal or small static/SSG sites): they embed the widget once, then moderate from inside it. Moderation is a quick, occasional check: open the dashboard, delete spam or a rude comment, glance at page views, close it.

## Product Purpose

The widget is Zoomment itself: a comment section added to any website with one `<div id="zoomment">` and one `<script src="https://cdn.zoomment.com/zoomment.min.js">`. It shows comments, replies, votes, emoji reactions and page view counts, and lets owners manage their site without leaving it. Success means readers can comment with no friction and owners can tidy up their site's conversation in seconds.

## Positioning

- Free, donation-funded and open source (`github.com/zoomment`); self-hosting is supported.
- Readers don't need a GitHub or any third-party account to comment (unlike Giscus or Utterances); signing in is optional and uses an emailed code, not passwords or links.
- Owner moderation lives where the comments are, on the owner's own site.

## Operating Context

- Runs inside third-party host pages, not in an iframe: host fonts, widths and surrounding styles are unknown and vary per site. The widget must not leak styles into the host or depend on the host's CSS.
- Configured with `data-*` attributes: `data-theme` (light, dark, black), `data-language` (en, es, ru, hy, hyw, zh, ar), `data-emotions`, `data-gravatar`, `data-visitors`.
- Sign-in: email, then a 6-digit code; tokens are scoped to the host domain.
- Owner dashboard: opens from a "Dashboard" button in the profile bar for the site's owner and manages only the current site: Comments (list, delete), Pages (views per page), Settings (RSS link, disconnect site, delete account; dangerous actions confirmed with an emailed code), and a "Connect this site" flow using a `<meta name="zoomment">` tag.
- Super-admin tools stay on the zoomment.com website dashboard.

## Capabilities and Constraints

- React 19, Redux Toolkit, styled-components (no global CSS), i18next, Parcel build.
- Bundle budget: the main script stays under 500 kB; the owner dashboard is a lazy-loaded chunk (`admin.<hash>.js`) fetched only when an owner opens it.
- Must work in all three themes and in right-to-left Arabic.
- Comment text is stored HTML-escaped and always rendered as text.

## Brand Commitments

- Name: **Zoomment**.
- The widget stays neutral on host sites: it should look at home on any blog. Zoomment branding appears only in small touches such as the "Powered by" footer, including in the sign-in and owner dashboard parts.

## Evidence on Hand

- The live widget and its themes and languages.
- **Absent:** usage numbers, testimonials and benchmarks; none may be invented.

## Product Principles

1. **The host site comes first:** the widget is a guest on someone else's page; it fits in rather than imposing an identity.
2. **Readers' friction counts:** guests can always comment without signing in; signing in is an offer, never a gate.
3. **Moderation in seconds:** owner tasks are short, occasional check-ins; the common action (finding and deleting a bad comment) must be fastest.
4. **Light by default:** every byte loads on every reader's visit; owner-only weight stays out of the main bundle.
5. **Honest and free:** never imply paid tiers, scale or proof that doesn't exist.

## Accessibility & Inclusion

- Seven languages including right-to-left Arabic; all UI strings are translated.
- Keyboard and screen-reader use matter for both readers and owners (focus handling in dialogs, labelled controls).
