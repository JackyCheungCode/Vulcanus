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

const makeCard = ([title, description, href, image], modifier = '') => {
  const link = document.createElement('a');
  link.className = `vw-menu-card${modifier ? ` ${modifier}` : ''}`;
  link.href = href;
  link.setAttribute('aria-label', `${title}: ${description}`);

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
  link.append(copy, visual);
  return link;
};

const installForgedWheelsItems = () => {
  const drilldown = document.getElementById('nav-drilldown');
  if (!drilldown || drilldown.dataset.vulcanusNavigation === 'ready') return;

  // Keep the original Porsche Design System trigger and drilldown component.
  // Only replace the placeholder content inside the existing drilldown.
  drilldown.replaceChildren();

  const root = document.createElement('p-drilldown-item');
  root.setAttribute('identifier', 'forged-wheels');
  root.setAttribute('label', 'FORGED WHEELS');

  const allEntry = document.createElement('p-drilldown-link');
  allEntry.className = 'vw-menu-entry vw-menu-entry--all';
  allEntry.append(makeCard(
    ['ALL FORGED WHEELS', 'Explore the complete forged wheel collection', '/', 'product_38252.png'],
    'vw-menu-card--all'
  ));
  root.append(allEntry);

  sections.forEach(section => {
    const group = document.createElement('div');
    group.className = 'vw-menu-group-title';
    group.textContent = section.title;
    root.append(group);

    section.items.forEach(item => {
      const entry = document.createElement('p-drilldown-link');
      entry.className = 'vw-menu-entry';
      entry.append(makeCard(item));
      root.append(entry);
    });
  });

  drilldown.append(root);
  drilldown.dataset.vulcanusNavigation = 'ready';
};

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', installForgedWheelsItems, { once: true });
} else {
  installForgedWheelsItems();
}
