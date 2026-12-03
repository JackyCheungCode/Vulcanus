import * as THREE from 'three';

const STORAGE_KEY = 'vulcanus-wheel-studio-projects-v1';
const $ = (id) => document.getElementById(id);
const clamp = (v, min, max) => Math.min(max, Math.max(min, Number(v) || min));
const mmToScene = (mm) => mm * 0.00525;

const DEFAULTS = {
  diameter: 18, width: 8.5, offset: 35, pcd: 114.3, bore:  hubDefault(),
  bolts: 5, spokes: 5, concavity: 18, lip: 22, faceThickness: 12,
};
function hubDefault() { return 73.1; }
function readSpec() {
  return {
    diameter: clamp($('ws-diameter')?.value, 14, 24),
    width: clamp($('ws-width')?.value, 5, 15),
    offset: clamp($('ws-offset')?.value, -30, 80),
    pcd: clamp($('ws-pcd')?.value, 90, 180),
    bore: clamp($('ws-bore')?.value, 50, 120),
    bolts: clamp($('ws-bolts')?.value, 4, 8),
    spokes: clamp($('ws-spokes')?.value, 3, 20),
    concavity: clamp($('ws-concavity')?.value, 0, 45),
    lip: clamp($('ws-lip')?.value, 0, 60),
    faceThickness: clamp($('ws-face-thickness')?.value, 6, 30),
  };
}
function writeSpec(spec) {
  for (const [key, value] of Object.entries(spec)) {
    const el = $('ws-' + key);
    if (el) el.value = value;
  }
}
function createParametricWheel(spec) {
  const group = new THREE.Group();
  group.name = 'URANUS Parametric Wheel';
  group.userData.parametric = { ...spec, units: 'mm', schema: 'vulcanus-parametric-wheel/v1' };
  const scale = 0.00525;
  const outerR = spec.diameter * 25.4 / 2;
  const width = spec.width * 25.4;
  const frontZ = width / 2 - spec.offset;
  const faceMat = new THREE.MeshStandardMaterial({ color: '#34383d', metalness: .82, roughness: .28 });
  const barrelMat = new THREE.MeshStandardMaterial({ color: '#24282c', metalness: .76, roughness: .42 });
  const lipMat = new THREE.MeshStandardMaterial({ color: '#b8bdc1', metalness: .94, roughness: .18 });
  const hardwareMat = new THREE.MeshStandardMaterial({ color: '#c8cdd1', metalness: .9, roughness: .2 });
  const barrel = new THREE.Mesh(new THREE.CylinderGeometry(outerR, outerR, width, 128, 1, true), barrelMat);
  barrel.rotation.x = Math.PI / 2;
  barrel.name = 'Barrel';
  group.add(barrel);

  const outerLip = new THREE.Mesh(new THREE.TorusGeometry(outerR - 3, Math.max(2, spec.lip * .35), 16, 128), lipMat);
  outerLip.position.z = width / 2;
  outerLip.name = 'Lip';
  group.add(outerLip);

  const faceRadius = outerR - Math.max(8, spec.lip);
  const hubRadius = spec.bore / 2 + 18;
  const concavity = mmToScene(spec.concavity);
  const face = new THREE.Group();
  face.name = 'Face';
  for (let i = 0; i < spec.spokes; i++) {
    const a = i * Math.PI * 2 / spec.spokes;
    const halfHub = Math.max(7, hubRadius * .23);
    const halfOuter = Math.max(8, faceRadius * .075);
    const shape = new THREE.Shape();
    shape.moveTo(-halfHub, hubRadius);
    shape.lineTo(halfHub, hubRadius);
    shape.lineTo(halfOuter, faceRadius);
    shape.lineTo(-halfOuter, faceRadius);
    shape.closePath();
    const geometry = new THREE.ExtrudeGeometry(shape, {
      depth: spec.faceThickness, bevelEnabled: true, bevelSegments: 2,
      steps: 1, bevelSize: 1.4, bevelThickness: 1.2,
    });
    const spoke = new THREE.Mesh(geometry, faceMat);
    spoke.rotation.z = a;
    spoke.position.z = frontZ - concavity;
    spoke.name = 'Spoke ' + String(i + 1).padStart(2, '0');
    face.add(spoke);
  }
  const hubRing = new THREE.Mesh(new THREE.TorusGeometry(hubRadius, 5, 14, 80), faceMat);
  hubRing.position.z = frontZ - concavity + spec.faceThickness;
  hubRing.name = 'Hub Ring';
  face.add(hubRing);
  const boreRing = new THREE.Mesh(new THREE.TorusGeometry(spec.bore / 2, 2.5, 12, 64), lipMat);
  boreRing.position.z = frontZ + spec.faceThickness;
  boreRing.name = 'Centre Bore Reference';
  face.add(boreRing);
  group.add(face);

  const bolts = new THREE.Group();
  bolts.name = 'Bolts';
  const boltRadius = spec.pcd / 2;
  for (let i = 0; i < spec.bolts; i++) {
    const angle = i * Math.PI * 2 / spec.bolts;
    const bolt = new THREE.Mesh(new THREE.CylinderGeometry(3.2, 3.2, 4, 20), hardwareMat);
    bolt.rotation.x = Math.PI / 2;
    bolt.position.set(Math.cos(angle) * boltRadius, Math.sin(angle) * boltRadius, frontZ + spec.faceThickness + 2);
    bolt.name = 'Lug ' + (i + 1);
    bolts.add(bolt);
  }
  group.add(bolts);

  const cap = new THREE.Mesh(new THREE.CylinderGeometry(Math.max(12, spec.bore * .38), Math.max(12, spec.bore * .38), 9, 48), faceMat);
  cap.rotation.x = Math.PI / 2;
  cap.position.z = frontZ + spec.faceThickness + 3;
  cap.name = 'Centre Cap';
  group.add(cap);

  group.scale.setScalar(scale);
  group.userData.engineering = {
    nominalDiameterIn: spec.diameter, nominalWidthIn: spec.width,
    offsetMm: spec.offset, pcdMm: spec.pcd, centreBoreMm: spec.bore,
    boltCount: spec.bolts, spokeCount: spec.spokes,
    note: 'Concept geometry only. Not a certified manufacturing model.',
  };
  return group;
}
function getProjects() {
  try { return JSON.parse(localStorage.getItem(STORAGE_KEY) || '[]'); } catch { return []; }
}
function putProjects(items) {
  try { localStorage.setItem(STORAGE_KEY, JSON.stringify(items.slice(-30))); return true; }
  catch { return false; }
}
function saveProject(getState, notify) {
  const name = ($('ws-project-name')?.value || 'Untitled Wheel').trim();
  const state = { schema: 'vulcanus-wheel-project/v1', savedAt: new Date().toISOString(), name, spec: readSpec(), ...getState() };
  const projects = getProjects();
  const version = (projects.filter(p => p.name === name).length || 0) + 1;
  projects.push({ ...state, version });
  if (!putProjects(projects)) { notify('Browser storage is full. Export the project JSON and clear old versions.', 'warning'); return; }
  notify('Project saved locally · version ' + version + '. Export GLB separately for the 3D asset.', 'success');
  renderProjects();
}
function renderProjects(loadProject) {
  const select = $('ws-project-list');
  if (!select) return;
  const projects = getProjects();
  select.innerHTML = '';
  projects.slice().reverse().forEach((project, i) => {
    const option = document.createElement('option');
    option.value = String(projects.length - 1 - i);
    option.textContent = project.name + ' · v' + project.version + ' · ' + new Date(project.savedAt).toLocaleString();
    select.append(option);
  });
  $('ws-load-project').disabled = !projects.length;
  $('ws-project-count').textContent = projects.length + ' SAVED VERSIONS';
}
function fitmentCheck() {
  const wheel = readSpec();
  const target = {
    pcd: Number($('ws-target-pcd').value), bore: Number($('ws-target-bore').value),
    offset: Number($('ws-target-offset').value), width: Number($('ws-target-width').value),
    diameter: Number($('ws-target-diameter').value), bolts: Number($('ws-target-bolts').value),
  };
  const checks = [
    ['PCD', wheel.pcd, target.pcd, .1, 'mm'],
    ['Centre bore', wheel.bore, target.bore, .1, 'mm'],
    ['Offset', wheel.offset, target.offset, 5, 'mm'],
    ['Width', wheel.width, target.width, .5, 'in'],
    ['Diameter', wheel.diameter, target.diameter, .5, 'in'],
    ['Bolt count', wheel.bolts, target.bolts, 0, ''],
  ];
  const rows = checks.map(([label, actual, expected, tolerance, unit]) => {
    if (!Number.isFinite(expected) || (label !== 'Offset' && expected <= 0)) return { label, status: 'missing', text: 'Enter vehicle specification' };
    const delta = Math.abs(actual - expected);
    return { label, status: delta <= tolerance ? 'pass' : 'review', text: actual + unit + ' vs ' + expected + unit };
  });
  const list = $('ws-fitment-results');
  list.innerHTML = '';
  rows.forEach(row => {
    const item = document.createElement('li');
    item.className = 'ws-fitment-result ws-fitment-result--' + row.status;
    item.innerHTML = '<strong></strong><span></span><small></small>';
    item.querySelector('strong').textContent = row.label;
    item.querySelector('span').textContent = row.text;
    item.querySelector('small').textContent = row.status === 'pass' ? 'WITHIN INPUT TOLERANCE' : row.status === 'review' ? 'REQUIRES ENGINEERING REVIEW' : 'NOT CHECKED';
    list.append(item);
  });
  const widthDelta = Number.isFinite(target.width) && target.width > 0 ? (wheel.width - target.width) * 25.4 / 2 : null;
  const outerDelta = widthDelta === null || !Number.isFinite(target.offset) ? null : widthDelta + (target.offset - wheel.offset);
  const innerDelta = widthDelta === null || !Number.isFinite(target.offset) ? null : widthDelta + (wheel.offset - target.offset);
  $('ws-clearance-delta').textContent = outerDelta === null ? 'Enter target width and offset to estimate wheel-edge position.' : 'Compared with the target spec: outer edge ' + (outerDelta >= 0 ? '+' : '') + outerDelta.toFixed(1) + ' mm outward; inner edge ' + (innerDelta >= 0 ? '+' : '') + innerDelta.toFixed(1) + ' mm inward. This is a geometric delta only, not a clearance guarantee.';
  $('ws-fitment-summary').textContent = rows.some(r => r.status === 'missing')
    ? 'Incomplete vehicle data — no fitment conclusion.'
    : rows.some(r => r.status === 'review')
      ? 'Differences detected — verify brake, hub and fender clearance.'
      : 'Entered values are within the configured comparison tolerances. Physical clearance is not verified.';
}
function initAdvancedStudio({ replaceModel, notify, getState }) {
  const build = () => {
    const spec = readSpec();
    const model = createParametricWheel(spec);
    replaceModel(model, 'Parametric ' + spec.diameter + '×' + spec.width + ' Wheel');
    $('ws-spec-summary').textContent = spec.diameter + '×' + spec.width + 'J · ET' + spec.offset + ' · ' + spec.pcd + ' PCD · ' + spec.bolts + 'H';
    $('ws-eng-size').textContent = spec.diameter + ' × ' + spec.width + ' in';
    $('ws-eng-mount').textContent = 'ET' + spec.offset + ' · ' + spec.bolts + '×' + spec.pcd;
    $('ws-eng-bore').textContent = spec.bore + ' mm';
    $('ws-engineering-overlay').textContent = spec.diameter + ' × ' + spec.width + 'J · ET' + spec.offset + ' · ' + spec.bolts + '×' + spec.pcd + ' · ' + spec.bore + ' CB';
    $('ws-model-status').textContent = 'PARAMETRIC CONCEPT';
    notify('Parametric concept regenerated. Dimensions are nominal design inputs, not manufacturing validation.', 'success');
  };
  $('ws-generate').addEventListener('click', build);
  $('ws-reset-spec').addEventListener('click', () => { writeSpec(DEFAULTS); build(); });
  $('ws-save-project').addEventListener('click', () => saveProject(getState, notify));
  $('ws-load-project').addEventListener('click', () => {
    const projects = getProjects(), selectedValue = $('ws-project-list').value, selected = Number(selectedValue);
    if (selectedValue === '' || !Number.isInteger(selected) || !projects[selected]) return;
    const project = projects[selected];
    writeSpec(project.spec);
    if (project.spec) build();
    $('ws-project-name').value = project.name;
    if (project.appearance) window.dispatchEvent(new CustomEvent('vulcanus:restore-project', { detail: project.appearance }));
    notify('Loaded project settings. Re-import or load the separately exported GLB to restore arbitrary imported geometry.', 'info');
  });
  $('ws-export-project').addEventListener('click', () => {
    const data = { schema: 'vulcanus-wheel-project/v1', exportedAt: new Date().toISOString(), name: $('ws-project-name').value || 'Untitled Wheel', spec: readSpec(), ...getState() };
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob), a = document.createElement('a');
    a.href = url; a.download = 'vulcanus-wheel-project.json'; a.click(); setTimeout(() => URL.revokeObjectURL(url), 1000);
    notify('Project settings JSON exported. Export GLB separately for geometry and supported texture maps.', 'success');
  });
  $('ws-import-project').addEventListener('change', async e => {
    const file = e.target.files?.[0]; if (!file) return;
    try {
      const data = JSON.parse(await file.text());
      if (data.schema !== 'vulcanus-wheel-project/v1' || !data.spec) throw new Error('Unsupported project schema');
      writeSpec(data.spec); $('ws-project-name').value = data.name || 'Imported Wheel';
      build(); if (data.appearance) window.dispatchEvent(new CustomEvent('vulcanus:restore-project', { detail: data.appearance })); notify('Project settings imported. Load its GLB separately for the full 3D asset.', 'success');
    } catch (error) { notify('Project import failed: ' + error.message, 'error'); }
    e.target.value = '';
  });
  $('ws-check-fitment').addEventListener('click', fitmentCheck);
  $('ws-apply-material').addEventListener('click', () => {
    const presets = {
      forgedSilver: { color: '#c5c9cc', roughness: .22, metalness: .96, label: 'Forged Silver' },
      satinBlack: { color: '#17191c', roughness: .62, metalness: .42, label: 'Satin Black' },
      polished: { color: '#e0e3e5', roughness: .08, metalness: 1, label: 'Polished Aluminium' },
      brushedTitanium: { color: '#858d95', roughness: .3, metalness: .92, label: 'Brushed Titanium' },
      ceramicWhite: { color: '#e7e7e3', roughness: .24, metalness: .18, label: 'Ceramic White' },
      bronze: { color: '#98704b', roughness: .3, metalness: .86, label: 'Satin Bronze' },
    };
    const preset = presets[$('ws-material-preset').value];
    if (preset) window.dispatchEvent(new CustomEvent('vulcanus:material-preset', { detail: preset }));
  });
  $('ws-render-apply').addEventListener('click', () => window.dispatchEvent(new CustomEvent('vulcanus:render-settings', { detail: { exposure: clamp($('ws-render-exposure').value, .5, 2), quality: $('ws-render-quality').value } })));
  $('ws-import-project-button').addEventListener('click', () => $('ws-import-project').click());
  $('ws-engineering-toggle').addEventListener('change', e => {
    $('ws-engineering-overlay').hidden = !e.target.checked;
    $('ws-engineering-panel').hidden = !e.target.checked;
  });
  $('ws-view-section').addEventListener('click', () => {
    $('viewport').classList.toggle('vw-studio__canvas-wrap--section');
    $('ws-view-section').setAttribute('aria-pressed', String($('viewport').classList.contains('vw-studio__canvas-wrap--section')));
    notify('Section view is a visual inspection aid, not a CAD section analysis.', 'info');
  });
  renderProjects();
  $('ws-spec-summary').textContent = '18×8.5J · ET35 · 114.3 PCD · 5H';
}
export { initAdvancedStudio };
