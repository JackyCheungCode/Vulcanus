import './forged-navigation.css';

// Official Porsche Taiwan campaign photography (Porsche / images-porsche.imgix.net).
const vehiclePhotos = {
  side: 'https://images-porsche.imgix.net/-/media/77C85E809B234E09B3F65E29FF111630_1DC8CA4151E9418D93815F42400C1912_Part3_017-Text-Media-Content_01_Mobile_1440x1080_pic2?auto=format&crop=focalpoint&q=80&w=1800',
  wheel: 'https://images-porsche.imgix.net/-/media/3F582BF536514A1B92101D7097ADCB59_B23D81088B5B467D8FFE6D8B47DFB6D9_Part2_016-Slider_Desktop_5120--2880_pic4?auto=format&crop=focalpoint&q=80&w=1800',
  hero: 'https://images-porsche.imgix.net/-/media/13F339DC540845519D86AC34EEFB219A_E39EA611C5A345FEAB0EEA5B545B424C_001-Hero_Desktop_5120x2194_?auto=format&crop=focalpoint&q=80&w=1800',
};

const sections = [
  {
    title: 'BY CONSTRUCTION',
    items: [
      ['MONOBLOCK', '/wheels/construction/monoblock/', vehiclePhotos.wheel],
      ['TWO-PIECE', '/wheels/construction/two-piece/', vehiclePhotos.side],
      ['THREE-PIECE', '/wheels/construction/three-piece/', vehiclePhotos.hero],
    ],
  },
  {
    title: 'BY DESIGN',
    items: [
      ['DESIGN DIRECTORY', '/wheels/design/', vehiclePhotos.side],
      ['Y-SPOKE', '/wheels/design/y-spoke/', vehiclePhotos.wheel],
      ['MULTI-SPOKE', '/wheels/design/multi-spoke/', vehiclePhotos.side],
      ['MESH', '/wheels/design/mesh/', vehiclePhotos.wheel],
      ['DEEP DISH', '/wheels/design/deep-dish/', vehiclePhotos.hero],
      ['SPLIT-SPOKE', '/wheels/design/split-spoke/', vehiclePhotos.side],
    ],
  },
  {
    title: 'BY PERFORMANCE',
    items: [
      ['STREET', '/wheels/purpose/street/', vehiclePhotos.hero],
      ['SPORT', '/wheels/performance/sport/', vehiclePhotos.side],
      ['MOTORSPORT', '/wheels/performance/motorsport/', vehiclePhotos.wheel],
    ],
  },
];

/**
 * Porsche Design System's Model Navigation is a documented HTML/CSS pattern,
 * not a standalone tile web component. Its defining behaviour is a full-tile
 * anchor and restrained photographic imagery. Porsche campaign photography
 * is used as full-bleed tile imagery with a contrast gradient for legible labels.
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
  img.src = image;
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
  root.style.setProperty('--p-drilldown-grid-template', 'auto / minmax(0, 1fr)');
  root.style.setProperty('--p-drilldown-gap', '16px');

  root.append(
    makeModelNavigationTile(
      ['ALL FORGED WHEELS', '/', vehiclePhotos.hero],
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
