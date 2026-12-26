const canvas=document.getElementById('editorCanvas'),ctx=canvas.getContext('2d'),$=id=>document.getElementById(id);
let base=null,filter='Normal',rotation=0,stickers=[],drag=null;
function draw(){ctx.clearRect(0,0,canvas.width,canvas.height);if(!base)return;ctx.save();ctx.translate(canvas.width/2,canvas.height/2);ctx.rotate(rotation*Math.PI/180);const scale=Math.min(canvas.width/base.width,canvas.height/base.height);ctx.filter=filterCSS();ctx.drawImage(base,-base.width*scale/2,-base.height*scale/2,base.width*scale,base.height*scale);ctx.restore();ctx.filter='none';stickers.forEach(s=>{ctx.save();ctx.font=`${s.size}px Georgia`;ctx.textAlign='center';ctx.fillStyle=s.color||'#a65d7b';ctx.fillText(s.text,s.x,s.y);ctx.restore()})}
function filterCSS(){const map={'Normal':'none','Vintage':'sepia(.45) saturate(.8) contrast(1.05)','B&W':'grayscale(1)','Soft Pink':'sepia(.15) saturate(.8) hue-rotate(300deg)','Warm':'sepia(.25) saturate(1.2)','Cool':'hue-rotate(15deg) saturate(.85)','Dreamy':'brightness(1.12) saturate(.8)','Sepia':'sepia(1)','Matte':'contrast(.85) brightness(1.08)','Faded':'contrast(.8) saturate(.75)'};return `${map[filter]||'none'} brightness(${$('brightness').value}%) contrast(${$('contrast').value}%) saturate(${$('saturation').value}%)`}
function loadFile(file){const im=new Image();im.onload=()=>{base=im;rotation=0;stickers=[];$('canvasEmpty').hidden=true;$('canvasHint').textContent=file.name;draw()};im.src=URL.createObjectURL(file)}
$('fileInput').onchange=e=>e.target.files[0]&&loadFile(e.target.files[0]);
document.querySelectorAll('.filter-chip').forEach(b=>b.onclick=()=>{filter=b.dataset.filter;document.querySelectorAll('.filter-chip').forEach(x=>x.classList.toggle('active',x===b));draw()});
['brightness','contrast','saturation'].forEach(id=>$(id).oninput=draw);
document.querySelectorAll('.sticker-choice').forEach(b=>b.onclick=()=>{if(!base){alert('Önce fotoğraf seç.');return}stickers.push({text:b.textContent,x:canvas.width/2,y:canvas.height/2,size:72,color:'#a65d7b'});draw()});
$('addText').onclick=()=>{const t=$('textValue').value.trim();if(!t)return;if(!base){alert('Önce fotoğraf seç.');return}stickers.push({text:t,x:canvas.width/2,y:canvas.height*.85,size:42,color:'#554052'});draw()};
$('rotate').onclick=()=>{rotation=(rotation+90)%360;draw()};
$('reset').onclick=()=>{filter='Normal';rotation=0;stickers=[];['brightness','contrast','saturation'].forEach(x=>$(x).value=100);draw()};
canvas.onpointerdown=e=>{const r=canvas.getBoundingClientRect(),x=(e.clientX-r.left)*canvas.width/r.width,y=(e.clientY-r.top)*canvas.height/r.height;drag=[...stickers].reverse().find(s=>Math.hypot(s.x-x,s.y-y)<65)||null;canvas.setPointerCapture(e.pointerId)};
canvas.onpointermove=e=>{if(!drag)return;const r=canvas.getBoundingClientRect();drag.x=(e.clientX-r.left)*canvas.width/r.width;drag.y=(e.clientY-r.top)*canvas.height/r.height;draw()};
canvas.onpointerup=()=>drag=null;
$('saveEdited').onclick=async()=>{if(!base)return alert('Önce fotoğraf seç.');try{await saveCanvas(canvas,'Düzenlenmiş anı');alert('Fotoğraf galerine kaydedildi.')}catch(e){alert(e.message)}};
$('downloadEdited').onclick=()=>base&&downloadCanvas(canvas,'snapstudio-duzenleme.png');
