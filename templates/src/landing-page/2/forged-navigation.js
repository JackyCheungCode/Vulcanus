import './forged-navigation.css';

const wheelBase = 'https://bcforged.com.tw/upload_image/product/';

const sections = [
  {
    title: 'BY CONSTRUCTION',
    items: [
      ['MONOBLOCK', '/wheels/construction/monoblock/', 'product_38252.png'],
      ['TWO-PIECE', '/wheels/construction/two-piece/', 'product_42859.png'],
      ['THREE-PIECE', '/wheels/construction/three-piece/', 'product_33331.png'],
    ],
  },
  {
    title: 'BY DESIGN',
    items: [
      ['DESIGN DIRECTORY', '/wheels/design/', 'product_33330.png'],
      ['Y-SPOKE', '/wheels/design/y-spoke/', 'product_33330.png'],
      ['MULTI-SPOKE', '/wheels/design/multi-spoke/', 'product_24131.png'],
      ['MESH', '/wheels/design/mesh/', 'product_32626.png'],
      ['DEEP DISH', '/wheels/design/deep-dish/', 'product_24130.png'],
      ['SPLIT-SPOKE', '/wheels/design/split-spoke/', 'product_38251.png'],
    ],
  },
  {
    title: 'BY PERFORMANCE',
    items: [
      ['STREET', '/wheels/purpose/street/', 'product_31665.png'],
      ['SPORT', '/wheels/performance/sport/', 'product_32625.png'],
      ['MOTORSPORT', '/wheels/performance/motorsport/', 'product_42860.png'],
    ],
  },
];

/**
 * Porsche Design System's Model Navigation is a documented HTML/CSS pattern,
 * not a standalone tile web component. Its defining behaviour is a full-tile
 * anchor, transparent resting surface, and a cut-out vehicle image that shifts
 * toward the inline end on hover. This implementation applies that pattern to
 * the forged-wheel imagery inside the native PDS Drilldown.
 */
function makeModelNavigationTile([title, href, image], modifier = '') {
  const tile = document.createElement('a');
  tile.className = `vw-model-navigation-tile${modifier ? ` ${modifier}` : ''}`;
  tile.href = href;
  tile.setAttribute('aria-label', title);

  const heading = document.createElement('span');
  heading.className = 'vw-model-navigation-tile__title';
  heading.textContent = title;

  const visual = document.createElement('span');
  visual.className = 'vw-model-navigation-tile__visual';
  visual.setAttribute('aria-hidden', 'true');

  const img = document.createElement('img');
  img.src = wheelBase + image;
  img.alt = '';
  img.loading = 'lazy';
  img.decoding = 'async';
  img.referrerPolicy = 'no-referrer';
  visual.append(img);

  tile.append(heading, visual);
  return tile;
}

function makeSectionHeading(title) {
  const heading = document.createElement('h3');
  heading.className = 'vw-model-navigation-section';
  heading.textContent = title;
  return heading;
}

function installForgedWheelsNavigation() {
  const drilldown = document.getElementById('nav-drilldown');
  if (!drilldown || drilldown.dataset.vulcanusNavigation === 'ready') return;

  drilldown.replaceChildren();

  const root = document.createElement('p-drilldown-item');
  root.className = 'vw-model-navigation-grid';
  root.setAttribute('identifier', 'forged-wheels');
  root.setAttribute('label', 'FORGED WHEELS');
  root.style.setProperty('--p-drilldown-grid-template', 'auto / repeat(2, minmax(0, 1fr))');
  root.style.setProperty('--p-drilldown-gap', '0px 16px');

  root.append(
    makeModelNavigationTile(
      ['ALL FORGED WHEELS', '/', 'product_38252.png'],
      'vw-model-navigation-tile--featured'
    )
  );

  sections.forEach(section => {
    root.append(makeSectionHeading(section.title));
    section.items.forEach(item => root.append(makeModelNavigationTile(item)));
  });

  drilldown.append(root);
  drilldown.dataset.vulcanusNavigation = 'ready';
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', installForgedWheelsNavigation, { once: true });
} else {
  installForgedWheelsNavigation();
}
