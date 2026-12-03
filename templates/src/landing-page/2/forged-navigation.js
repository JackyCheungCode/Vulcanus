import './forged-navigation.css';

// Category-matched wheel and vehicle photography.
// Images are selected for the subject of each navigation destination.
const navigationPhotos = {
  all: 'https://images-porsche.imgix.net/-/media/13F339DC540845519D86AC34EEFB219A_E39EA611C5A345FEAB0EEA5B545B424C_001-Hero_Desktop_5120x2194_?auto=format&crop=focalpoint&q=80&w=1800',
  monoblock: 'https://images-porsche.imgix.net/-/media/3F582BF536514A1B92101D7097ADCB59_B23D81088B5B467D8FFE6D8B47DFB6D9_Part2_016-Slider_Desktop_5120--2880_pic4?auto=format&crop=focalpoint&q=80&w=1800',
  twoPiece: 'https://pmddriven.com/cdn/shop/files/b5f9ae98-MAVERICK-1613M_20100_SAM-GOL_b7cf3375-ab11-446a-8687-92dfbd39750c.webp?v=1744122389',
  threePiece: 'https://s.turbifycdn.com/aah/wheelsperformancecom/red-toyota-supra-mkiv-ccw-d11l-three-piece-modular-forged-35.gif',
  designDirectory: 'https://images-porsche.imgix.net/-/media/77C85E809B234E09B3F65E29FF111630_1DC8CA4151E9418D93815F42400C1912_Part3_017-Text-Media-Content_01_Mobile_1440x1080_pic2?auto=format&crop=focalpoint&q=80&w=1800',
  ySpoke: 'https://wheelcore.ru/upload/iblock/761/sk96kekvrpq0krsvl5qo0wc1nhf7tg5w.jpg',
  multiSpoke: 'https://cdn11.bigcommerce.com/s-8ccba/images/stencil/500x659/products/15044/70707/Large-NICHE-NC282BX-SERENE-24X10-6-ET30-GLOSS-BLACK-A1-png__29457.1734728369.png?c=2',
  mesh: 'https://ic.carid.com/rotiform/items/rotiform-lhr-forged-series-matte-bronze-close-up_1.jpg',
  deepDish: 'https://topspecmotorsports.com/cdn/shop/files/52534667444_057dd09d5f_k.jpg?v=1744861982&width=1214',
  splitSpoke: 'https://ad4062394301f5213879-385273f35a1492ed75ad0e23ea945a34.ssl.cf1.rackcdn.com/sve-mustang-dhp1-forged-wheel-kit-19x10-5-11-black-15-25-mach-1-dark-horse_a4fbafa7.jpg',
  street: 'https://cdn.shopify.com/s/files/1/0015/2764/4227/products/cars-gallery-made-by-forza-agl45-forged-wheels-for-mercedes-benz-s-class-w222_1_2016x.jpg?v=1670320204',
  sport: 'https://www.topgear.com/sites/default/files/images/news-article/carousel/2017/04/077ccd7168e5d7a30610e87ee52e01bb/lotus-exige-cup-380-rear-wheel-8.jpg',
  motorsport: 'https://www.gt2i.com/349015-facebook_large/jante-evocorse-formulacorse-9x13-12x85-et165-a54-dallara.jpg',
};

const sections = [
  {
    title: 'By Construction',
    items: [
      ['Monoblock', '/wheels/construction/monoblock/', navigationPhotos.monoblock, ['Lightweight', 'High Rigidity', 'Precision']],
      ['Two-Piece', '/wheels/construction/two-piece/', navigationPhotos.twoPiece, ['Custom Offset', 'Modular Design', 'Custom Fitment']],
      ['Three-Piece', '/wheels/construction/three-piece/', navigationPhotos.threePiece, ['Rebuildable', 'Custom Width', 'Bespoke Finish']],
    ],
  },
  {
    title: 'By Design',
    items: [
      ['Design Directory', '/wheels/design/', navigationPhotos.designDirectory, ['Explore Designs', 'Multiple Styles', 'Custom Options']],
      ['Y-Spoke', '/wheels/design/y-spoke/', navigationPhotos.ySpoke, ['Clean Geometry', 'Sporting Character', 'Lightweight']],
      ['Multi-Spoke', '/wheels/design/multi-spoke/', navigationPhotos.multiSpoke, ['Intricate Details', 'Visual Balance', 'Distinctive Style']],
      ['Mesh', '/wheels/design/mesh/', navigationPhotos.mesh, ['Classic Styling', 'Complex Geometry', 'Timeless Appeal']],
      ['Deep Dish', '/wheels/design/deep-dish/', navigationPhotos.deepDish, ['Deep Lip', 'Concave Profile', 'Bold Stance']],
      ['Split-Spoke', '/wheels/design/split-spoke/', navigationPhotos.splitSpoke, ['Dynamic Profile', 'Visual Depth', 'Modern Styling']],
    ],
  },
  {
    title: 'By Performance',
    items: [
      ['Street', '/wheels/purpose/street/', navigationPhotos.street, ['Daily Driving', 'Refined Style', 'Ride Comfort']],
      ['Sport', '/wheels/performance/sport/', navigationPhotos.sport, ['Agile Handling', 'Responsive Control', 'Road Performance']],
      ['Motorsport', '/wheels/performance/motorsport/', navigationPhotos.motorsport, ['Competition Use', 'High Strength', 'Track Focused']],
    ],
  },
];

/**
 * Porsche Design System's Model Navigation is a documented HTML/CSS pattern,
 * not a standalone tile web component. Its defining behaviour is a full-tile
 * anchor and restrained photographic imagery. Porsche campaign photography
 * is used as full-bleed tile imagery with a contrast gradient for legible labels.
 */
function makeModelNavigationTile([title, href, image, tags = []], modifier = '') {
  const tile = document.createElement('a');
  tile.className = `vw-model-navigation-tile${modifier ? ` ${modifier}` : ''}`;
  tile.href = href;
  tile.setAttribute('aria-label', title);

  const heading = document.createElement('span');
  heading.className = 'vw-model-navigation-tile__title';
  heading.textContent = title;

  const details = document.createElement('span');
  details.className = 'vw-model-navigation-tile__details';
  const tagList = document.createElement('span');
  tagList.className = 'vw-model-navigation-tile__tags';
  tags.forEach(tag => {
    const tagElement = document.createElement('span');
    tagElement.className = 'vw-model-navigation-tile__tag';
    tagElement.textContent = tag;
    tagList.append(tagElement);
  });
  details.append(tagList);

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

  tile.append(heading, details, visual);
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
  if (!drilldown) return;

  const navButton = document.getElementById('nav-button');
  if (navButton && navButton.dataset.vulcanusBound !== 'true') {
    navButton.addEventListener('click', () => { drilldown.open = true; });
    drilldown.addEventListener('dismiss', event => { event.target.open = false; });
    drilldown.addEventListener('update', event => { event.target.activeIdentifier = event.detail.activeIdentifier; });
    navButton.dataset.vulcanusBound = 'true';
  }

  if (drilldown.dataset.vulcanusNavigation === 'ready') return;

  const root = document.createElement('p-drilldown-item');
  root.className = 'vw-model-navigation-grid';
  root.setAttribute('identifier', 'forged-wheels');
  root.setAttribute('label', 'Forged Wheels');
  root.style.setProperty('--p-drilldown-grid-template', 'auto / minmax(0, 1fr)');
  root.style.setProperty('--p-drilldown-gap', '16px');

  root.append(
    makeModelNavigationTile(
      ['All Forged Wheels', '/', navigationPhotos.all, ['Custom Fitment', 'Forged Precision', 'Premium Finishes']],
      'vw-model-navigation-tile--featured'
    )
  );

  sections.forEach(section => {
    root.append(makeSectionHeading(section.title));
    section.items.forEach(item => root.append(makeModelNavigationTile(item)));
  });

  root.append(makeSectionHeading('Digital Workshop'));
  root.append(makeModelNavigationTile(['3D Wheel Studio', '/wheel-studio/', '/assets/wheel-split-spoke.svg', ['Live 3D Preview', 'Material Editing', 'GLB Export']]));

  const about = document.createElement('p-drilldown-item');
  about.setAttribute('identifier', 'about-vulcanus');
  about.setAttribute('label', 'About');
  const aboutLink = document.createElement('a');
  aboutLink.className = 'vw-about-navigation-link';
  aboutLink.href = '/forged-wheel-manufacturing-process';
  aboutLink.setAttribute('aria-label', 'Vulcanus Manufacturing Process');
  const logo = document.createElement('span');
  logo.className = 'vw-about-navigation-link__logo';
  logo.innerHTML = '<svg viewBox="0 0 380 140" xmlns="http://www.w3.org/2000/svg" aria-hidden="true"><g transform="translate(14,14) scale(0.72) skewX(-10)" fill="none" stroke="currentColor" stroke-width="7" stroke-linecap="round" stroke-linejoin="round"><path d="M24,48 C28,48 40,100 48,120 C54,104 66,66 82,50"/><path d="M100,84 C98,106 104,122 120,120 C132,118 136,100 138,84 C138,106 140,122 154,120 C162,118 168,112 172,104 C176,90 186,50 188,40 C190,30 178,34 180,52 C182,86 184,118 198,121 C206,122 212,114 216,108"/><path d="M246,90 C236,80 222,86 222,102 C222,118 240,124 252,110 C257,112 262,112 266,106 C266,121 286,124 296,104 L296,86 C296,108 297,120 308,120 C314,120 318,114 322,108"/><path d="M326,84 C326,100 326,114 328,120 M328,102 C334,88 352,84 354,100 C355,110 354,118 358,121 C364,122 368,116 372,110 C376,100 380,90 382,84 C380,108 386,122 400,120 C412,118 416,100 418,84 C418,106 420,122 432,121 C440,121 444,116 448,110 C452,98 462,84 474,88 C478,90 474,94 466,98 C456,104 450,110 458,118 C466,124 478,120 482,112"/></g></svg>';
  const label = document.createElement('span'); label.textContent = 'Manufacturing Process';
  const arrow = document.createElement('span'); arrow.textContent = '↗'; arrow.setAttribute('aria-hidden','true');
  aboutLink.append(logo, label, arrow); about.append(aboutLink);
  drilldown.replaceChildren(root, about);
  drilldown.dataset.vulcanusNavigation = 'ready';
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', installForgedWheelsNavigation, { once: true });
} else {
  installForgedWheelsNavigation();
}
