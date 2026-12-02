import './forged-navigation.css';

const wheelBase = 'https://bcforged.com.tw/upload_image/product/';
const sections = [
  {
    title: 'BY CONSTRUCTION',
    items: [
      ['MONOBLOCK', 'Single-piece forged construction', '/wheels/construction/monoblock/', 'product_38252.png'],
      ['TWO-PIECE', 'Two-piece forged architecture', '/wheels/construction/two-piece/', 'product_42859.png'],
      ['THREE-PIECE', 'Three-piece forged architecture', '/wheels/construction/three-piece/', 'product_33331.png'],
    ],
  },
  {
    title: 'BY DESIGN',
    items: [
      ['DESIGN DIRECTORY', 'Explore every wheel design', '/wheels/design/', 'product_33330.png'],
      ['Y-SPOKE', 'Directional Y-shaped spoke geometry', '/wheels/design/y-spoke/', 'product_33330.png'],
      ['MULTI-SPOKE', 'Fine, multi-spoke wheel architecture', '/wheels/design/multi-spoke/', 'product_24131.png'],
      ['MESH', 'Intersecting mesh spoke pattern', '/wheels/design/mesh/', 'product_32626.png'],
      ['DEEP DISH', 'Deep-lip wheel profile', '/wheels/design/deep-dish/', 'product_24130.png'],
      ['SPLIT-SPOKE', 'Branching split-spoke geometry', '/wheels/design/split-spoke/', 'product_38251.png'],
    ],
  },
  {
    title: 'BY PERFORMANCE',
    items: [
      ['STREET', 'Road-focused forged wheel collection', '/wheels/purpose/street/', 'product_31665.png'],
      ['SPORT', 'Performance-focused wheel collection', '/wheels/performance/sport/', 'product_32625.png'],
      ['MOTORSPORT', 'Competition-inspired wheel collection', '/wheels/performance/motorsport/', 'product_42860.png'],
    ],
  },
];

const createCard = ([title, description, href, image], featured = false) => `
  <a class="vw-menu-card${featured ? ' vw-menu-card--featured' : ''}" href="${href}">
    <span class="vw-menu-card__copy">
      <span class="vw-menu-card__title">${title}</span>
      <span class="vw-menu-card__description">${description}</span>
      <span class="vw-menu-card__action">EXPLORE COLLECTION <span aria-hidden="true">↗</span></span>
    </span>
    <span class="vw-menu-card__visual" aria-hidden="true">
      <img src="${wheelBase}${image}" alt="" loading="lazy" decoding="async" referrerpolicy="no-referrer">
    </span>
  </a>
`;

const installForgedWheelsMenu = () => {
  const trigger = document.getElementById('nav-button');
  const legacyMenu = document.getElementById('nav-drilldown');
  if (!trigger || document.getElementById('forged-wheels-menu')) return;

  legacyMenu?.remove();

  // Replace the Porsche Design System custom element with a native button.
  // This avoids click retargeting/slot behavior differences across browsers.
  const menuTrigger = document.createElement('button');
  menuTrigger.type = 'button';
  menuTrigger.id = 'nav-button';
  menuTrigger.className = 'vw-menu-trigger';
  menuTrigger.setAttribute('aria-label', 'Open Forged Wheels navigation');
  menuTrigger.setAttribute('aria-haspopup', 'dialog');
  menuTrigger.setAttribute('aria-controls', 'forged-wheels-menu');
  menuTrigger.setAttribute('aria-expanded', 'false');
  menuTrigger.innerHTML = '<span class="vw-menu-trigger__icon" aria-hidden="true"><i></i><i></i><i></i></span><span>FORGED WHEELS</span>';
  trigger.replaceWith(menuTrigger);

  const dialog = document.createElement('dialog');
  dialog.id = 'forged-wheels-menu';
  dialog.className = 'vw-menu-dialog';
  dialog.setAttribute('aria-label', 'Forged Wheels navigation');

  dialog.innerHTML = `
    <div class="vw-menu-shell">
      <div class="vw-menu-inner">
        <div class="vw-menu-header">
          <div>
            <p class="vw-menu-eyebrow">VULCANUS / COLLECTION</p>
            <h2 class="vw-menu-heading">FORGED WHEELS</h2>
          </div>
          <button class="vw-menu-close" type="button" aria-label="Close navigation"><span aria-hidden="true">×</span></button>
        </div>
        <section class="vw-menu-featured" aria-label="Complete forged wheel collection">
          <h3 class="vw-menu-group-title">EXPLORE ALL</h3>
          ${createCard(['ALL FORGED WHEELS', 'Explore the complete Vulcanus forged wheel collection', '/', 'product_38252.png'], true)}
        </section>
        ${sections.map(section => `
          <section class="vw-menu-section" aria-label="${section.title}">
            <h3 class="vw-menu-group-title">${section.title}</h3>
            <div class="vw-menu-card-list">${section.items.map(item => createCard(item)).join('')}</div>
          </section>
        `).join('')}
      </div>
    </div>
  `;

  document.body.append(dialog);

  const closeButton = dialog.querySelector('.vw-menu-close');
  const closeMenu = () => {
    if (dialog.open) dialog.close();
  };

  menuTrigger.addEventListener('click', event => {
    event.preventDefault();
    event.stopImmediatePropagation();
    if (!dialog.open) {
      dialog.showModal();
      menuTrigger.setAttribute('aria-expanded', 'true');
    } else {
      closeMenu();
    }
  }, true);

  closeButton.addEventListener('click', closeMenu);
  dialog.addEventListener('click', event => {
    if (event.target === dialog) closeMenu();
  });
  dialog.addEventListener('close', () => {
    menuTrigger.setAttribute('aria-expanded', 'false');
    menuTrigger.focus({ preventScroll: true });
  });
};

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', installForgedWheelsMenu, { once: true });
} else {
  installForgedWheelsMenu();
}
