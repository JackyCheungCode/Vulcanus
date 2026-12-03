import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { OBJLoader } from 'three/addons/loaders/OBJLoader.js';
import { FBXLoader } from 'three/addons/loaders/FBXLoader.js';
import { STLLoader } from 'three/addons/loaders/STLLoader.js';
import { GLTFExporter } from 'three/addons/exporters/GLTFExporter.js';
import './wheel-studio.css';

const $ = (id) => document.getElementById(id);
const canvas = $('wheel-canvas');
const viewport = $('viewport');
const scene = new THREE.Scene();
scene.background = new THREE.Color('#eef0f2');
const camera = new THREE.PerspectiveCamera(34, 1, 0.1, 100);
camera.position.set(0, 0.25, 5.8);
const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: false, preserveDrawingBuffer: true });
renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
renderer.outputColorSpace = THREE.SRGBColorSpace;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.15;
const controls = new OrbitControls(camera, canvas);
controls.enableDamping = true;
controls.dampingFactor = 0.06;
controls.minDistance = 2.2;
controls.maxDistance = 10;
scene.add(new THREE.HemisphereLight(0xffffff, 0x9299a1, 2.1));
const key = new THREE.DirectionalLight(0xffffff, 3.1); key.position.set(4, 5, 7); scene.add(key);
const fill = new THREE.DirectionalLight(0xc9d9ef, 1.3); fill.position.set(-5, 1, 3); scene.add(fill);
const rimLight = new THREE.DirectionalLight(0xffffff, 2.2); rimLight.position.set(0, -4, -5); scene.add(rimLight);
const wheelRoot = new THREE.Group(); scene.add(wheelRoot);
const generatedParts = {};
let importedRoot = null;
let currentModelName = 'Split 5-Spoke';
let colourKey = 'graphite';
let finishKey = 'satin';
let activePart = 'Face';
let history = [];
let historyIndex = -1;

const colours = {graphite:'#34383d',black:'#101113',silver:'#c3c7ca',bronze:'#98704b',gold:'#b99a50'};
const finish = {satin:{roughness:.38,metalness:.78},gloss:{roughness:.12,metalness:.72},matte:{roughness:.82,metalness:.24},brushed:{roughness:.29,metalness:.9},polished:{roughness:.08,metalness:.96}};
const makeMaterial = (color, roughness=.35, metalness=.75) => new THREE.MeshStandardMaterial({color,roughness,metalness});
function addPart(name, object) { object.name=name; generatedParts[name]=object; wheelRoot.add(object); return object; }
function buildDemoWheel() {
  Object.values(generatedParts).forEach(o=>wheelRoot.remove(o)); Object.keys(generatedParts).forEach(k=>delete generatedParts[k]);
  const faceMat=makeMaterial(colours[colourKey],finish[finishKey].roughness,finish[finishKey].metalness);
  const barrelMat=makeMaterial('#25292d',.48,.82);
  const lipMat=makeMaterial('#aeb3b8',.2,.92);
  const boltMat=makeMaterial('#c4c8cb',.2,.9);
  const capMat=makeMaterial('#202326',.24,.78);
  const barrel=new THREE.Mesh(new THREE.CylinderGeometry(1.22,1.22,.68,96,1,true),barrelMat); barrel.rotation.x=Math.PI/2; addPart('Barrel',barrel);
  const rear=new THREE.Mesh(new THREE.CylinderGeometry(1.23,1.23,.08,96),barrelMat); rear.rotation.x=Math.PI/2; rear.position.z=-.29; addPart('RearBarrel',rear);
  const lip=new THREE.Mesh(new THREE.TorusGeometry(1.18,.075,16,120),lipMat); addPart('Lip',lip);
  const innerLip=new THREE.Mesh(new THREE.TorusGeometry(1.04,.025,10,120),lipMat); innerLip.position.z=.015; addPart('InnerLip',innerLip);
  const faceGroup=new THREE.Group(); faceGroup.name='Face';
  const hub=new THREE.Mesh(new THREE.CylinderGeometry(.43,.43,.14,64),faceMat); hub.rotation.x=Math.PI/2; hub.position.z=.12; faceGroup.add(hub);
  const rimRing=new THREE.Mesh(new THREE.TorusGeometry(.98,.045,12,100),faceMat); rimRing.position.z=.04; faceGroup.add(rimRing);
  for(let i=0;i<10;i++){
    const angle=i*Math.PI/5;
    const shape=new THREE.Shape();
    shape.moveTo(.28,-.11); shape.lineTo(.38,-.105); shape.lineTo(.98,-.045); shape.lineTo(1.01,.045); shape.lineTo(.38,.105); shape.lineTo(.28,.11); shape.closePath();
    const spoke=new THREE.Mesh(new THREE.ExtrudeGeometry(shape,{depth:.11,bevelEnabled:true,bevelSegments:2,steps:1,bevelSize:.018,bevelThickness:.018}),faceMat);
    spoke.rotation.z=angle; spoke.position.z=.04; faceGroup.add(spoke);
  }
  addPart('Face',faceGroup);
  const bolts=new THREE.Group(); bolts.name='Bolts';
  for(let i=0;i<20;i++){const a=i*Math.PI/10;const b=new THREE.Mesh(new THREE.CylinderGeometry(.027,.027,.035,16),boltMat);b.rotation.x=Math.PI/2;b.position.set(Math.cos(a)*1.105,Math.sin(a)*1.105,.085);bolts.add(b);}
  addPart('Bolts',bolts);
  const cap=new THREE.Group(); cap.name='Cap';
  const capBase=new THREE.Mesh(new THREE.CylinderGeometry(.24,.24,.12,48),capMat);capBase.rotation.x=Math.PI/2;capBase.position.z=.22;cap.add(capBase);
  const capRing=new THREE.Mesh(new THREE.TorusGeometry(.18,.018,10,48),boltMat);capRing.position.z=.29;cap.add(capRing);
  const emblem=new THREE.Mesh(new THREE.CircleGeometry(.13,48),makeMaterial('#d5d7d9',.3,.5));emblem.position.z=.285;cap.add(emblem);
  addPart('Cap',cap);
  applyVisibility();
  updatePartCount();
}
function resize() {const w=viewport.clientWidth,h=viewport.clientHeight;camera.aspect=w/Math.max(h,1);camera.updateProjectionMatrix();renderer.setSize(w,h,false);}
function applyVisibility(){Object.entries(generatedParts).forEach(([name,obj])=>{const key=name==='RearBarrel'?'Barrel':name==='InnerLip'?'Lip':name;const checkbox=document.querySelector('[data-part="'+key+'"]');obj.visible=checkbox?checkbox.checked:true;});}
function updatePartCount(){const count=importedRoot?importedRoot.children.length:Object.keys(generatedParts).length;$('mesh-count').textContent=String(count).padStart(2,'0')+' COMPONENTS';}
function notify(message,state='info'){const n=$('studio-notice');n.setAttribute('state',state);n.setAttribute('description',message);}
function setStatus(text){$('render-state').textContent=text;}
function saveHistory(){const snapshot={colourKey,finishKey,activePart};history=history.slice(0,historyIndex+1);history.push(snapshot);historyIndex=history.length-1;$('undo-change').disabled=historyIndex<=0;$('redo-change').disabled=true;}
function updateSummary(){const colourLabel={graphite:'Graphite',black:'Satin Black',silver:'Silver',bronze:'Bronze',gold:'Gold'}[colourKey];const finishLabel=finishKey[0].toUpperCase()+finishKey.slice(1);$('studio-summary').textContent=currentModelName+' · '+colourLabel+' · '+finishLabel+' finish';}
function applyMaterial(){if(importedRoot){importedRoot.traverse(obj=>{if(!obj.isMesh)return;const target=obj.name.toLowerCase();if(activePart==='Face'&&!/(face|spoke|rim)/.test(target))return;if(activePart==='Barrel'&&!/barrel/.test(target))return;if(activePart==='Lip'&&!/lip/.test(target))return;if(activePart==='Bolts'&&!/(bolt|hardware)/.test(target))return;if(activePart==='Cap'&&!/(cap|center|centre)/.test(target))return;const mats=Array.isArray(obj.material)?obj.material:[obj.material];mats.forEach(m=>{if(!m)return;m.color?.set(colours[colourKey]);m.roughness=finish[finishKey].roughness;m.metalness=finish[finishKey].metalness;m.needsUpdate=true;});});}else{const face=generatedParts[activePart];if(face)face.traverse(o=>{if(!o.isMesh)return;const mats=Array.isArray(o.material)?o.material:[o.material];mats.forEach(m=>{if(m.color)m.color.set(colours[colourKey]);m.roughness=finish[finishKey].roughness;m.metalness=finish[finishKey].metalness;});});}updateSummary();saveHistory();}
function replaceModel(root,name){if(importedRoot)scene.remove(importedRoot);scene.remove(wheelRoot);importedRoot=root;root.position.set(0,0,0);scene.add(root);currentModelName=name;$('model-name').textContent=name;$('model-meta').textContent='Imported mesh · material editable';$('model-status').textContent='IMPORTED';$('viewport-label').textContent=name.toUpperCase()+' / 3D';$('parts-list').innerHTML='';let i=0;root.traverse(obj=>{if(!obj.isMesh)return;i++;const row=document.createElement('label');row.className='vw-studio__part';const check=document.createElement('input');check.type='checkbox';check.checked=true;check.addEventListener('change',()=>obj.visible=check.checked);const title=document.createElement('span');title.textContent=obj.name||'Mesh '+i;const num=document.createElement('small');num.textContent=String(i).padStart(2,'0');row.append(check,title,num);$('parts-list').append(row);});updatePartCount();const box=new THREE.Box3().setFromObject(root);const size=box.getSize(new THREE.Vector3());const center=box.getCenter(new THREE.Vector3());root.position.sub(center);const max=Math.max(size.x,size.y,size.z)||1;camera.position.set(0,max*.18,max*2.7);controls.target.set(0,0,0);controls.update();notify('Imported '+name+'. Select a mesh in the component list to toggle its visibility. Material changes are applied by mesh name where possible.','success');}
async function importFile(file){const ext=file.name.split('.').pop().toLowerCase();const url=URL.createObjectURL(file);try{let root;if(ext==='glb'||ext==='gltf'){root=await new Promise((resolve,reject)=>new GLTFLoader().load(url,g=>resolve(g.scene),undefined,reject));}else if(ext==='obj'){root=new OBJLoader().parse(await file.text());}else if(ext==='fbx'){root=new FBXLoader().parse(await file.arrayBuffer(),'');}else if(ext==='stl'){const geometry=new STLLoader().parse(await file.arrayBuffer());root=new THREE.Group();root.add(new THREE.Mesh(geometry,makeMaterial(colours[colourKey],finish[finishKey].roughness,finish[finishKey].metalness)));}else throw new Error('Unsupported file format');replaceModel(root,file.name.replace(/\.[^.]+$/,''));}catch(error){notify('Could not import model: '+error.message,'error');}finally{URL.revokeObjectURL(url);}}
function resetDemo(){if(importedRoot){scene.remove(importedRoot);importedRoot=null;}scene.add(wheelRoot);colourKey='graphite';finishKey='satin';activePart='Face';$('wheel-colour').value=colourKey;$('surface-finish').value=finishKey;$('active-component').value=activePart;$('model-name').textContent='Split 5-Spoke';$('model-meta').textContent='Procedural preview · editable';$('model-status').textContent='DEMO MODEL';$('viewport-label').textContent='SPLIT 5-SPOKE / FRONT';$('parts-list').querySelectorAll('input').forEach(i=>i.checked=true);buildDemoWheel();controls.reset();updateSummary();notify('Demo wheel restored. Import a model to work with your own mesh.');saveHistory();}
function animate(){requestAnimationFrame(animate);controls.update();renderer.render(scene,camera);}
buildDemoWheel();resize();new ResizeObserver(resize).observe(viewport);$('viewport-loading').hidden=true;animate();saveHistory();updateSummary();
$('upload-model').addEventListener('click',()=>$('model-file').click());
$('model-file').addEventListener('change',e=>{const file=e.target.files?.[0];if(file)importFile(file);e.target.value='';});
$('wheel-colour').addEventListener('change',e=>{colourKey=e.target.value||colourKey;applyMaterial();});
$('surface-finish').addEventListener('change',e=>{finishKey=e.target.value||finishKey;applyMaterial();});
$('active-component').addEventListener('change',e=>{activePart=e.target.value||'Face';});
$('parts-list').addEventListener('change',e=>{if(e.target.matches('[data-part]'))applyVisibility();});
$('show-all-parts').addEventListener('click',()=>{$('parts-list').querySelectorAll('input').forEach(i=>i.checked=true);applyVisibility();});
$('toggle-cap').addEventListener('click',()=>{if(importedRoot){const cap=importedRoot.getObjectByName('Cap')||importedRoot.getObjectByName('CenterCap')||importedRoot.getObjectByName('CentreCap');if(cap)cap.visible=false;else notify('This imported model has no separately named centre-cap mesh.');}else if(generatedParts.Cap)generatedParts.Cap.visible=false;});
$('restore-cap').addEventListener('click',()=>{if(importedRoot){const cap=importedRoot.getObjectByName('Cap')||importedRoot.getObjectByName('CenterCap')||importedRoot.getObjectByName('CentreCap');if(cap)cap.visible=true;}else if(generatedParts.Cap)generatedParts.Cap.visible=true;});
$('view-front').addEventListener('click',()=>{camera.position.set(0,0,5.8);controls.target.set(0,0,0);controls.update();$('viewport-label').textContent=currentModelName.toUpperCase()+' / FRONT';});
$('view-side').addEventListener('click',()=>{camera.position.set(5.8,0,0);controls.target.set(0,0,0);controls.update();$('viewport-label').textContent=currentModelName.toUpperCase()+' / SIDE';});
$('view-reset').addEventListener('click',()=>{camera.position.set(0,.25,5.8);controls.target.set(0,0,0);controls.update();});
$('view-fullscreen').addEventListener('click',()=>{if(document.fullscreenElement)document.exitFullscreen();else viewport.requestFullscreen?.();});
$('reset-design').addEventListener('click',resetDemo);
$('export-glb').addEventListener('click',()=>{const target=importedRoot||wheelRoot;new GLTFExporter().parse(target,result=>{const blob=new Blob([result],{type:'model/gltf-binary'});const link=document.createElement('a');link.href=URL.createObjectURL(blob);link.download='vulcanus-wheel-configuration.glb';link.click();URL.revokeObjectURL(link.href);notify('GLB export generated.','success');},error=>notify('GLB export failed: '+error.message,'error'),{binary:true});});
window.addEventListener('resize',resize);
