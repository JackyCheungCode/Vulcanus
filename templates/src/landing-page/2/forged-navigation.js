import './forged-navigation.css';

const wheelBase = 'https://bcforged.com.tw/upload_image/product/';
const sections = [
  { title: 'BY CONSTRUCTION', items: [
    ['MONOBLOCK', 'Single-piece forged construction', '/wheels/construction/monoblock/', 'product_38252.png'],
    ['TWO-PIECE', 'Two-piece forged architecture', '/wheels/construction/two-piece/', 'product_42859.png'],
    ['THREE-PIECE', 'Three-piece forged architecture', '/wheels/construction/three-piece/', 'product_33331.png'],
  ]},
  { title: 'BY DESIGN', items: [
    ['DESIGN DIRECTORY', 'Explore every wheel design', '/wheels/design/', 'product_33330.png'],
    ['Y-SPOKE', 'Directional Y-shaped spoke geometry', '/wheels/design/y-spoke/', 'product_33330.png'],
    ['MULTI-SPOKE', 'Fine, multi-spoke wheel architecture', '/wheels/design/multi-spoke/', 'product_24131.png'],
    ['MESH', 'Intersecting mesh spoke pattern', '/wheels/design/mesh/', 'product_32626.png'],
    ['DEEP DISH', 'Deep-lip wheel profile', '/wheels/design/deep-dish/', 'product_24130.png'],
    ['SPLIT-SPOKE', 'Branching split-spoke geometry', '/wheels/design/split-spoke/', 'product_38251.png'],
  ]},
  { title: 'BY PERFORMANCE', items: [
    ['STREET', 'Road-focused forged wheel collection', '/wheels/purpose/street/', 'product_31665.png'],
    ['SPORT', 'Performance-focused wheel collection', '/wheels/performance/sport/', 'product_32625.png'],
    ['MOTORSPORT', 'Competition-inspired wheel collection', '/wheels/performance/motorsport/', 'product_42860.png'],
  ]},
];

function makeCardContent([title, description, , image], modifier = '') {
  const card = document.createElement('span');
  card.className = `vw-menu-card${modifier ? ` ${modifier}` : ''}`;

  const copy = document.createElement('span');
  copy.className = 'vw-menu-card__copy';

  const heading = document.createElement('span');
  heading.className = 'vw-menu-card__title';
  heading.textContent = title;

  const detail = document.createElement('span');
  detail.className = 'vw-menu-card__description';
  detail.textContent = description;

  copy.append(heading, detail);

  const visual = document.createElement('span');
  visual.className = 'vw-menu-card__visual';
  visual.setAttribute('aria-hidden', 'true');

  const img = document.createElement('img');
  img.src = wheelBase + image;
  img.alt = '';
  img.loading = 'lazy';
  img.decoding = 'async';
  img.referrerPolicy = 'no-referrer';
  visual.append(img);

  card.append(copy, visual);
  return card;
}

function makeMenuLink(item, modifier = '') {
  const link = document.createElement('p-drilldown-link');
  link.className = `vw-menu-entry${modifier ? ` ${modifier}` : ''}`;

  // Porsche's Drilldown link component expects a real anchor in its light DOM.
  // Keeping the destination on that anchor makes the entire card navigate reliably.
  const anchor = document.createElement('a');
  anchor.className = 'vw-menu-entry__anchor';
  anchor.href = item[2];
  anchor.setAttribute('aria-label', item[0]);
  anchor.append(makeCardContent(item, modifier === 'vw-menu-entry--all' ? 'vw-menu-card--all' : ''));
  link.append(anchor);
  return link;
}

function installForgedWheelsItems() {
  const drilldown = document.getElementById('nav-drilldown');
  if (!drilldown || drilldown.dataset.vulcanusNavigation === 'ready') return;

  // Preserve the original p-drilldown and its external menu trigger.
  // The item below uses the documented single-column Drilldown layout.
  drilldown.replaceChildren();

  const root = document.createElement('p-drilldown-item');
  root.className = 'vw-forged-root';
  root.setAttribute('identifier', 'forged-wheels');
  root.setAttribute('label', 'FORGED WHEELS');
  root.style.setProperty('--p-drilldown-grid-template', 'auto / minmax(0, 1fr)');
  root.style.setProperty('--p-drilldown-gap', '0px');

  root.append(makeMenuLink(
    ['ALL FORGED WHEELS', 'Explore the complete forged wheel collection', '/', 'product_38252.png'],
    'vw-menu-entry--all'
  ));

  sections.forEach(section => {
    const groupTitle = document.createElement('div');
    groupTitle.className = 'vw-menu-group-title';
    groupTitle.textContent = section.title;
    root.append(groupTitle);

    section.items.forEach(item => root.append(makeMenuLink(item)));
  });

  drilldown.append(root);
  drilldown.dataset.vulcanusNavigation = 'ready';
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', installForgedWheelsItems, { once: true });
} else {
  installForgedWheelsItems();
}
