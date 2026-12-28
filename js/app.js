// Pureal site concept: routing, buying UI, content and the shared 3D stage.
import { COLORS } from './colors.js';

{
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const esc = v => String(v).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const money = n => '$' + n.toFixed(2);
const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;

/* ---------------- content ---------------- */
const PRICE = { unit: 399.99, unitSub: 349.99, set: 79.99, setSub: 59.99 };
const st = { color: 'white', plan: { purifier: 'sub', filters: 'sub' }, page: 'home' };

const TRUST = {
  purifier: [
    ['return', '<b>30-day returns</b>, even if it\'s installed and used. Free return label, no restocking fee.'],
    ['shield', '<b>2-year warranty</b> on materials and workmanship.'],
    ['box', '<b>Ships within 1 business day.</b> Free standard delivery, within 5 business days.'],
    ['bolt', '<b>Express</b> delivery within 3 business days, $25.'],
    ['card', 'Pay in installments with <b>Shop Pay</b> at checkout.'],
  ],
  filters: [
    ['box', '<b>Ships within 1 business day.</b> Standard delivery within 5 business days: $15 under $100, free from $100.'],
    ['bolt', '<b>Express</b> delivery within 3 business days, $25.'],
    ['return', 'Unused filters can be returned within 30 days. Opened or used filters can\'t.'],
  ],
};
const ICON = {
  return: '<path d="M4 9h11a5 5 0 0 1 0 10H9"/><path d="M8 5 4 9l4 4"/>',
  shield: '<path d="M12 3 5 6v5c0 4.5 3 8 7 10 4-2 7-5.5 7-10V6l-7-3Z"/><path d="m9 12 2 2 4-4"/>',
  box: '<path d="M3 8 12 3l9 5v8l-9 5-9-5V8Z"/><path d="m3 8 9 5 9-5M12 13v8"/>',
  bolt: '<path d="M13 3 5 13h6l-1 8 8-10h-6l1-8Z"/>',
  card: '<rect x="3" y="6" width="18" height="12" rx="2"/><path d="M3 10h18M7 15h4"/>',
  cycle: '<path d="M20 12a8 8 0 0 1-14 5.3M4 12a8 8 0 0 1 14-5.3"/><path d="M18 3v4h-4M6 21v-4h4"/>',
};
const icon = k => `<svg viewBox="0 0 24 24" aria-hidden="true">${ICON[k]}</svg>`;

const SPEC = {
  purifier: [
    ['Size (L × W × H)', '15.94 × 4.33 × 13.39 in'], ['Weight', '6.6 lb'], ['Filters', 'Carbon block, ultrafiltration membrane, silver carbon block'],
    ['Filter change', 'Every 6 months, all three together'], ['Tank', 'None'], ['Power', 'None, 0 W'], ['Water temperature', 'Same as your cold supply'],
    ['Colors', 'Pure White, Cream Ivory, Light Pink, Icy Mint'], ['Model', 'PPA-300'], ['Made in', 'Korea, by Picogram'],
  ],
  filters: [
    ['In the set', 'Three cartridges, numbered 01, 02 and 03'], ['Fits', 'Pureal Water Purifier (PPA-300)'], ['Change', 'Every 6 months, all three together'],
    ['Filter types', 'Carbon block, ultrafiltration membrane, silver carbon block'], ['Cartridge size', '<span class="slot-i">Pureal to add</span>'], ['Set weight', '<span class="slot-i">Pureal to add</span>'],
  ],
};

const CARTS = [
  { n: '01', job: 'Capture', name: 'Composite Carbon Filter', type: 'Carbon block', label: 'Composite Carbon Block PLUS', c: '#3fae8c', d: 'First in line. Water from your cold supply enters here.' },
  { n: '02', job: 'Purify', name: 'Nano Membrane Filter', type: 'Ultrafiltration membrane', label: 'Electro Positive Membrane PLUS', c: '#24408f', d: 'Second in line, between the two carbon blocks.' },
  { n: '03', job: 'Polish', name: 'Silver Carbon Filter', type: 'Silver carbon block', label: 'Silver Carbon Block PLUS', c: '#f0b21b', d: 'The last filter before the nozzle and your glass.' },
];

const FAQ = [
  ['Does Pureal have a tank?', 'No. Pureal connects to your cold water line and filters water as it pours, so there\'s no tank to fill, wait on or clean.'],
  ['Does it need to be plugged in?', 'No. It runs on your home\'s water pressure and uses 0 watts, so there\'s no outlet, pump or standby power. It keeps filtering during a power outage.'],
  ['Does it heat or chill water?', 'No. Water comes out at the temperature of your cold supply. Connect it to the cold line only, because hot water can damage it. For chilled water, fill a pitcher and keep it in the fridge.'],
  ['How is it installed?', 'It connects to your existing cold water line with the installation kit and universal fitting adapter in the box. If you use the existing openings, there\'s no drilling, and the design works for renters. <a href="https://purealfilter.com/pages/installation-video" rel="noopener">Watch the installation video</a>.'],
  ['Do I need a plumber?', 'Pureal is made to be set up at home with the kit in the box, and the installation video shows each step. If you\'d rather not work under the sink, a plumber or handyman can follow the same video.'],
  ['Can I still use my faucet?', 'Yes. The adapter fits on the cold water valve and your faucet line goes back on top, so your faucet stays connected.'],
  ['How often do the filters need changing, and what do they cost?', 'Every 6 months, all three at once, based on a family of four using about 10 liters (2.6 gallons) a day. Heavier use means changing them sooner. A filter set is $79.99, or $59.99 on the filter plan, which comes to $119.98 a year. Filters are the only ongoing cost.'],
  ['Can I change the filters myself?', 'Yes. Open the side door, twist each used cartridge out and twist the new one in. No technician or service visit is needed.'],
  ['Is it reverse osmosis? Does it remove minerals?', 'No. Pureal keeps the natural minerals in your water. That\'s the practical difference from reverse osmosis, which removes minerals along with contaminants. Nothing is added to the water.'],
  ['What does it reduce?', 'In Picogram\'s in-house testing (report PICO-2026-003), it reduced lead by 96.7%, PFOA by 98.67% and chlorine by 98%. This isn\'t an NSF or third-party certification, and results vary with water and use. <a href="#purifier" data-scroll="performance">See the test details</a>.'],
  ['Is Pureal NSF certified?', 'No. Pureal\'s figures come from in-house testing by Picogram\'s R&amp;D Center, using a method referencing NSF/ANSI 53. Picogram\'s ISO 9001 and ISO 14001 certifications cover its management systems, not individual products.'],
  ['Can I return it after installing it?', 'Yes. You have 30 days from delivery, even if it\'s been opened, installed and used. Email contact@purealfilter.com to start a return. Once it\'s approved, we send a prepaid label, and there\'s no restocking fee.'],
  ['What does the warranty cover?', 'Two years from purchase, covering defects in materials and workmanship under normal home use. Filter replacement is normal maintenance and isn\'t covered.'],
  ['How fast does it ship?', 'Orders ship within 1 business day. Standard delivery arrives within 5 business days of ordering and is free on orders of $100 or more ($15 under $100). Express arrives within 3 business days for $25. We ship within the U.S.'],
  ['How does the filter plan work?', 'You\'re invoiced every 6 months from your purchase date, and a new filter set ships once the invoice is paid. You can cancel anytime.'],
  ['What colors does it come in?', 'Pure White, Cream Ivory, Light Pink and Icy Mint. All four are in stock.'],
  ['Why is my first glass cloudy?', 'You may see tiny air bubbles at first. That\'s normal, and they clear as you use it.'],
  ['Why are there white marks in my kettle?', 'Pureal keeps the natural minerals in your water. When you boil it, some can stay behind in the kettle, as they do with tap water.'],
  ['Where is it made?', 'In Korea, by Picogram. PICOGRAM USA INC. sells and supports Pureal in the U.S.'],
];
const FAQ_PDP = [0, 1, 3, 5, 6, 8, 11];

const CMP = {
  cols: ['Pureal', 'Other brands'],
  rows: [
    ['Getting a glass', 'Pull the lever. Water is filtered on its way to the glass.', 'Fill a tank at the sink first, then pour.'],
    ['Tank to refill', 'None', 'Yes'],
    ['Power', 'None. It uses 0 watts, so no outlet', 'Plugs into an outlet'],
    ['Width', '4.33 in', 'About 8 to 12 in'],
    ['Warranty', '2 years', '1 year'],
    ['Returns', '30 days, even if it\'s installed and used', '30 to 90 days, terms vary'],
  ],
};

const POL = [
  { id: 'shipping', t: 'Shipping', h: `
    <h3>Processing</h3><p>Orders are packed and shipped within 1 business day of payment. Weekends and holidays don't count, so an order placed on a Friday starts processing the following Monday.</p>
    <h3>Delivery</h3><ul><li><b>Standard:</b> delivered within 5 business days of ordering, processing included.</li><li><b>Express:</b> delivered within 3 business days of ordering, processing included.</li></ul>
    <h3>Rates</h3><ul><li><b>Standard:</b> free on orders of $100 or more, and a $15 flat rate under $100.</li><li><b>Express:</b> $25 flat rate.</li></ul><p>Rates apply in all U.S. states and show at checkout before you pay.</p>
    <h3>Where we ship</h3><p>We ship within the United States. Not sure we reach your area? Email contact@purealfilter.com.</p>
    <h3>Tracking</h3><p>We email you a tracking number as soon as your order ships. If the tracking email hasn't arrived within a day or two of your shipping confirmation, check your spam folder.</p>
    <h3>If something goes wrong</h3><p>If a package goes missing or is badly delayed, email contact@purealfilter.com and we'll track it down and make it right.</p>` },
  { id: 'returns', t: 'Returns', h: `
    <p class="lead">You have 30 days from delivery to decide whether Pureal is right for you. We accept returns even if the purifier has been opened, installed, connected to your water supply and used. There's no restocking fee, and we provide a prepaid return label for eligible returns.</p>
    <h3>How to start a return</h3><ol><li>Email contact@purealfilter.com within 30 days of delivery with your order number and the item you'd like to return.</li><li>Once your return is approved, we email you a prepaid label and instructions.</li><li>Pack the purifier with its included components and send it with our label.</li></ol><p>Please wait for approval before shipping anything. We can't accept or refund packages sent without an approved return.</p>
    <h3>Packaging and parts</h3><p>Return the purifier with its components whenever possible. If something was discarded during installation, tell us when you request the return. If you no longer have the box, we'll send packing instructions.</p>
    <h3>Filters</h3><p>Filters are consumables. Opened or used replacement filters can't be refunded. If your order came with an unused filter, include it with your return.</p>
    <h3>Damaged, defective or wrong items</h3><p>Contact us as soon as possible, with photos or video if you can. We'll arrange a replacement, exchange or refund and cover return shipping when the issue is ours.</p>
    <h3>Outside the mainland U.S.</h3><p>For orders shipped to Alaska, Hawaii or U.S. territories, additional return shipping costs may apply. We'll send instructions and tell you about any extra costs.</p>
    <h3>Refunds</h3><p>Approved refunds go to your original payment method within 10 business days of the return reaching us. If you haven't received it 15 business days after we approve the refund, email us.</p>` },
  { id: 'warranty', t: 'Warranty', h: `
    <p class="lead">Your Pureal purifier has a 2-year warranty from the date of purchase, for the original purchaser. It covers defects in materials and workmanship under normal residential use.</p>
    <h3>What's covered</h3><ul><li>Manufacturing defects and defective components</li><li>Water leaks caused by a defective component</li><li>Electrical or functional failures caused by a product defect</li><li>Other failures resulting from defects in materials</li></ul>
    <h3>What's not covered</h3><ul><li>Misuse, abuse, accidents or neglect</li><li>Improper installation, modification or unauthorized repairs</li><li>Freezing, excessive water pressure or other conditions outside intended use</li><li>Cosmetic damage that doesn't affect performance</li><li>Use other than normal residential use</li><li>Filter replacement, which is normal maintenance</li></ul>
    <h3>Making a claim</h3><p>Email contact@purealfilter.com with your order number and a description of the issue. We may ask for photos or video. If the issue is covered, we'll provide a replacement part, repair or replacement product. Replacing a part doesn't restart the warranty period.</p>` },
  { id: 'subscription', t: 'Subscription terms', h: `
    <h3>Billing</h3><p>Every 6 months from the date of your first purchase, we send an invoice. Once it's paid, your next filter order is created automatically. If an invoice isn't paid, no order is created.</p>
    <h3>Canceling</h3><p>You can cancel anytime. Canceling doesn't affect orders already placed or invoices already paid.</p>` },
];

const RECOS = [
  { g: 'Landing page concepts', s: 'We combined our December pages for shoppers new to the brand, shoppers who need the explainer and shoppers weighing options into this one site.', items: [
    ['in', 'Meet Pureal, for shoppers new to the brand', 'The home page leads with the product and puts the buy box second, with the colors above Add to cart and returns and the warranty right under it. Then it covers how it works inside, the three filters, renter-friendly setup and the size. Picogram\'s story is on About.', '#home'],
    ['in', 'How Pureal works, for shoppers who need the explainer', 'The page follows the water from the cold line, through the adapter and three filters, to the glass. Then it covers the setup steps, what\'s in the box, a fit check and the filter change.', '#how-it-works'],
    ['in', 'How Pureal compares, for shoppers weighing options', 'The page sets Pureal next to countertop tank purifiers and filter pitchers by how each is used and what each brand promises, without naming other brands.', '#compare'],
    ['todo', 'Add what only Pureal can supply', 'Which valves and faucets the adapter fits, the hose length, moving it when you rent, verified reviews with photos, the filter cartridge size and set weight, and a photo of the team. Each has a marked slot in this concept.', ''],
  ] },
  { g: 'Merchant Center review', s: 'From our December 15 audit. We suggest requesting the review once the promos are over, so the pages show regular prices and these fixes have time to go live.', items: [
    ['in', 'Show $399.99 as the price on load, with the subscription as its own option', '"Subscribe & Save" can stay selected. Turn off "Show strikethrough price" in the Recharge widget and remove the crossed-out price from the sticky Add to Cart bar. Same on the filter page with $79.99.', '#purifier'],
    ['todo', 'Remove "20% OFF" from the product images in the feed', 'Google doesn\'t allow promotional text on product images. This concept uses clean photos and keeps offers on the page.', ''],
    ['in', 'Claim PFOA only, and drop microplastics', 'The test report measured PFOA, while the site says "PFOA+PFOS". The report estimates microplastics without testing them, yet the comparison tables on the home and product pages still list microplastic reduction.', '#purifier', 'performance'],
    ['in', 'Show only verified-buyer reviews', 'The product page shows 389 reviews, more than the store\'s orders so far. Confirm where they come from, then in Yotpo unpublish any that aren\'t from purealfilter.com buyers.', '#purifier'],
    ['in', 'Use one legal name everywhere', 'Merchant Center shows Picogram USA while the terms, privacy policy and contact page name Pureal. This concept uses PICOGRAM USA INC. on every policy, the contact page and the footer.', '#policies'],
    ['in', 'Give the filter page its own details', 'It repeats the purifier\'s size, weight and box contents today.', '#filters'],
    ['todo', 'Fix three Merchant Center settings', 'Standard delivery shows 2 to 6 business days while the site says within 5. A third shipping policy ("Custom_rate") says there\'s no shipping under $100 while the site charges $15. The checkout link (purealfilter.com/cart/{id}:1) opens a page that doesn\'t exist: fix it or choose "Don\'t include a link to cart or checkout".', ''],
  ] },
  { g: 'Conversion', s: 'Our December 14 checkout review found that most Meta shoppers who reach checkout leave without buying, and that the details that would reassure them are hard to find.', items: [
    ['in', 'Put returns and the warranty right under Add to cart', 'Pureal takes returns for 30 days, even if it\'s installed and used, and its 2-year warranty is twice the 1 year offered by the other countertop brands we checked. Today both sit in the footer and a collapsed tab. Showing them inside checkout needs Shopify Plus.', '#purifier'],
    ['done', 'Offer the sale price on one-time purchases', 'This went live for Phase 2 of the holiday sale, and one-time orders came in at the sale price.', ''],
    ['in', 'Show delivery timing on the product page', 'Today it appears only at checkout. One of the other brands we checked shows it on the product page.', '#purifier'],
    ['in', 'Show installments on the product page', 'Shop Pay installments appear only in the cart today. Two of the three other brands we checked show their options on the product page.', '#purifier'],
    ['todo', 'Check HSA/FSA eligibility', 'Two of the three other brands we checked show HSA/FSA on their product pages.', ''],
    ['todo', 'Make sure abandoned-checkout emails are on', 'For shoppers who reach checkout and leave.', ''],
  ] },
  { g: 'Site copy', s: 'Found while building this concept, plus our October audit.', items: [
    ['todo', 'Correct the height on the "Compact Design" image', 'It labels the height 15.9 in. The spec table says 13.39 in tall and 15.94 in long.', '#home', 'size'],
    ['in', 'Name Pureal in the return policy', 'It reads "decide if PICOGRAM USA INC. is right for you".', '#policies', 'returns'],
    ['in', 'Fix the shipping policy\'s non-mainland paragraph', 'It repeats the returns text about return shipping costs for Alaska, Hawaii and U.S. territories.', '#policies', 'shipping'],
    ['in', 'Bring back a How it works page', 'purealfilter.com/pages/how-it-works returns "Page not found".', '#how-it-works'],
    ['done', 'Credit Picogram\'s numbers to Picogram', '26 years, 6M+ units and 112 patents now name Picogram (October audit).', '#about'],
    ['done', 'Keep the yearly filter cost consistent', 'The comparison table and FAQ both say about $120 a year (October audit).', ''],
    ['done', 'Disclose shipping costs in the shipping policy', 'The policy lists $15 standard under $100 and $25 express (October audit).', ''],
  ] },
  { g: 'Claims this concept leaves out until Pureal can back them', s: 'The same rules our ads follow.', items: [
    ['in', '"8-stage" filtration', 'The three filters and their Capture, Purify, Polish roles explain the filtration instead.', ''],
    ['in', 'Installation and filter-change times', '"30-minute installation" and "1-minute filter change" need a source before they run.', ''],
    ['in', 'Review count and star rating', 'Until the reviews are verified.', ''],
    ['in', 'NSF certification', 'The test method references NSF/ANSI 53, but the product isn\'t NSF certified.', ''],
  ] },
];

/* ---------------- render ---------------- */
function swatchHTML() {
  return COLORS.map(c => `<button type="button" role="radio" class="sw-b" data-color="${c.id}" aria-checked="${c.id === st.color}" aria-label="${c.name}" style="--sw:${c.css}"><span></span></button>`).join('');
}
function buyHTML(kind, where) {
  const P = kind === 'purifier';
  const title = P ? 'Pureal Water Purifier' : 'Replacement Filter Set';
  const sub = P ? 'Tankless countertop purifier with three filters' : 'Three cartridges for the Pureal Water Purifier, changed together every 6 months';
  const H = where === 'page' ? 'h1' : 'h2';
  const plans = P
    ? [['sub', 'Subscribe &amp; save', PRICE.unitSub, `Includes the filter plan: a new filter set every 6 months for ${money(PRICE.setSub)}. Cancel anytime.`],
       ['one', 'One-time purchase', PRICE.unit, `Filter sets are ${money(PRICE.set)} each when you need them.`]]
    : [['sub', 'Filter plan', PRICE.setSub, 'A new set every 6 months. Cancel anytime.'], ['one', 'One-time purchase', PRICE.set, 'One set of three cartridges.']];
  const nm = `plan-${kind}-${where}`;
  return `
    <${H} class="ptitle">${title}</${H}>
    <p class="psub">${sub}</p>
    <p class="price"><span>${money(P ? PRICE.unit : PRICE.set)}</span>${P ? '' : '<small>per set</small>'}</p>
    ${P ? `<div class="pcolor"><p>Color: <b data-colorname>${COLORS.find(c => c.id === st.color).name}</b><span class="stock">In stock</span></p><div class="swatches" data-swatches role="radiogroup" aria-label="Color"></div></div>` : ''}
    <fieldset class="plans"><legend>Purchase option</legend>
      ${plans.map(([v, t, p, d]) => `<label class="plan"><input type="radio" id="${nm}-${v}" name="${nm}" value="${v}" data-plan="${kind}" ${st.plan[kind] === v ? 'checked' : ''}><span class="pl"><b>${t}</b><em>${money(p)}${!P && v === 'sub' ? '<small> every 6 months</small>' : ''}</em><small>${d}</small></span></label>`).join('')}
    </fieldset>
    <button class="btn wide" type="button" data-add="${kind}">Add to cart <span class="bp" data-total="${kind}"></span></button>
    <ul class="trust">${TRUST[kind].map(([i, t]) => `<li>${icon(i)}<span>${t}</span></li>`).join('')}</ul>
    ${where === 'home' ? '<a class="link" href="#purifier">Full product details</a>' : ''}
    <aside class="note">${P
      ? 'Merchant Center: $399.99 is the price on load, with no strikethrough, so it matches the feed. The subscription is its own option beside it. Returns, warranty and delivery sit right under Add to cart, where shoppers decide.'
      : 'The same fix as the purifier: $79.99 shows on load and the plan price is its own option. Shipping for orders under $100 is stated plainly, since a single set is $79.99.'}</aside>`;
}
function syncBuy() {
  $$('[data-total]').forEach(el => { const k = el.dataset.total; el.textContent = money(k === 'purifier' ? (st.plan[k] === 'sub' ? PRICE.unitSub : PRICE.unit) : (st.plan[k] === 'sub' ? PRICE.setSub : PRICE.set)); });
  $$('input[data-plan]').forEach(i => { i.checked = st.plan[i.dataset.plan] === i.value; });
  $$('[data-colorname]').forEach(el => (el.textContent = COLORS.find(c => c.id === st.color).name));
  $$('.sw-b').forEach(b => b.setAttribute('aria-checked', b.dataset.color === st.color));
  $$('[data-colorimg]').forEach(im => (im.src = `img/${im.closest('.thumbs') ? 'th-' : ''}p-${st.color}.webp`));
  if (typeof sbarName === 'function') sbarName();
}
function renderStatic() {
  $$('[data-buy]').forEach(el => { const where = el.closest('[data-page="home"]') ? 'home' : 'page'; el.innerHTML = buyHTML(el.dataset.buy, where); });
  $$('[data-swatches]').forEach(el => (el.innerHTML = swatchHTML()));
  $$('.cpick [data-swatches]').forEach(el => el.removeAttribute('role'));
  $$('[data-spec]').forEach(el => (el.innerHTML = SPEC[el.dataset.spec].map(([k, v]) => `<div><dt>${k}</dt><dd>${v}</dd></div>`).join('')));
  $$('[data-faq]').forEach(el => { const list = el.dataset.faq === 'all' ? FAQ : FAQ_PDP.map(i => FAQ[i]); el.innerHTML = list.map(([q, a]) => `<details><summary>${q}</summary><p>${a}</p></details>`).join(''); });
  const ledger = $('#ledger');
  if (ledger) {
    const sub = PRICE.unitSub + PRICE.setSub, one = PRICE.unit + PRICE.set, mx = one;
    ledger.innerHTML = [['Subscribe &amp; save', `${money(PRICE.unitSub)} + one filter set at 6 months`, sub, 'sub'], ['One-time purchase', `${money(PRICE.unit)} + one filter set at 6 months`, one, 'one']]
      .map(([t, d, v, k]) => `<div class="lrow ${k}"><p><b>${t}</b><span>${d}</span></p><div class="lbar"><i style="width:${(v / mx * 100).toFixed(1)}%"></i></div><strong>${money(v)}</strong></div>`).join('')
      + `<p class="lsave">The plan saves <b>${money(one - sub)}</b> in year one, then <b>${money((PRICE.set - PRICE.setSub) * 2)}</b> a year after that (${money(PRICE.setSub * 2)} a year on the plan, ${money(PRICE.set * 2)} buying sets one at a time).</p>`;
  }
  const carts = $('[data-carts]');
  if (carts) carts.innerHTML = CARTS.map(c => `<article class="cartc" style="--c:${c.c}"><div class="cn"><i>${c.n}</i><span>${c.job}</span></div><h3>${c.name}</h3><p class="ct">${c.type}</p><p>${c.d}</p><p class="fine">Printed label: ${c.label}</p></article>`).join('');
  const cmp = $('#cmp');
  if (cmp) cmp.innerHTML = `<thead><tr><td class="name"></td>${CMP.cols.map((c, i) => `<th${i ? '' : ' class="us"'}>${c}</th>`).join('')}</tr></thead><tbody>${CMP.rows.map(r => `<tr><th class="name" scope="row">${r[0]}</th>${r.slice(1).map((v, i) => `<td${i ? '' : ' class="us"'}>${v}</td>`).join('')}</tr>`).join('')}</tbody>`;
  $('#pol-tabs').innerHTML = POL.map((p, i) => `<button type="button" role="tab" id="tab-${p.id}" aria-controls="pol-body" aria-selected="${i === 0}" data-pol="${p.id}">${p.t}</button>`).join('');
  showPolicy('shipping');
  const label = { in: 'In this concept', todo: 'Pureal to do', done: 'Done on the live site' };
  $('#recos').innerHTML = RECOS.map(g => `<section class="rgroup"><h2 class="sec">${g.g}</h2><p class="fine">${g.s}</p><ul class="rlist">${g.items.map(([s, t, d, href, scr]) => `<li><span class="st ${s}">${label[s]}</span><div><b>${t}</b><p>${d}</p>${href ? `<a class="link" href="${href}"${scr ? ` data-scroll="${scr}"` : ''}>${href === '#home' ? 'See it on the home page' : 'See it in the concept'}</a>` : ''}</div></li>`).join('')}</ul></section>`).join('');
  syncBuy();
}
function showPolicy(id) {
  const p = POL.find(x => x.id === id) || POL[0];
  $$('#pol-tabs [role=tab]').forEach(b => b.setAttribute('aria-selected', b.dataset.pol === p.id));
  $('#pol-body').setAttribute('aria-labelledby', `tab-${p.id}`);
  $('#pol-body').innerHTML = `<div class="policy"><h2>${p.t}</h2>${p.h}<p class="fine">Questions? Email contact@purealfilter.com. PICOGRAM USA INC., La Mirada, California.</p></div>`;
}

/* ---------------- fit check ---------------- */
function fitCheck() {
  const need = { w: 4.33, h: 13.39, d: 15.94 }, out = $('#fit-out');
  const val = id => { const v = parseFloat($('#' + id).value); return isFinite(v) && v > 0 ? v : null; };
  const vals = { w: val('fit-w'), h: val('fit-h'), d: val('fit-d') };
  const names = { w: 'Width', h: 'Height', d: 'Depth' };
  const rows = Object.keys(need).filter(k => vals[k] != null).map(k => {
    const room = vals[k] - need[k], ok = room >= 0, tight = ok && room < (k === 'h' ? 3 : 1);
    return `<div class="frow ${ok ? (tight ? 'tight' : 'ok') : 'no'}"><span>${names[k]}</span><div class="fbar"><i style="width:${Math.min(100, need[k] / vals[k] * 100).toFixed(0)}%"></i></div><b>${ok ? (tight ? `Fits, ${room.toFixed(1)} in to spare` : `Fits, ${room.toFixed(1)} in to spare`) : `${Math.abs(room).toFixed(1)} in short`}</b></div>`;
  });
  if (!rows.length) { out.innerHTML = '<p class="fine">Enter any of the three measurements.</p>'; return; }
  const bad = Object.keys(need).some(k => vals[k] != null && vals[k] < need[k]);
  const tightH = vals.h != null && vals.h >= need.h && vals.h - need.h < 3;
  out.innerHTML = rows.join('') + `<p class="fverdict ${bad ? 'no' : 'ok'}">${bad ? 'That spot is too small for Pureal.' : tightH ? 'It fits, but the lever sits near the top, so check you can reach it comfortably.' : 'Pureal fits there.'}</p>`;
}

/* ---------------- router ---------------- */
const PAGES = ['home', 'purifier', 'filters', 'how-it-works', 'compare', 'about', 'faq', 'policies', 'contact', 'recommendations'];
const TITLES = { home: 'Pureal site concept', purifier: 'Pureal Water Purifier | Pureal concept', filters: 'Replacement filters | Pureal concept', 'how-it-works': 'How it works | Pureal concept', compare: 'Compare | Pureal concept', about: 'About | Pureal concept', faq: 'Questions | Pureal concept', policies: 'Policies | Pureal concept', contact: 'Contact | Pureal concept', recommendations: 'Recommendations | Pureal concept' };
let pendingScroll = null, pendingPol = null;
/* sticky Add to Cart bar on product pages, shown once the main button scrolls away */
let sbarIO = null;
function sbarFor(page) {
  const bar = $('#sbar'), btn = $('#sbar-b'), kind = page === 'purifier' || page === 'filters' ? page : null;
  sbarIO?.disconnect(); sbarIO = null;
  const show = on => { bar.classList.toggle('show', on); bar.setAttribute('aria-hidden', String(!on)); btn.tabIndex = on ? 0 : -1; };
  document.body.classList.toggle('has-sbar', !!kind);
  if (!kind) { show(false); return; }
  btn.dataset.add = kind; btn.querySelector('[data-total]').dataset.total = kind;
  $('#sbar-s').textContent = kind === 'purifier' ? '30-day returns, even if it\'s installed and used' : 'Ships within 1 business day';
  sbarName(); syncBuy(); show(false);
  const main = $(`section[data-page="${kind}"] .buy [data-add]`);
  if (!main) return;
  let raf = 0;
  const check = () => { raf = 0; show(main.getBoundingClientRect().bottom < 0); };
  const onScroll = () => { if (!raf) raf = requestAnimationFrame(check); };
  addEventListener('scroll', onScroll, { passive: true }); addEventListener('resize', onScroll);
  sbarIO = { disconnect: () => { removeEventListener('scroll', onScroll); removeEventListener('resize', onScroll); if (raf) cancelAnimationFrame(raf); } };
  check();
}
function sbarName() {
  const k = $('#sbar-b')?.dataset.add;
  const n = $('#sbar-n'); if (!k || !n) return;
  const nm = document.createElement('span'), lg = document.createElement('span'), cl = document.createElement('span');
  lg.className = 'lg'; lg.textContent = k === 'purifier' ? 'Pureal ' : 'Replacement ';
  nm.append(lg, k === 'purifier' ? 'Water Purifier' : 'Filter Set');
  cl.className = 'cl'; cl.textContent = k === 'purifier' ? ` in ${COLORS.find(c => c.id === st.color).name}` : '';
  n.replaceChildren(nm, cl);
}
// after a page change, focus moves to the new page's heading (or the section it jumped to) so keyboard and
// screen reader users land where the page now is; not on the first load
let routed = false;
function focusAfterRoute(page, sid) {
  const el = (sid && (document.getElementById(sid) || $(`[data-k="${sid}"]`))) || $(`section[data-page="${page}"] h1`);
  const tgt = el?.matches('h1, h2, h3') ? el : el?.querySelector('h1, h2, h3') || el;
  if (!tgt) return;
  if (!tgt.matches('a, button, input, [tabindex]')) tgt.tabIndex = -1;
  tgt.focus({ preventScroll: true });
}
function route() {
  const h = location.hash.slice(1);
  const page = h === '' ? 'home' : PAGES.includes(h) ? h : null;
  if (!page) return;
  const changed = page !== st.page || !document.body.dataset.page;
  st.page = page;
  document.body.dataset.page = page;
  $$('.page').forEach(s => (s.hidden = s.dataset.page !== page));
  $$('.links a, .foot a').forEach(a => a.removeAttribute('aria-current'));
  $$(`.links a[href="#${page}"]`).forEach(a => a.setAttribute('aria-current', 'page'));
  document.title = TITLES[page];
  closeMenu();
  sbarFor(page);
  if (pendingPol && page === 'policies') { showPolicy(pendingPol); pendingPol = null; }
  if (changed) {
    const sid = pendingScroll, first = !routed; routed = true;
    if (!first) requestAnimationFrame(() => requestAnimationFrame(() => focusAfterRoute(page, sid)));
    if (pendingScroll) { const id = pendingScroll; pendingScroll = null; requestAnimationFrame(() => { const el = document.getElementById(id) || $(`[data-k="${id}"]`); el ? el.scrollIntoView({ behavior: 'instant', block: 'start' }) : scrollTo(0, 0); }); }
    else scrollTo(0, 0);
    mountStage();
  } else if (pendingScroll) { const id = pendingScroll; pendingScroll = null; (document.getElementById(id) || $(`[data-k="${id}"]`))?.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'start' }); }
}

/* ---------------- 3D stage ---------------- */
let stage = null, VIEWS = null, stageReady = null;
const hint = $('#hint-t');
function nogl() {
  document.documentElement.classList.add('nogl');
  $$('.steps.big li').forEach(li => li.removeAttribute('tabindex'));
  $$('.fallback').forEach(i => (i.hidden = false));
  if (hint) hint.textContent = '';
}
/* Load balancing for the 3D: pick a tier from what the device can do, before anything heavy loads.
   none: no WebGL, photos only. lite: data saver, very weak or software-only graphics, photos first and the 3D on a tap.
   low / mid / high: the 3D loads after the page, with resolution, shadows and spin scaled to fit. */
function deviceTier() {
  const forced = new URLSearchParams(location.search).get('tier');
  if (['none', 'lite', 'low', 'mid', 'high'].includes(forced)) return forced;
  const nav = navigator, conn = nav.connection || {};
  let gpu = '';
  try {
    const c = document.createElement('canvas'), gl = c.getContext('webgl2') || c.getContext('webgl');
    if (!gl) return 'none';
    const dbg = gl.getExtension('WEBGL_debug_renderer_info');
    gpu = dbg ? String(gl.getParameter(dbg.UNMASKED_RENDERER_WEBGL)) : '';
    gl.getExtension('WEBGL_lose_context')?.loseContext();
  } catch (e) { return 'none'; }
  // deviceMemory is Chrome-only and Safari rounds hardwareConcurrency down, so Apple GPUs skip the core check
  const mem = nav.deviceMemory || 8, cores = nav.hardwareConcurrency || 8, apple = /apple/i.test(gpu);
  if (conn.saveData || /(^|-)2g$/.test(conn.effectiveType || '') || mem <= 2 || /swiftshader|llvmpipe|software/i.test(gpu)) return 'lite';
  if (/mali-4|mali-t[67]|adreno \(tm\) [2-4]\d\d|powervr sgx/i.test(gpu) || mem <= 4 || (!apple && cores <= 4)) return 'low';
  return matchMedia('(pointer: coarse)').matches || innerWidth < 900 ? 'mid' : 'high';
}
const TIER = deviceTier();
document.documentElement.dataset.tier = TIER;

async function loadStage() {
  try {
    const m = await import('./stage.min.js?v=1228c');
    VIEWS = m.VIEWS;
    stage = await m.createStage({ logo: 'img/logo.png', tier: TIER === 'lite' ? 'low' : TIER });
    if (new URLSearchParams(location.search).has('debug')) window.__stage = stage;
    if (!stage) throw new Error('no webgl');
    stage.setColor(st.color, true);
    stage.onPins = placePins;
    stage.onInteract = () => { $('#hint')?.classList.add('gone'); $$('.vhint').forEach(e => e.classList.add('gone')); };
    stage.onPourEnd = () => $$('[data-pour]').forEach(b => (b.textContent = 'Pour again'));
    if (hint) hint.textContent = 'Drag the purifier to turn it';
  } catch (e) { console.warn('3D unavailable', e); stage = null; nogl(); }
}

// home story: one keyframe per chapter
let chaps = [];
const storyKeys = () => chaps.map(c => {
  const k = c.dataset.k, V = VIEWS;
  const base = { offX: 0.17, offY: 0.11, spin: 0, x: 0, e: 0, f: 0, dim: 0, g: 0, fit: 0 };
  return {
    hero: { ...base, v: V.hero, spin: 0.16, offY: 0.16, fit: 1 }, inside: { ...base, v: V.inside, x: 1, f: 1 }, filters: { ...base, v: { ...V.filters, d: 102 }, x: 0.55, e: 1 },
    pour: { ...base, v: { ...V.pour, d: 96 }, g: 1, offX: 0.12 }, size: { ...base, v: V.size, dim: 1 }, setup: { ...base, v: V.back }, shop: { ...base, v: V.hero, spin: 0.12 },
  }[k];
});
// On phones the hero model sits in the gap between the header (and colour picker) and the first card.
// Measured where the page lays them out at the top, so scrolling doesn't change it.
function heroBand() {
  if (innerWidth >= 700) return null;
  const card = $('#story .chap[data-k="hero"] .card'), pick = $('#stage-fixed .cpick'), top = $('#top');
  if (!card || !top) return null;
  // layout positions only (offsetHeight, offsetTop, page offset), so the answer is the same at any scroll
  const hb = ($('.concept')?.offsetHeight || 0) + top.offsetHeight;
  const pb = pick ? pick.offsetTop + pick.offsetHeight : hb;
  return { top: Math.max(hb, pb) + 4, bottom: card.getBoundingClientRect().top + scrollY - 10 };
}
// a steady viewport height, so a phone's toolbar showing or hiding doesn't nudge the model
const vh = () => document.documentElement.clientHeight || innerHeight;
function storyS() {
  const mid = vh() * 0.5;
  let s = 0;
  for (let i = 0; i < chaps.length; i++) {
    const r = chaps[i].getBoundingClientRect(), c = r.top + r.height / 2;
    if (c <= mid) s = i;
    if (i < chaps.length - 1) {
      const r2 = chaps[i + 1].getBoundingClientRect(), c2 = r2.top + r2.height / 2;
      if (c <= mid && c2 > mid) { s = i + (mid - c) / (c2 - c); break; }
    }
  }
  return s;
}
function mountStage() {
  if (!stage) return;
  const p = st.page;
  const reset = { xray: 0, carts: 0, flow: 0, dims: 0, glass: 0, xrayUser: 1, spinView: 0 };
  if (p === 'home') {
    stage.set(reset);
    stage.mount($('#stage-fixed'), { mode: 'story', story: { getS: storyS, keys: storyKeys(), band: heroBand } });
  } else if (p === 'purifier' || p === 'filters' || p === 'how-it-works') {
    const host = { purifier: '#v-purifier', filters: '#v-filters', 'how-it-works': '#v-how' }[p];
    const el = $(host);
    stage.set(reset);
    stage.mount(el, { mode: 'viewer', view: el.dataset.view });
    applyView(el.dataset.view, true);
  } else stage.unmount();
}
function applyView(v, instant) {
  if (!stage) return;
  const S = { xray: 0, carts: 0, flow: 0, dims: 0, glass: 0, spinView: 0 };
  if (v === 'inside') Object.assign(S, { xray: 1, flow: 1 });
  if (v === 'filters' || v === 'filterset') Object.assign(S, { xray: 0.55, carts: 1 });
  if (v === 'pour') Object.assign(S, { glass: 1 });
  if (v === 'hero') S.spinView = 0.12;
  stage.set(S); stage.view(v, instant);
  if (v === 'pour') setTimeout(() => stage.pour(), instant ? 300 : 900);
}
function placePins(pos, s) {
  const host = stage?.canvas.parentElement; if (!host) return;
  for (const el of host.querySelectorAll('.pin')) {
    const k = el.dataset.pin, p = pos[k], w = el.dataset.when;
    const on = p && p.z < 1 && (w === 'flow' ? s.flow > 0.85 && s.xray > 0.6 : w === 'carts' ? s.carts > 0.8 : w === 'dims' ? s.dims > 0.6 : false);
    el.classList.toggle('show', !!on);
    if (on) {
      const w = el.offsetWidth, hw = host.clientWidth, x = Math.min(hw - w / 2 - 8, Math.max(w / 2 + 8, p.x));
      el.style.transform = `translate(${x.toFixed(1)}px, ${(p.y + +(el.dataset.dy || 0)).toFixed(1)}px) translate(-50%, -50%)`;
    }
  }
}
// fade the fixed stage out once the story is over
function storyFade() {
  const sf = $('#stage-fixed');
  if (st.page !== 'home') return;
  const end = $('#story').getBoundingClientRect().bottom;
  const h = vh(), o = Math.max(0, Math.min(1, (end - h * 0.35) / (h * 0.4)));
  sf.style.opacity = o; sf.style.visibility = o < 0.02 ? 'hidden' : 'visible';
  stage?.pause(st.page === 'home' && o < 0.02);
  sf.classList.toggle('past-hero', chaps.length > 1 && storyS() > 0.45);
}

/* ---------------- events ---------------- */
function closeMenu() { $('#links').classList.remove('open'); $('#menu-btn').setAttribute('aria-expanded', 'false'); }
function openDialog(kind) {
  const d = $('#dlg');
  $('#dlg-p').textContent = kind === 'cart' ? 'The cart and checkout are part of the live store. Nothing is charged or saved here.' : `On the live store this adds ${kind === 'filters' ? 'the filter set' : 'the purifier'} to your cart. Nothing is charged or saved here.`;
  $('#dlg-live').href = kind === 'filters' ? 'https://purealfilter.com/products/replacement-water-filter' : 'https://purealfilter.com/products/pureal-water-purifier';
  dlgRet = document.activeElement; dlgBg().forEach(el => (el.inert = true));
  d.hidden = false; $('#dlg-x').focus();
}
// while the dialog is open the page behind it can't be reached; closing puts focus back where it was
let dlgRet = null;
const dlgBg = () => ['#skip', '#top', '#stage-fixed', '#main', '.foot', '#sbar'].map(s => $(s)).filter(Boolean);
function closeDialog() {
  const d = $('#dlg'); if (d.hidden) return;
  d.hidden = true; dlgBg().forEach(el => (el.inert = false));
  if (dlgRet && dlgRet.isConnected) dlgRet.focus({ preventScroll: true }); dlgRet = null;
}
function setColor(id) {
  st.color = id; syncBuy(); stage?.setColor(id);
  $$('.viewer .photo').forEach(img => { if (!img.hidden && img.dataset.kind === 'color') img.src = `img/p-${id}.webp`; });
}

document.addEventListener('click', e => {
  const t = e.target.closest('button, a, summary');
  if (!t) return;
  if (t.matches('.sw-b')) { setColor(t.dataset.color); return; }
  if (t.matches('[data-add]')) { openDialog(t.dataset.add); return; }
  if (t.id === 'cart-btn') { openDialog('cart'); return; }
  if (t.id === 'dlg-x') { closeDialog(); return; }
  if (t.id === 'menu-btn') { const o = !$('#links').classList.contains('open'); $('#links').classList.toggle('open', o); t.setAttribute('aria-expanded', o); if (o) $('#links a')?.focus(); return; }
  if (t.id === 'skip') { $('#main').focus(); return; }
  if (t.matches('[data-pour]')) { if (stage?.pour()) $$('[data-pour]').forEach(b => (b.textContent = 'Pouring')); return; }
  if (t.matches('[data-go]')) { const el = $(`[data-k="${t.dataset.go}"]`); el?.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'center' }); return; }
  if (t.matches('[data-xray]')) { const on = t.dataset.xray === '1'; stage?.set({ xrayUser: on ? 1 : 0 }); $$('[data-xray]').forEach(b => { b.classList.toggle('on', b === t); b.setAttribute('aria-pressed', b === t); }); return; }
  if (t.matches('.vtools [data-v]')) { const g = t.closest('.gallery'); $$('.vtools [data-v]', t.parentElement).forEach(b => { b.classList.toggle('on', b === t); b.setAttribute('aria-pressed', b === t); }); $$('.thumbs [data-photo]', g).forEach(b => { const on = b.dataset.photo === ''; b.classList.toggle('on', on); b.setAttribute('aria-pressed', on); }); showPhoto(g.querySelector('.viewer'), ''); applyView(t.dataset.v); return; }
  if (t.matches('.thumbs [data-photo=""]') && document.documentElement.classList.contains('lite-wait')) { $$('[data-load3d]').forEach(b => (b.hidden = true)); focus3D = true; boot3D(); }
  if (t.matches('.thumbs [data-photo]')) { const g = t.closest('.gallery'), v = g.querySelector('.viewer'); $$('[data-photo]', t.parentElement).forEach(b => { b.classList.toggle('on', b === t); b.setAttribute('aria-pressed', b === t); }); if (t.dataset.photo) $$('.vtools [data-v]', g).forEach(b => { b.classList.remove('on'); b.setAttribute('aria-pressed', false); }); showPhoto(v, t.dataset.photo); return; }
  if (t.matches('#pol-tabs [data-pol]')) { showPolicy(t.dataset.pol); return; }
  if (t.matches('.steps.big li') || t.closest('.steps.big li')) return;
  if (t.matches('a[href^="#"]')) {
    if (t.dataset.scroll) pendingScroll = t.dataset.scroll;
    if (t.dataset.pol) pendingPol = t.dataset.pol;
    if (t.getAttribute('href') === location.hash || (t.getAttribute('href') === '#home' && !location.hash)) { e.preventDefault(); if (t.getAttribute('href') === '#home') location.hash = 'home'; else route(); if (!pendingScroll) scrollTo({ top: 0, behavior: reduce ? 'auto' : 'smooth' }); }
  }
});
$('#dlg').addEventListener('click', e => { if (e.target.id === 'dlg') closeDialog(); });
addEventListener('keydown', e => {
  if (e.key !== 'Escape') return;
  if (!$('#dlg').hidden) { closeDialog(); return; }
  const inMenu = $('#links').classList.contains('open') && $('#links').contains(document.activeElement);
  closeMenu(); if (inMenu) $('#menu-btn').focus();
});
document.addEventListener('change', e => {
  const i = e.target;
  if (i.matches('input[data-plan]')) { st.plan[i.dataset.plan] = i.value; syncBuy(); }
  if (i.id === 'notes-t') document.body.classList.toggle('notes', i.checked);
});
document.addEventListener('input', e => { if (e.target.closest('#fit-form')) fitCheck(); });
$('#fit-form').addEventListener('submit', e => e.preventDefault());
$$('.steps.big li').forEach(li => {
  li.tabIndex = 0;
  const go = () => { $$('.steps.big li').forEach(x => { x.classList.toggle('on', x === li); x.toggleAttribute('aria-current', x === li); }); applyView(li.dataset.v); };
  li.addEventListener('click', go); li.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); go(); } });
});
function showPhoto(viewer, src) {
  const img = viewer.querySelector('.photo');
  if (!src) { img.hidden = true; viewer.classList.remove('photo-on'); return; }
  img.dataset.kind = src === 'color' ? 'color' : '';
  img.src = src === 'color' ? `img/p-${st.color}.webp` : src;
  img.alt = viewer.closest('.gallery').querySelector(`[data-photo="${CSS.escape(src)}"]`)?.getAttribute('aria-label') || '';
  img.hidden = false; viewer.classList.add('photo-on');
}

addEventListener('scroll', storyFade, { passive: true });
addEventListener('resize', storyFade);
addEventListener('hashchange', route);

/* ---------------- boot ---------------- */
renderStatic();
fitCheck();
chaps = $$('#story .chap');
const notes = $('#notes-t');
if (innerWidth < 700) notes.checked = false;
document.body.classList.toggle('notes', notes.checked);
route();
storyFade();

// Start the 3D once the page itself has loaded and the browser is idle, so text and photos come first.
let booted = false, focus3D = false;
function boot3D() {
  if (booted) return; booted = true;
  const root = document.documentElement, wasLite = root.classList.contains('lite-wait');
  root.classList.remove('lite-wait');
  // the photo only stays up when someone on a data-saver device asked for the 3D; elsewhere the model just fades in
  if (wasLite) root.classList.add('poster');
  loadStage().then(() => {
    if (!stage) { root.classList.remove('poster'); return; }
    stage.onFirstFrame = () => {
      root.classList.add('gl-ready');
      if (focus3D) { focus3D = false; stage.canvas.focus({ preventScroll: true }); }
      if (root.classList.contains('poster')) { root.classList.add('poster-out'); setTimeout(() => root.classList.remove('poster', 'poster-out'), 450); }
    };
    mountStage(); storyFade();
  });
}
if (TIER === 'none') nogl();
else if (TIER === 'lite') { document.documentElement.classList.add('lite-wait'); $$('[data-load3d]').forEach(b => (b.hidden = false)); }
else {
  const go = () => ('requestIdleCallback' in window ? requestIdleCallback(boot3D, { timeout: 1500 }) : setTimeout(boot3D, 300));
  if (document.readyState === 'complete') go(); else addEventListener('load', go, { once: true });
  addEventListener('pointerdown', boot3D, { once: true, passive: true });
}
document.addEventListener('click', e => { if (e.target.closest('[data-load3d]')) { $$('[data-load3d]').forEach(b => (b.hidden = true)); focus3D = true; boot3D(); } });
$$('.vtools [data-v], .thumbs [data-photo]').forEach(b => b.setAttribute('aria-pressed', b.classList.contains('on')));
}
