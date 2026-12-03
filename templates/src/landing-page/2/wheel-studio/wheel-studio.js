import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { OBJLoader } from 'three/addons/loaders/OBJLoader.js';
import { FBXLoader } from 'three/addons/loaders/FBXLoader.js';
import { STLLoader } from 'three/addons/loaders/STLLoader.js';
import { MTLLoader } from 'three/addons/loaders/MTLLoader.js';
import { GLTFExporter } from 'three/addons/exporters/GLTFExporter.js';
import './wheel-studio.css';
import { initAdvancedStudio } from './advanced-studio.js';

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
const manualComponentMap = new Map();
let importedRoot = null;
let currentModelName = 'Split 5-Spoke';
let colourKey = 'graphite';
let finishKey = 'satin';
let roughnessValue = .38;
let metalnessValue = .78;
let activePart = 'Face';
let selectedMesh = null;
let history = [];
let historyIndex = -1;
let replacedCap = null;
let originalCap = null;
let capLogoTexture = null;
let capLogoDecal = null;
let capScaleFactor = 1;
let capRotationDegrees = 0;
const textureMapKeys = ['map', 'roughnessMap', 'metalnessMap', 'normalMap'];

const colours = {graphite:'#34383d',black:'#101113',silver:'#c3c7ca',bronze:'#98704b',gold:'#b99a50',custom:'#34383d'};
const finish = {satin:{roughness:.38,metalness:.78},gloss:{roughness:.12,metalness:.72},matte:{roughness:.82,metalness:.24},brushed:{roughness:.29,metalness:.9},polished:{roughness:.08,metalness:.96}};
const makeMaterial = (color, roughness=.35, metalness=.75) => new THREE.MeshStandardMaterial({color,roughness,metalness});
function addPart(name, object) { object.name=name; generatedParts[name]=object; wheelRoot.add(object); return object; }
function buildDemoWheel() {
  Object.values(generatedParts).forEach(o=>wheelRoot.remove(o)); Object.keys(generatedParts).forEach(k=>delete generatedParts[k]);
  const faceMat=makeMaterial(colours[colourKey],roughnessValue,metalnessValue);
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
  const emblem=new THREE.Mesh(new THREE.CircleGeometry(.13,48),makeMaterial('#d5d7d9',.3,.5));emblem.name='CapLogoSurface';emblem.position.z=.285;cap.add(emblem);
  addPart('Cap',cap);
  applyVisibility();
  updatePartCount();
}
function resize() {const w=viewport.clientWidth,h=viewport.clientHeight;camera.aspect=w/Math.max(h,1);camera.updateProjectionMatrix();renderer.setSize(w,h,false);}
function applyVisibility(){if(importedRoot){importedRoot.traverse(obj=>{if(!obj.isMesh)return;const checkbox=document.querySelector('[data-mesh-uuid="'+obj.uuid+'"]');if(checkbox)obj.visible=checkbox.checked;});return;}Object.entries(generatedParts).forEach(([name,obj])=>{const key=name==='RearBarrel'?'Barrel':name==='InnerLip'?'Lip':name;const checkbox=document.querySelector('[data-part="'+key+'"]');obj.visible=checkbox?checkbox.checked:true;});}
function updatePartCount(){let count=0;if(importedRoot)importedRoot.traverse(o=>{if(o.isMesh)count++;});else count=Object.keys(generatedParts).length;$('mesh-count').textContent=String(count).padStart(2,'0')+' COMPONENTS';}
function notify(message,state='info'){const n=$('studio-notice');n.setAttribute('state',state);n.setAttribute('description',message);}
function setStatus(text){$('render-state').textContent=text;}
function updateHistoryButtons(){$('undo-change').disabled=historyIndex<=0;$('redo-change').disabled=historyIndex>=history.length-1;}
function captureMaterials(){const values={};const root=importedRoot||wheelRoot;root.traverse(o=>{if(!o.isMesh)return;values[o.uuid]=(Array.isArray(o.material)?o.material:[o.material]).map(m=>m?{color:m.color?.getHexString(),roughness:m.roughness,metalness:m.metalness,opacity:m.opacity,transparent:m.transparent,maps:Object.fromEntries(textureMapKeys.map(k=>[k,m[k]||null]))}:null);});return values;}
function historySignature(snapshot){return JSON.stringify({...snapshot,materials:Object.fromEntries(Object.entries(snapshot.materials).map(([id,list])=>[id,list.map(m=>m&&({...m,maps:Object.fromEntries(Object.entries(m.maps||{}).map(([key,value])=>[key,value?.uuid||null]))}))]))});}
function saveHistory(){const root=importedRoot||wheelRoot;const visibility={},transforms={};root.traverse(o=>{visibility[o.uuid]=o.visible;transforms[o.uuid]={position:o.position.toArray(),rotation:o.rotation.toArray(),scale:o.scale.toArray()};});const snapshot={colourKey,finishKey,activePart,selectedMeshId:selectedMesh?.uuid||null,roughnessValue,metalnessValue,customColour:colours.custom,materials:captureMaterials(),visibility,transforms,componentAssignments:Object.fromEntries(manualComponentMap)};const last=history[historyIndex];if(last&&historySignature(last)===historySignature(snapshot))return;history=history.slice(0,historyIndex+1);history.push(snapshot);historyIndex=history.length-1;updateHistoryButtons();}
function restoreHistory(index){const item=history[index];if(!item)return;historyIndex=index;colourKey=item.colourKey;finishKey=item.finishKey;activePart=item.activePart;manualComponentMap.clear();Object.entries(item.componentAssignments||{}).forEach(([id,role])=>manualComponentMap.set(id,role));selectedMesh=null;const findSelected=(root)=>{let found=null;root.traverse(o=>{if(o.uuid===item.selectedMeshId)found=o;});return found;};selectedMesh=(importedRoot||wheelRoot)?findSelected(importedRoot||wheelRoot):null;roughnessValue=item.roughnessValue;metalnessValue=item.metalnessValue;if(item.customColour)colours.custom=item.customColour;$('custom-colour').value=colours.custom;$('wheel-colour').value=['graphite','black','silver','bronze','gold'].includes(colourKey)?colourKey:'graphite';$('surface-finish').value=finishKey;$('roughness-control').value=roughnessValue;$('metalness-control').value=metalnessValue;$('active-component').value=activePart;const root=importedRoot||wheelRoot;root.traverse(o=>{if(!o.isMesh)return;const saved=item.materials[o.uuid];if(!saved)return;(Array.isArray(o.material)?o.material:[o.material]).forEach((m,i)=>{const v=saved[i];if(!m||!v)return;if(v.color&&m.color)m.color.set('#'+v.color);if(v.roughness!==undefined)m.roughness=v.roughness;if(v.metalness!==undefined)m.metalness=v.metalness;if(v.opacity!==undefined)m.opacity=v.opacity;if(v.transparent!==undefined)m.transparent=v.transparent;for(const key of textureMapKeys){if(v.maps&&key in v.maps)m[key]=v.maps[key];}m.needsUpdate=true;});});root.traverse(o=>{if(item.visibility&&o.uuid in item.visibility){o.visible=item.visibility[o.uuid];const checkbox=document.querySelector('[data-mesh-uuid="'+o.uuid+'"]');if(checkbox){checkbox.checked=o.visible;const role=checkbox.closest('.vw-studio__part')?.querySelector('.vw-studio__mesh-role');if(role)role.value=classifyMesh(o,root);}}const t=item.transforms?.[o.uuid];if(t){o.position.fromArray(t.position);o.rotation.fromArray(t.rotation);o.scale.fromArray(t.scale);}});updateSummary();updateHistoryButtons();}
function updateSummary(){const colourLabel={graphite:'Graphite',black:'Satin Black',silver:'Silver',bronze:'Bronze',gold:'Gold',custom:'Custom '+colours.custom}[colourKey];const finishLabel=finishKey[0].toUpperCase()+finishKey.slice(1);$('studio-summary').textContent=currentModelName+' · '+colourLabel+' · '+finishLabel+' finish';}
function classifyMesh(obj,root){if(manualComponentMap.has(obj.uuid))return manualComponentMap.get(obj.uuid);const n=(obj.name||'').toLowerCase();if(/(center.?cap|centre.?cap|hub.?cap|\bcap\b)/.test(n))return 'Cap';if(/(bolt|lug|hardware|screw)/.test(n))return 'Bolts';if(/(barrel|inner.?drum)/.test(n))return 'Barrel';if(/(lip|rim.?edge)/.test(n))return 'Lip';if(/(spoke|face|disc|wheel.?center)/.test(n))return 'Face';const b=new THREE.Box3().setFromObject(obj),s=b.getSize(new THREE.Vector3()),c=b.getCenter(new THREE.Vector3()),wheelBox=new THREE.Box3().setFromObject(root),ws=wheelBox.getSize(new THREE.Vector3()),radius=Math.max(ws.x,ws.y)*.5,radial=Math.hypot(c.x-wheelBox.getCenter(new THREE.Vector3()).x,c.y-wheelBox.getCenter(new THREE.Vector3()).y);if(radial<radius*.22&&Math.max(s.x,s.y)<radius*.55&&s.z<radius*.5)return 'Cap';return 'Other';}
function eachMaterial(mesh,fn){const mats=Array.isArray(mesh.material)?mesh.material:[mesh.material];mats.forEach(m=>m&&fn(m));}
function targetMeshes(){
  const root=importedRoot||wheelRoot, targets=[];
  if(selectedMesh) return [selectedMesh];
  if(importedRoot){root.traverse(o=>{if(o.isMesh&&classifyMesh(o,root)===activePart)targets.push(o);});}
  else {const part=generatedParts[activePart];if(part)part.traverse(o=>{if(o.isMesh)targets.push(o);});}
  return targets;
}
function isolateTargetMaterials(meshes){
  const root=importedRoot||wheelRoot, counts=new Map();
  root.traverse(o=>{if(!o.isMesh)return;const mats=Array.isArray(o.material)?o.material:[o.material];for(const m of new Set(mats.filter(Boolean)))counts.set(m,(counts.get(m)||0)+1);});
  meshes.forEach(mesh=>{
    const wasArray=Array.isArray(mesh.material), mats=wasArray?mesh.material:[mesh.material];
    const next=mats.map(m=>{
      if(!m)return m;
      const isolated=(counts.get(m)||0)>1?m.clone():m;
      if(isolated.isMeshStandardMaterial)return isolated;
      const pbr=new THREE.MeshStandardMaterial({
        name:isolated.name||'',color:isolated.color||0xffffff,map:isolated.map||null,
        normalMap:isolated.normalMap||null,alphaMap:isolated.alphaMap||null,aoMap:isolated.aoMap||null,
        emissive:isolated.emissive||0x000000,transparent:isolated.transparent,opacity:isolated.opacity,
        side:isolated.side,roughness:isolated.roughness??.5,metalness:isolated.metalness??0
      });
      pbr.roughnessMap=isolated.roughnessMap||null;pbr.metalnessMap=isolated.metalnessMap||null;
      isolated.dispose();
      return pbr;
    });
    mesh.material=wasArray?next:next[0];
  });
}
function applyTextureFile(file){
  const mapKey=$('texture-map-type').value||'map';
  if(!textureMapKeys.includes(mapKey)){notify('Unsupported texture map type.','warning');return;}
  const url=URL.createObjectURL(file);
  new THREE.TextureLoader().load(url,texture=>{
    URL.revokeObjectURL(url);
    texture.colorSpace=mapKey==='map'?THREE.SRGBColorSpace:THREE.NoColorSpace;
    texture.wrapS=texture.wrapT=THREE.RepeatWrapping;
    const meshes=targetMeshes();
    if(!meshes.length){texture.dispose();notify('No target meshes found for '+activePart+'.','warning');return;}
    isolateTargetMaterials(meshes);
    const previous=new Set();meshes.forEach(mesh=>eachMaterial(mesh,material=>{if(material[mapKey])previous.add(material[mapKey]);material[mapKey]=texture;material.needsUpdate=true;}));
    previous.forEach(disposeTextureIfUnused);saveHistory();
    notify(mapKey+' applied to '+meshes.length+' mesh(es).','success');
  },undefined,error=>{URL.revokeObjectURL(url);notify('Texture could not be loaded: '+error.message,'error');});
}
function disposeTextureIfUnused(texture){if(!texture)return;let used=false;(importedRoot||wheelRoot).traverse(o=>{if(!o.isMesh)return;eachMaterial(o,m=>textureMapKeys.forEach(key=>{if(m[key]===texture)used=true;}));});if(!used)texture.dispose();}
function clearTextureMap(){
  const mapKey=$('texture-map-type').value||'map', meshes=targetMeshes();
  if(!meshes.length){notify('No target meshes found for '+activePart+'.','warning');return;}
  isolateTargetMaterials(meshes);
  const previous=new Set();meshes.forEach(mesh=>eachMaterial(mesh,material=>{if(material[mapKey])previous.add(material[mapKey]);material[mapKey]=null;material.needsUpdate=true;}));previous.forEach(disposeTextureIfUnused);saveHistory();
  notify(mapKey+' cleared from '+meshes.length+' mesh(es).');
}
function downloadBlob(blob,filename){
  const url=URL.createObjectURL(blob),link=document.createElement('a');
  link.href=url;link.download=filename;link.click();
  window.setTimeout(()=>URL.revokeObjectURL(url),1000);
}
function exportConfiguration(){
  const root=importedRoot||wheelRoot, box=new THREE.Box3().setFromObject(root), size=box.getSize(new THREE.Vector3());
  const meshes=[];
  root.traverse(o=>{
    if(!o.isMesh)return;
    const materials=(Array.isArray(o.material)?o.material:[o.material]).map(m=>m?{
      name:m.name||'',color:m.color?'#'+m.color.getHexString():null,roughness:m.roughness??null,
      metalness:m.metalness??null,maps:Object.fromEntries(textureMapKeys.map(k=>[k,Boolean(m[k])]))
    }:null);
    meshes.push({name:o.name||'Unnamed mesh',uuid:o.uuid,component:importedRoot?classifyMesh(o,root):o.parent?.name||'Other',visible:o.visible,materials});
  });
  const config={schema:'vulcanus-wheel-studio/v1',createdAt:new Date().toISOString(),model:{name:currentModelName,source:importedRoot?.userData?.parametric?'parametric-concept':importedRoot?'imported':'procedural-demo',parametric:importedRoot?.userData?.parametric||null,dimensions:{x:+size.x.toFixed(5),y:+size.y.toFixed(5),z:+size.z.toFixed(5)}},appearance:{colourPreset:colourKey,customColour:colours.custom,finish:finishKey,roughness:roughnessValue,metalness:metalnessValue,targetComponent:activePart,selectedMesh:selectedMesh?.name||null},centreCap:{replaced:Boolean(replacedCap),logoApplied:Boolean(capLogoTexture)},meshes};
  downloadBlob(new Blob([JSON.stringify(config,null,2)],{type:'application/json'}),'vulcanus-wheel-configuration.json');
  notify('Configuration JSON exported. Texture image files are referenced by presence only; use GLB to package supported texture assets.','success');
}
function applyMaterial(record=true){const matches=targetMeshes();if(!matches.length){if(importedRoot)notify('No imported meshes were identified for '+activePart+'. Rename the mesh or edit its material in the source model.','warning');return;}isolateTargetMaterials(matches);matches.forEach(obj=>eachMaterial(obj,m=>{m.color?.set(colours[colourKey]);m.roughness=roughnessValue;m.metalness=metalnessValue;m.needsUpdate=true;}));updateSummary();if(record)saveHistory();}
function disposeObjectTree(root){if(!root)return;const geometries=new Set(),materials=new Set(),textures=new Set();root.traverse(o=>{if(o.geometry)geometries.add(o.geometry);if(o.isMesh)eachMaterial(o,m=>{materials.add(m);textureMapKeys.concat(['emissiveMap','aoMap','alphaMap','envMap']).forEach(key=>{if(m[key])textures.add(m[key]);});});});geometries.forEach(g=>g.dispose());textures.forEach(t=>t.dispose());materials.forEach(m=>m.dispose());}
function replaceModel(root,name){manualComponentMap.clear();if(importedRoot){clearCapLogo();scene.remove(importedRoot);disposeObjectTree(importedRoot);replacedCap=null;originalCap=null;}scene.remove(wheelRoot);importedRoot=root;root.position.set(0,0,0);scene.add(root);currentModelName=name;selectedMesh=null;history=[];historyIndex=-1;$('model-name').textContent=name;$('model-meta').textContent='Imported mesh · auto-classified';$('model-status').textContent='IMPORTED';$('viewport-label').textContent=name.toUpperCase()+' / 3D';$('parts-list').innerHTML='';let i=0;root.traverse(obj=>{if(!obj.isMesh)return;i++;const row=document.createElement('div');row.className='vw-studio__part';const check=document.createElement('input');check.type='checkbox';check.checked=true;check.dataset.meshUuid=obj.uuid;check.addEventListener('change',()=>{obj.visible=check.checked;saveHistory();});const title=document.createElement('span');title.textContent=obj.name||'Mesh '+i;title.title='Select this mesh for individual material editing';title.addEventListener('click',()=>{selectedMesh=obj;activePart=classifyMesh(obj,root);$('active-component').value=activePart;notify('Selected mesh: '+(obj.name||'Mesh '+i)+'. Material changes will target this mesh only.','info');});const assign=document.createElement('select');assign.className='vw-studio__mesh-role';assign.setAttribute('aria-label','Assign component');['Face','Barrel','Lip','Bolts','Cap','Other'].forEach(role=>{const option=document.createElement('option');option.value=role;option.textContent=role;assign.append(option);});assign.value=classifyMesh(obj,root);assign.addEventListener('change',()=>{manualComponentMap.set(obj.uuid,assign.value);saveHistory();if(selectedMesh===obj)activePart=assign.value;$('active-component').value=activePart;notify((obj.name||'Mesh')+' assigned to '+assign.value+'.','success');});const num=document.createElement('small');num.textContent=classifyMesh(obj,root).toUpperCase();row.append(check,title,assign,num);$('parts-list').append(row);});const box=new THREE.Box3().setFromObject(root);const size=box.getSize(new THREE.Vector3());const center=box.getCenter(new THREE.Vector3());root.position.sub(center);const max=Math.max(size.x,size.y,size.z)||1;camera.position.set(0,max*.18,max*2.7);controls.target.set(0,0,0);controls.update();updatePartCount();saveHistory();notify('Imported '+name+'. Meshes have been classified by name and geometry; classifications are heuristic and may need source-model cleanup.','success');}
async function parseModelFile(file, companionFiles=[]){
  const files=[file,...companionFiles.filter(item=>item!==file)], urls=new Map(), manager=new THREE.LoadingManager();
  files.forEach(item=>{const url=URL.createObjectURL(item);urls.set(item.name.toLowerCase(),url);urls.set(item.webkitRelativePath?.toLowerCase()||item.name.toLowerCase(),url);});
  const release=()=>{for(const url of new Set(urls.values()))URL.revokeObjectURL(url);};
  manager.setURLModifier(url=>{const clean=decodeURIComponent(url).replace(/\\\\/g,'/').toLowerCase();const base=clean.split('/').pop();return urls.get(clean)||urls.get(base)||url;});
  manager.onLoad=release; manager.onError=release;
  const mainUrl=urls.get(file.name.toLowerCase()),ext=file.name.split('.').pop().toLowerCase();
  try{
    if(ext==='glb'||ext==='gltf')return await new Promise((resolve,reject)=>new GLTFLoader(manager).load(mainUrl,g=>resolve(g.scene),undefined,reject));
    if(ext==='obj'){
      const mtlFile=files.find(item=>item.name.toLowerCase().endsWith('.mtl'));
      const loader=new OBJLoader(manager);
      if(mtlFile){const materials=new MTLLoader(manager).parse(await mtlFile.text(),'');materials.preload();loader.setMaterials(materials);}
      return loader.parse(await file.text());
    }
    if(ext==='fbx')return new FBXLoader(manager).parse(await file.arrayBuffer(),'');
    if(ext==='stl'){const geometry=new STLLoader(manager).parse(await file.arrayBuffer()),group=new THREE.Group();geometry.computeVertexNormals();group.add(new THREE.Mesh(geometry,makeMaterial(colours[colourKey],roughnessValue,metalnessValue)));return group;}
    throw new Error('Unsupported file format');
  }catch(error){release();throw error;}
}
async function importFile(file, companionFiles=[]){try{const root=await parseModelFile(file, companionFiles);replaceModel(root,file.name.replace(/\.[^.]+$/,''));}catch(error){notify('Could not import model: '+error.message,'error');}}
function findCapObject(){if(!importedRoot)return generatedParts.Cap;let named=null;importedRoot.traverse(o=>{if(!named&&o.isMesh&&/(center.?cap|centre.?cap|hub.?cap|^cap$)/i.test(o.name))named=o;});if(named)return named;const candidates=[];importedRoot.traverse(o=>{if(o.isMesh&&classifyMesh(o,importedRoot)==='Cap')candidates.push(o);});return candidates.sort((a,b)=>new THREE.Box3().setFromObject(a).getSize(new THREE.Vector3()).length()-new THREE.Box3().setFromObject(b).getSize(new THREE.Vector3()).length())[0]||null;}
function capBounds(){const cap=findCapObject();if(!cap)return null;return new THREE.Box3().setFromObject(cap);}
async function replaceCentreCap(file){
  try{
    const anchor=findCapObject(),bounds=anchor?new THREE.Box3().setFromObject(anchor):null;
    if(!anchor||!bounds){notify('A separate centre-cap mesh could not be detected. Use a model with an independently named cap mesh.','warning');return;}
    const source=await parseModelFile(file),sourceBounds=new THREE.Box3().setFromObject(source);
    const sourceSize=sourceBounds.getSize(new THREE.Vector3()),targetSize=bounds.getSize(new THREE.Vector3());
    const scale=Math.min(targetSize.x/Math.max(sourceSize.x,1e-5),targetSize.y/Math.max(sourceSize.y,1e-5),targetSize.z/Math.max(sourceSize.z,1e-5));
    const sourceCenter=sourceBounds.getCenter(new THREE.Vector3()),targetCenter=bounds.getCenter(new THREE.Vector3());
    source.position.sub(sourceCenter);
    const mount=new THREE.Group();mount.name='VulcanusCentreCapReplacement';mount.add(source);
    mount.userData.fitScale=scale;mount.scale.setScalar(scale);
    const localCenter=importedRoot?importedRoot.worldToLocal(targetCenter.clone()):targetCenter.clone();
    mount.position.copy(localCenter);
    mount.quaternion.copy(anchor.getWorldQuaternion(new THREE.Quaternion()));
    if(replacedCap){replacedCap.parent?.remove(replacedCap);disposeObjectTree(replacedCap);}
    anchor.visible=false;(importedRoot||wheelRoot).add(mount);
    replacedCap=mount;originalCap=anchor;capScaleFactor=1;capRotationDegrees=0;
    $('cap-scale').value=1;$('cap-rotation').value=0;
    updateCapMount();
    notify('Centre cap replaced. Adjust scale and rotation to align the new cap with the wheel face.','success');
  }catch(error){notify('Centre cap replacement failed: '+error.message,'error');}
}
function updateCapMount(){
  if(!replacedCap)return;
  replacedCap.scale.setScalar((replacedCap.userData.fitScale||1)*capScaleFactor);
  replacedCap.rotation.z=THREE.MathUtils.degToRad(capRotationDegrees);
}
function uploadCapLogo(file){const reader=new FileReader();reader.onload=()=>{new THREE.TextureLoader().load(reader.result,texture=>{if(capLogoTexture)capLogoTexture.dispose();capLogoTexture=texture;texture.colorSpace=THREE.SRGBColorSpace;const cap=replacedCap||findCapObject();if(!cap){notify('No centre cap detected for logo placement.','warning');return;}if(!importedRoot){let surface=null;cap.traverse(o=>{if(o.isMesh&&o.name==='CapLogoSurface')surface=o;});if(surface)eachMaterial(surface,m=>{m.map=texture;m.color.set('#ffffff');m.needsUpdate=true;});}else{if(capLogoDecal)cap.parent?.remove(capLogoDecal);const b=new THREE.Box3().setFromObject(cap),s=b.getSize(new THREE.Vector3()),c=b.getCenter(new THREE.Vector3()),radius=Math.max(.01,Math.min(s.x,s.y)*.36);const material=new THREE.MeshBasicMaterial({map:texture,transparent:true,alphaTest:.04,side:THREE.DoubleSide,depthWrite:false});capLogoDecal=new THREE.Mesh(new THREE.CircleGeometry(radius,64),material);const decalPosition=new THREE.Vector3(c.x,c.y,b.max.z+.002);if(importedRoot)importedRoot.worldToLocal(decalPosition);capLogoDecal.position.copy(decalPosition);(importedRoot||wheelRoot).add(capLogoDecal);}notify('Centre cap logo applied as a visual texture.','success');});};reader.readAsDataURL(file);}
function clearCapLogo(){if(capLogoDecal){capLogoDecal.parent?.remove(capLogoDecal);capLogoDecal.geometry.dispose();capLogoDecal.material.map?.dispose();capLogoDecal.material.dispose();capLogoDecal=null;}if(capLogoTexture){capLogoTexture.dispose();capLogoTexture=null;}const cap=replacedCap||findCapObject();if(cap)cap.traverse(o=>{if(o.isMesh&&o.name==='CapLogoSurface')eachMaterial(o,m=>{m.map=null;m.color.set('#d5d7d9');m.needsUpdate=true;});});notify('Centre cap logo cleared.');}
function resetDemo(){if(importedRoot){scene.remove(importedRoot);disposeObjectTree(importedRoot);importedRoot=null;}replacedCap=null;originalCap=null;clearCapLogo();scene.add(wheelRoot);colourKey='graphite';finishKey='satin';roughnessValue=.38;metalnessValue=.78;activePart='Face';selectedMesh=null;$('wheel-colour').value=colourKey;$('surface-finish').value=finishKey;$('active-component').value=activePart;$('model-name').textContent='Split 5-Spoke';$('model-meta').textContent='Procedural preview · editable';$('model-status').textContent='DEMO MODEL';$('viewport-label').textContent='SPLIT 5-SPOKE / FRONT';$('parts-list').querySelectorAll('input').forEach(i=>i.checked=true);buildDemoWheel();controls.reset();updateSummary();notify('Demo wheel restored. Import a model to work with your own mesh.');saveHistory();}
function animate(){requestAnimationFrame(animate);controls.update();renderer.render(scene,camera);}
buildDemoWheel();resize();new ResizeObserver(resize).observe(viewport);$('viewport-loading').hidden=true;animate();saveHistory();updateSummary();
$('upload-model').addEventListener('click',()=>$('model-file').click());
$('model-file').addEventListener('change',e=>{const files=Array.from(e.target.files||[]),file=files.find(item=>/\.(glb|gltf|obj|fbx|stl)$/i.test(item.name));if(file)importFile(file,files);e.target.value='';});
$('wheel-colour').addEventListener('change',e=>{colourKey=e.target.value||colourKey;applyMaterial();});
$('custom-colour').addEventListener('change',e=>{const value=String(e.target.value||'').trim();if(!/^#[0-9a-fA-F]{6}$/.test(value)){notify('Enter a valid six-digit HEX colour, for example #34383d.','warning');e.target.value=colours.custom;return;}colours.custom=value.toLowerCase();colourKey='custom';applyMaterial();});
$('surface-finish').addEventListener('change',e=>{finishKey=e.target.value||finishKey;roughnessValue=finish[finishKey].roughness;metalnessValue=finish[finishKey].metalness;$('roughness-control').value=roughnessValue;$('metalness-control').value=metalnessValue;applyMaterial();});
$('roughness-control').addEventListener('change',e=>{roughnessValue=Math.max(0,Math.min(1,Number(e.target.value)));applyMaterial();});
$('metalness-control').addEventListener('change',e=>{metalnessValue=Math.max(0,Math.min(1,Number(e.target.value)));applyMaterial();});
$('active-component').addEventListener('change',e=>{activePart=e.target.value||'Face';selectedMesh=null;saveHistory();});
$('parts-list').addEventListener('change',e=>{if(e.target.matches('[data-part]')){applyVisibility();saveHistory();}});
$('show-all-parts').addEventListener('click',()=>{$('parts-list').querySelectorAll('input').forEach(i=>i.checked=true);applyVisibility();saveHistory();});
$('toggle-cap').addEventListener('click',()=>{const cap=findCapObject();if(cap){cap.visible=false;saveHistory();notify('Centre cap hidden.');}else notify('A separate centre-cap mesh could not be detected.','warning');});
$('restore-cap').addEventListener('click',()=>{const cap=originalCap||findCapObject();if(cap)cap.visible=true;if(replacedCap){replacedCap.parent?.remove(replacedCap);disposeObjectTree(replacedCap);replacedCap=null;}saveHistory();notify(cap?'Centre cap restored.':'No centre cap mesh detected.');});
$('replace-cap').addEventListener('click',()=>$('cap-file').click());
$('cap-scale').addEventListener('change',e=>{capScaleFactor=Math.max(.5,Math.min(1.5,Number(e.target.value)||1));updateCapMount();saveHistory();});
$('cap-rotation').addEventListener('change',e=>{capRotationDegrees=Math.max(-180,Math.min(180,Number(e.target.value)||0));updateCapMount();saveHistory();});
$('cap-file').addEventListener('change',e=>{const file=e.target.files?.[0];if(file)replaceCentreCap(file);e.target.value='';});
$('upload-cap-logo').addEventListener('click',()=>$('cap-logo-file').click());
$('cap-logo-file').addEventListener('change',e=>{const file=e.target.files?.[0];if(file)uploadCapLogo(file);e.target.value='';});
$('clear-cap-logo').addEventListener('click',clearCapLogo);
$('view-front').addEventListener('click',()=>{camera.position.set(0,0,5.8);controls.target.set(0,0,0);controls.update();$('viewport-label').textContent=currentModelName.toUpperCase()+' / FRONT';});
$('view-side').addEventListener('click',()=>{camera.position.set(5.8,0,0);controls.target.set(0,0,0);controls.update();$('viewport-label').textContent=currentModelName.toUpperCase()+' / SIDE';});
$('view-reset').addEventListener('click',()=>{camera.position.set(0,.25,5.8);controls.target.set(0,0,0);controls.update();});
$('view-fullscreen').addEventListener('click',()=>{if(document.fullscreenElement)document.exitFullscreen();else viewport.requestFullscreen?.();});
$('reset-design').addEventListener('click',resetDemo);
$('undo-change').addEventListener('click',()=>{if(historyIndex>0)restoreHistory(historyIndex-1);});
$('redo-change').addEventListener('click',()=>{if(historyIndex<history.length-1)restoreHistory(historyIndex+1);});
$('export-glb').addEventListener('click',()=>{const target=importedRoot||wheelRoot;new GLTFExporter().parse(target,result=>{const blob=new Blob([result],{type:'model/gltf-binary'});const link=document.createElement('a');link.href=URL.createObjectURL(blob);link.download='vulcanus-wheel-configuration.glb';link.click();window.setTimeout(()=>URL.revokeObjectURL(link.href),1000);notify('GLB export generated.','success');},error=>notify('GLB export failed: '+error.message,'error'),{binary:true});});
$('upload-texture').addEventListener('click',()=>$('texture-file').click());
$('texture-file').addEventListener('change',e=>{const file=e.target.files?.[0];if(file)applyTextureFile(file);e.target.value='';});
$('clear-texture').addEventListener('click',clearTextureMap);
$('export-config').addEventListener('click',exportConfiguration);
window.addEventListener('resize',resize);
window.addEventListener('vulcanus:material-preset', event => {
  const preset=event.detail||{}; if(!/^#[0-9a-f]{6}$/i.test(preset.color||''))return;
  colours.custom=preset.color; colourKey='custom'; roughnessValue=Math.max(0,Math.min(1,Number(preset.roughness)||.3)); metalnessValue=Math.max(0,Math.min(1,Number(preset.metalness)||.8));
  $('custom-colour').value=colours.custom; $('roughness-control').value=roughnessValue; $('metalness-control').value=metalnessValue; applyMaterial(); notify((preset.label||'Material preset')+' applied to '+activePart+'.','success');
});
window.addEventListener('vulcanus:render-settings', event => {
  const settings=event.detail||{}; renderer.toneMappingExposure=Math.max(.5,Math.min(2,Number(settings.exposure)||1.15)); renderer.setPixelRatio(Math.min(devicePixelRatio,settings.quality==='high'?2:1)); resize(); notify('Viewport render settings updated.','success');
});
window.addEventListener('vulcanus:restore-project', event => {
  const appearance=event.detail||{}; if(appearance.colourKey)colourKey=appearance.colourKey; if(appearance.finishKey)finishKey=appearance.finishKey;
  if(Number.isFinite(appearance.roughnessValue))roughnessValue=appearance.roughnessValue; if(Number.isFinite(appearance.metalnessValue))metalnessValue=appearance.metalnessValue;
  $('surface-finish').value=finishKey; $('roughness-control').value=roughnessValue; $('metalness-control').value=metalnessValue; applyMaterial();
});
window.addEventListener('vulcanus:load-wheel-model', async event => {
  const model = event.detail || {};
  if (!model.modelUrl || !model.model) return;
  $('model-status').textContent = 'LOADING MODEL';
  try {
    const gltf = await new GLTFLoader().loadAsync(model.modelUrl);
    replaceModel(gltf.scene, model.brand + ' ' + model.model);
    $('model-status').textContent = 'R2 LIBRARY';
    $('model-meta').textContent = [model.construction, model.design].filter(Boolean).join(' · ') || 'Cloud model · editable';
    $('viewport-label').textContent = (model.brand + ' ' + model.model).toUpperCase() + ' / FRONT';
    $('viewport').scrollIntoView({ behavior: 'smooth', block: 'center' });
    notify(model.brand + ' ' + model.model + ' loaded from the Vulcanus model library.', 'success');
  } catch (error) {
    $('model-status').textContent = 'LOAD FAILED';
    notify('Could not load this R2 model: ' + error.message, 'error');
  }
});

initAdvancedStudio({
  replaceModel,
  notify,
  getState: () => ({ appearance: { colourKey, finishKey, roughnessValue, metalnessValue }, model: { name: currentModelName, source: importedRoot?.userData?.parametric ? 'parametric-concept' : importedRoot ? 'imported' : 'procedural-demo' } }),
});
