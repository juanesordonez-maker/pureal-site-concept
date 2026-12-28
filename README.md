# Pureal site concept

A website concept for [Pureal](https://purealfilter.com), the tankless countertop water purifier, made by WITHIN in December 2026. It is a concept for review, not the live store: nothing on it can be bought.

**What's in it**

- A live 3D model of the Pureal PPA-300, built from Pureal's product photos. Visitors can turn it, change its color, see the water path through the three filters, pull the filters out and pour a glass.
- Home, product, replacement filter, how it works, compare, about, FAQ, policies and contact pages.
- A recommendations page that lists every recommendation WITHIN has made to Pureal (October site audit, December 14 checkout read, December 15 Merchant Center audit) and where this concept puts each one into practice.
- "Strategy notes" (switch in the top bar) explain the reasoning behind each section.

**How it's built**

Plain HTML, CSS and JavaScript modules. Pages are routed on the URL hash (for example `#purifier`). The 3D model is drawn with [three.js](https://threejs.org) r160 (MIT license, see `js/THREE_LICENSE.txt`); `js/stage.js`, `js/purifier.js` and `js/colors.js` are bundled into `js/stage.min.js` with esbuild. The model adapts its quality to the device and falls back to photos on low-power devices. Product photos belong to Pureal.

To run it locally, serve the folder with any static server, for example `python3 -m http.server`, and open `http://localhost:8000`.
