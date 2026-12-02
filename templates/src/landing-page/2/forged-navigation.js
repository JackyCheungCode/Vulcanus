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

  drilldown.replaceChildren(root);
  drilldown.dataset.vulcanusNavigation = 'ready';
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', installForgedWheelsNavigation, { once: true });
} else {
  installForgedWheelsNavigation();
}
