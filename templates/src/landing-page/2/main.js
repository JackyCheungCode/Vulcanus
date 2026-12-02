import './style.css';
import './forged-navigation.js';

const navDrilldown = document.getElementById('nav-drilldown');
const navButton = document.getElementById('nav-button');
const selectRegion = document.querySelector('p-select[name="region"]');
const selectRegionSelectedSlot = selectRegion?.querySelector('[slot="selected"]');

if (navDrilldown && navButton) {
  navButton.addEventListener('click', () => {
    navDrilldown.open = true;
  });

  navDrilldown.addEventListener('dismiss', (e) => {
    e.target.open = false;
  });

  navDrilldown.addEventListener('update', (e) => {
    e.target.activeIdentifier = e.detail.activeIdentifier;
  });
}

const regionMap = {
  cn: 'China', jp: 'Japan', kr: 'South Korea', at: 'Austria', fr: 'France',
  de: 'Germany', gb: 'Great Britain', it: 'Italy', pt: 'Portugal', es: 'Spain',
  ca: 'Canada', us: 'USA',
};

const updateSelectedRegionDisplay = (regionCode) => {
  if (!selectRegionSelectedSlot || typeof regionCode !== 'string') return;
  const regionLabel = regionMap[regionCode];

  if (regionLabel) {
    const flag = document.createElement('p-flag');
    flag.setAttribute('name', regionCode);
    selectRegionSelectedSlot.replaceChildren(flag, document.createTextNode(regionLabel));
    return;
  }

  selectRegionSelectedSlot.replaceChildren(document.createTextNode('Unknown region'));
};

if (selectRegion && selectRegionSelectedSlot) {
  selectRegion.addEventListener('change', (e) => {
    updateSelectedRegionDisplay(e.detail?.value);
  });
}
