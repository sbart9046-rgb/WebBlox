/* WebBlox Offline Studio: previews reuse the exact shipped Character/R6 rig. */
(function(){
'use strict';
const KEY='WebBloxOfflineStudioV1';
const read=()=>{try{return JSON.parse(localStorage.getItem(KEY)||'{"outfits":[],"emotes":[],"profilePicture":null}')}catch(_){return {outfits:[],emotes:[],profilePicture:null}}};
const write=s=>{try{localStorage.setItem(KEY,JSON.stringify(s));return true}catch(_){alert('Browser storage is full. Use a smaller picture.');return false}};
const el=(tag,props,parent)=>{const n=document.createElement(tag);Object.assign(n,props||{});if(parent)parent.appendChild(n);return n};
const css=el('style');css.textContent=`
#offlineStudioBtn{margin:12px 0;padding:8px 13px;border:1px solid #7b9ab8;background:linear-gradient(#fff,#dce8f4);color:#244665;cursor:pointer;font-weight:bold}
#offlineStudio{position:fixed;inset:0;z-index:180;display:none;overflow:auto;background:rgba(15,34,54,.82);color:#172b40;font:13px 'Comic Sans MS','Segoe UI',sans-serif}
#offlineStudio .window{max-width:980px;margin:3vh auto;background:linear-gradient(#fff,#e7eef6);border:1px solid #829bb4;padding:15px;box-shadow:0 7px 26px #0008}
#offlineStudio .head{display:flex;align-items:center;justify-content:space-between;border-bottom:1px solid #b9c9d8;padding-bottom:8px}
#offlineStudio h2{margin:0;color:#244c70}#offlineStudio h3{margin:3px 0 8px;color:#315b80}
#offlineStudio .tabs{display:flex;gap:5px;flex-wrap:wrap;margin:12px 0}
#offlineStudio button{padding:6px 10px;border:1px solid #9db0c3;background:linear-gradient(#fff,#e5edf5);color:#24415e;cursor:pointer;font:inherit}
#offlineStudio button:hover,#offlineStudio button.active{background:linear-gradient(#eaf4ff,#cbdff2);border-color:#6388ac}
#offlineStudio .pane{display:none}.pane.active{display:block}
#offlineStudio .layout{display:grid;grid-template-columns:minmax(260px,1fr) minmax(250px,1fr);gap:12px}
#offlineStudio .panel{background:#fff;border:1px solid #bdcbd8;padding:10px;min-width:0}
#offlineStudio .preview{width:100%;height:340px;display:block;background:linear-gradient(#dce8f3,#9eb5cb);border:1px solid #829bb4}
#offlineStudio .muted{font-size:11px;color:#5a7188}#offlineStudio .row{display:flex;gap:7px;align-items:center;flex-wrap:wrap;margin:7px 0}
#offlineStudio input[type=text]{padding:6px;border:1px solid #aabaca;max-width:100%}
#offlineStudio input[type=range]{width:100%}#offlineStudio .frames{display:flex;gap:5px;flex-wrap:wrap;margin:8px 0}
#offlineStudio .pfp{width:82px;height:82px;object-fit:cover;border:2px solid #9ab0c6;background:#e8eef4}
#offlineStudio .swatch{width:18px;height:18px;border:1px solid #687d91;display:inline-block;vertical-align:middle}
@media(max-width:680px){#offlineStudio .window{margin:0;min-height:100%;box-sizing:border-box}#offlineStudio .layout{grid-template-columns:1fr}#offlineStudio .preview{height:300px}}
`;document.head.appendChild(css);
const button=el('button',{id:'offlineStudioBtn',textContent:'Open 3D Avatar & Emote Studio'},document.querySelector('.avatarCfg'));
const overlay=el('div',{id:'offlineStudio'},document.body),win=el('div',{className:'window'},overlay),head=el('div',{className:'head'},win);
el('h2',{textContent:'WebBlox Studio'},head);const close=el('button',{textContent:'Close'},head);close.onclick=()=>overlay.style.display='none';
el('p',{className:'muted',textContent:'Offline prototype · previews use the original character.rbxm player model · saved only in this browser.'},win);
const tabs=el('div',{className:'tabs'},win),body=el('div',{},win);
const names=['Avatar Editor','Emote Studio','Profile','My Creations'],panes={};
names.forEach((name,i)=>{const b=el('button',{textContent:name},tabs),p=el('div',{className:'pane'+(i===0?' active':'')},body);panes[name]=p;b.onclick=()=>{tabs.querySelectorAll('button').forEach(x=>x.classList.remove('active'));Object.values(panes).forEach(x=>x.classList.remove('active'));b.classList.add('active');p.classList.add('active');if(name==='Avatar Editor'||name==='Emote Studio')ensurePreview()};if(i===0)b.classList.add('active')});
let scene=null,camera=null,renderer=null,rig=null,previewReady=null,raf=0,previewCanvas=null;
function makePreview(parent){if(renderer){if(previewCanvas.parentNode!==parent)parent.appendChild(previewCanvas);return}
 previewCanvas=el('canvas',{className:'preview'},parent);
 try{renderer=new THREE.WebGLRenderer({canvas:previewCanvas,antialias:true,alpha:false});renderer.setPixelRatio(Math.min(devicePixelRatio||1,2));renderer.setSize(previewCanvas.clientWidth||500,340,false);
 scene=new THREE.Scene();scene.background=new THREE.Color(0xb8cde0);camera=new THREE.PerspectiveCamera(32,1,.1,100);camera.position.set(0,3.2,-10);camera.lookAt(0,2.8,0);
 scene.add(new THREE.HemisphereLight(0xffffff,0x64788b,2));const light=new THREE.DirectionalLight(0xffffff,2);light.position.set(-4,7,-6);scene.add(light);
 }catch(e){el('p',{className:'muted',textContent:'3D preview could not start: '+e.message},parent);return}
 }
async function ensurePreview(){if(previewReady)return previewReady;const activePane=panes['Emote Studio'].classList.contains('active')?panes['Emote Studio']:panes['Avatar Editor'];const target=activePane.querySelector('.previewHost');if(!target)return;
 makePreview(target);if(!renderer)return;
 previewReady=(async()=>{try{rig=new window.RBLXcharacter.Character(scene,null,(window.RBLXplayer&&window.RBLXplayer.name)||'Player1');rig.remote=true;await rig.load();rig.group.position.set(0,0,0);rig.applyBodyColors(window.RBLXplayer&&window.RBLXplayer.colors);if(window.RBLXplayer?.face)rig.applyFace(window.RBLXplayer.face);if(window.RBLXplayer?.tshirt)rig.applyTshirt(window.RBLXplayer.tshirt);renderLoop();refreshPfp();}catch(e){el('p',{className:'muted',textContent:'Could not load original R6 model: '+e.message},target)}})();return previewReady}
function renderLoop(){if(!renderer)return;const tick=()=>{raf=requestAnimationFrame(tick);if(!renderer||!scene)return;const w=previewCanvas.clientWidth||500,h=previewCanvas.clientHeight||340;if(previewCanvas.width!==Math.round(w*renderer.getPixelRatio())||previewCanvas.height!==Math.round(h*renderer.getPixelRatio())){renderer.setSize(w,h,false);camera.aspect=w/h;camera.updateProjectionMatrix()}if(rig){rig.group.rotation.y=Math.sin(performance.now()*.00025)*.12}renderer.render(scene,camera)};cancelAnimationFrame(raf);tick()}
function refreshRig(){if(!rig||!rig.rigReady)return;const a=window.RBLXplayer||{};rig.applyBodyColors(a.colors);rig.applyFace(a.face||null);rig.applyTshirt(a.tshirt||null)}
const avatarPane=panes['Avatar Editor'],avatarLayout=el('div',{className:'layout'},avatarPane),avPreview=el('section',{className:'panel previewHost'},avatarLayout),avControls=el('section',{className:'panel'},avatarLayout);
el('h3',{textContent:'Live R6 preview'},avControls);el('p',{className:'muted',textContent:'This is the same rig and textures used by the game.'},avControls);
[['head','Head'],['torso','Torso'],['arms','Arms'],['legs','Legs']].forEach(([key,label])=>{const row=el('div',{className:'row'},avControls);el('b',{textContent:label},row);const select=el('select',{},row);(window.BrickColors||[]).forEach(c=>el('option',{value:c.id,textContent:c.name+' · '+c.id},select));select.value=window.RBLXplayer?.colors?.[key]??24;select.onchange=()=>{window.RBLXplayer.colors[key]=Number(select.value);localStorage.setItem('RBLXstartpage',JSON.stringify(window.RBLXplayer));refreshRig()}});
const faceRow=el('div',{className:'row'},avControls);el('b',{textContent:'Face'},faceRow);const faceSelect=el('select',{},faceRow);el('option',{value:'',textContent:'Classic face'},faceSelect);(window.RBLX_FACES||[]).forEach(f=>el('option',{value:f.src,textContent:f.name},faceSelect));faceSelect.value=window.RBLXplayer?.face||'';faceSelect.onchange=()=>{window.RBLXplayer.face=faceSelect.value||null;localStorage.setItem('RBLXstartpage',JSON.stringify(window.RBLXplayer));refreshRig()};
const shirtRow=el('div',{className:'row'},avControls);el('b',{textContent:'T-shirt'},shirtRow);const shirtSelect=el('select',{},shirtRow);el('option',{value:'',textContent:'No T-shirt'},shirtSelect);(window.RBLX_TSHIRTS||[]).forEach(t=>el('option',{value:t.src,textContent:t.name},shirtSelect));shirtSelect.value=window.RBLXplayer?.tshirt||'';shirtSelect.onchange=()=>{window.RBLXplayer.tshirt=shirtSelect.value||null;localStorage.setItem('RBLXstartpage',JSON.stringify(window.RBLXplayer));refreshRig()};
const avatarActions=el('div',{className:'row'},avControls);
el('button',{textContent:'Use current game avatar',onclick:()=>{if(window.RBLXplayer){refreshRig();alert('Current avatar loaded into the 3D preview.')}}},avatarActions);
const emotePane=panes['Emote Studio'],emoteLayout=el('div',{className:'layout'},emotePane),emPreview=el('section',{className:'panel previewHost'},emoteLayout),emControls=el('section',{className:'panel'},emoteLayout);
el('h3',{textContent:'Pose editor · original R6 rig'},emControls);el('p',{className:'muted',textContent:'Rotate a limb joint and capture keyframes. These poses are saved locally.'},emControls);
const emoteName=el('input',{type:'text',placeholder:'Emote name',maxLength:32},emControls),joint=el('select',{},emControls);['Right Shoulder','Left Shoulder','Right Hip','Left Hip'].forEach(v=>el('option',{value:v,textContent:v},joint));
const slider=el('input',{type:'range',min:-180,max:180,value:0},emControls),degrees=el('span',{textContent:'0°'},emControls);slider.oninput=()=>degrees.textContent=slider.value+'°';
const frameList=el('div',{className:'frames'},emControls);let draft=null,frameIndex=0;
function applyPose(f){if(!rig||!rig.rigReady)return;const j=rig.joints[f.joint];if(j)j.rotation.x=f.degrees*Math.PI/180}
function drawFrames(){frameList.replaceChildren();(draft?.frames||[]).forEach((f,i)=>el('button',{textContent:'Keyframe '+(i+1),className:i===frameIndex?'active':'',onclick:()=>{frameIndex=i;joint.value=f.joint;slider.value=f.degrees;degrees.textContent=f.degrees+'°';applyPose(f);drawFrames()}},frameList))}
const emBtns=el('div',{className:'row'},emControls);
el('button',{textContent:'Add keyframe',onclick:()=>{if(!rig?.rigReady){alert('Wait for the 3D model to load.');return}draft=draft||{name:emoteName.value.trim()||'New Emote',frames:[]};draft.frames.push({time:draft.frames.length*.5,joint:joint.value,degrees:Number(slider.value)});frameIndex=draft.frames.length-1;applyPose(draft.frames[frameIndex]);drawFrames()}},emBtns);
el('button',{textContent:'Update frame',onclick:()=>{if(!draft?.frames[frameIndex])return;draft.frames[frameIndex]={...draft.frames[frameIndex],joint:joint.value,degrees:Number(slider.value)};applyPose(draft.frames[frameIndex]);drawFrames()}},emBtns);
el('button',{textContent:'Reset pose',onclick:()=>{if(rig)Object.values(rig.joints).forEach(j=>j.rotation.set(0,0,0));slider.value=0;degrees.textContent='0°'}},emBtns);
el('button',{textContent:'Save emote',onclick:()=>{if(!draft?.frames.length)return alert('Add a keyframe first.');const s=read();draft.name=emoteName.value.trim()||draft.name;s.emotes.push(draft);if(write(s)){draft=null;drawFrames();renderCreations()} }},emBtns);
const profilePane=panes['Profile'],profileLayout=el('div',{className:'layout'},profilePane),profileCard=el('section',{className:'panel'},profileLayout),profileControls=el('section',{className:'panel'},profileLayout);
el('h3',{textContent:'Local profile'},profileCard);const pfp=el('img',{className:'pfp',alt:'Profile picture'},profileCard);const profileName=el('p',{textContent:(window.RBLXplayer&&window.RBLXplayer.name)||'Player1'},profileCard);
el('p',{className:'muted',textContent:'Your profile is a local demo profile, not an online account.'},profileCard);
el('h3',{textContent:'Profile picture'},profileControls);
el('p',{className:'muted',textContent:'Upload a picture or capture your current 3D avatar as your profile picture.'},profileControls);
const file=el('input',{type:'file',accept:'image/png,image/jpeg,image/webp'},profileControls);
file.onchange=()=>{const f=file.files&&file.files[0];if(!f)return;if(!/^image\/(png|jpeg|webp)$/.test(f.type)||f.size>1024*1024){alert('Choose a PNG, JPEG, or WebP image up to 1 MB.');file.value='';return}const rd=new FileReader();rd.onload=()=>{const im=new Image();im.onload=()=>{const canvas=document.createElement('canvas');canvas.width=256;canvas.height=256;const ctx=canvas.getContext('2d');const scale=Math.max(256/im.width,256/im.height),w=im.width*scale,h=im.height*scale;ctx.drawImage(im,(256-w)/2,(256-h)/2,w,h);const s=read();s.profilePicture=canvas.toDataURL('image/jpeg',.82);if(write(s))refreshPfp()};im.src=rd.result};rd.readAsDataURL(f)};
el('button',{textContent:'Set 3D avatar as profile picture',onclick:async()=>{await ensurePreview();if(!renderer||!rig)return alert('3D avatar is not ready yet.');renderer.render(scene,camera);try{const s=read();s.profilePicture=previewCanvas.toDataURL('image/png');if(write(s))refreshPfp()}catch(e){alert('Could not capture the preview: '+e.message)}}},profileControls);
function refreshPfp(){const s=read();if(s.profilePicture)pfp.src=s.profilePicture;else pfp.removeAttribute('src');profileName.textContent=(window.RBLXplayer&&window.RBLXplayer.name)||'Player1'}
const creationsPane=panes['My Creations'],creationOutfits=el('section',{className:'panel'},creationsPane),creationEmotes=el('section',{className:'panel'},creationsPane);
el('h3',{textContent:'Saved outfits'},creationOutfits);el('h3',{textContent:'Saved emotes'},creationEmotes);
function renderCreations(){const s=read();creationOutfits.querySelectorAll('.creation').forEach(x=>x.remove());creationEmotes.querySelectorAll('.creation').forEach(x=>x.remove());s.outfits.forEach((o,i)=>{const row=el('div',{className:'row creation'},creationOutfits);el('span',{textContent:o.name},row);el('button',{textContent:'Wear',onclick:()=>{window.RBLXplayer=JSON.parse(JSON.stringify(o.avatar));localStorage.setItem('RBLXstartpage',JSON.stringify(window.RBLXplayer));location.reload()}},row);el('button',{textContent:'Delete',onclick:()=>{const x=read();x.outfits.splice(i,1);write(x);renderCreations()}},row)});s.emotes.forEach((e,i)=>{const row=el('div',{className:'row creation'},creationEmotes);el('span',{textContent:e.name+' · '+e.frames.length+' frames'},row);el('button',{textContent:'Load into editor',onclick:()=>{draft=JSON.parse(JSON.stringify(e));emoteName.value=e.name;frameIndex=0;drawFrames();panes['Emote Studio'].classList.add('active');panes['My Creations'].classList.remove('active');tabs.querySelectorAll('button').forEach((b,j)=>b.classList.toggle('active',j===1));ensurePreview().then(()=>draft.frames[0]&&applyPose(draft.frames[0]))}},row);el('button',{textContent:'Delete',onclick:()=>{const x=read();x.emotes.splice(i,1);write(x);renderCreations()}},row)})}
el('button',{textContent:'Save current outfit',onclick:()=>{const s=read();const n=prompt('Name this outfit:','My Outfit');if(n===null)return;s.outfits.push({name:n.trim().slice(0,32)||'My Outfit',avatar:JSON.parse(JSON.stringify(window.RBLXplayer||{}))});if(write(s))renderCreations()}},creationOutfits);
renderCreations();refreshPfp();
button.onclick=()=>{overlay.style.display='block';ensurePreview();refreshPfp();renderCreations()};
overlay.addEventListener('click',e=>{if(e.target===overlay)overlay.style.display='none'});
})();