const video=document.getElementById('video'), statusEl=document.getElementById('cameraStatus'), placeholder=document.getElementById('placeholder');
let stream=null, devices=[], deviceIndex=0, shots=[], busy=false;
const $=id=>document.getElementById(id);
async function listCameras(){try{devices=(await navigator.mediaDevices.enumerateDevices()).filter(d=>d.kind==='videoinput');$('cameraSelect').innerHTML=devices.map((d,i)=>`<option value="${i}">${d.label||'Kamera '+(i+1)}</option>`).join('')||'<option>Varsayılan</option>';}catch{}}
async function startCamera(){try{if(stream)stream.getTracks().forEach(t=>t.stop());const selected=devices[Number($('cameraSelect').value)]||devices[deviceIndex];stream=await navigator.mediaDevices.getUserMedia({video:selected?{deviceId:{exact:selected.deviceId}}:{facingMode:'user'},audio:false});video.srcObject=stream;await video.play();video.style.transform=$('mirror').checked?'scaleX(-1)':'none';placeholder.hidden=true;statusEl.textContent='Kamera aktif';await listCameras();}catch(e){statusEl.textContent='Kamera açılamadı';alert('Kameraya erişilemedi. Tarayıcı ayarlarından kamera izni ver ve başka bir uygulamanın kamerayı kullanmadığını kontrol et.');}}
$('startCamera').onclick=startCamera;
$('switchCamera').onclick=async()=>{if(!devices.length)await listCameras();deviceIndex=(deviceIndex+1)%Math.max(devices.length,1);$('cameraSelect').value=deviceIndex;startCamera()};
$('cameraSelect').onchange=startCamera;
$('mirror').onchange=()=>video.style.transform=$('mirror').checked?'scaleX(-1)':'none';
function beep(){if(!$('sound').checked)return;try{const c=new AudioContext(),o=c.createOscillator(),g=c.createGain();o.connect(g);g.connect(c.destination);o.frequency.value=880;g.gain.value=.06;o.start();o.stop(c.currentTime+.09)}catch{}}
function captureOne(){const c=document.createElement('canvas');c.width=video.videoWidth||1280;c.height=video.videoHeight||720;const x=c.getContext('2d');if($('mirror').checked){x.translate(c.width,0);x.scale(-1,1)}x.drawImage(video,0,0,c.width,c.height);beep();return c}
async function takeShots(){if(busy||!stream){if(!stream)alert('Önce kamerayı aç.');return}busy=true;const n=Number($('shotsSelect').value),sec=Number($('countdownSelect').value);for(let i=0;i<n;i++){for(let t=sec;t>0;t--){$('countdown').textContent=t;await new Promise(r=>setTimeout(r,1000))}$('countdown').textContent='✦';const c=captureOne();try{await saveCanvas(c,'Fotoğraf '+(shots.length+1));shots.unshift(c);$('shotCount').textContent=shots.length;renderRecent()}catch(e){alert(e.message);break}await new Promise(r=>setTimeout(r,500))}$('countdown').textContent='';busy=false}
$('capture').onclick=takeShots;
function renderRecent(){const el=$('recentShots');el.innerHTML='';shots.slice(0,8).forEach(c=>{const im=document.createElement('img');im.src=c.toDataURL();el.append(im)})}
$('stripBtn').onclick=()=>{if(!shots.length){alert('Önce fotoğraf çek.');return}sessionStorage.setItem('snapShots',JSON.stringify(shots.map(c=>c.toDataURL())));location.href='/studio'};
if(navigator.mediaDevices?.getUserMedia)listCameras();else statusEl.textContent='Tarayıcı kamera API desteklemiyor';
