async function api(url, options={}){const r=await fetch(url,{headers:{'Content-Type':'application/json'},...options});if(!r.ok){let d={};try{d=await r.json()}catch{}throw new Error(d.error||'İşlem tamamlanamadı')}return r}
function dataURL(canvas,type='image/png'){return canvas.toDataURL(type)}
async function saveCanvas(canvas,title='Anı'){const r=await api('/api/photos',{method:'POST',body:JSON.stringify({image:dataURL(canvas),title})});return r.json()}
function downloadCanvas(canvas,name='snapstudio.png'){const a=document.createElement('a');a.href=dataURL(canvas);a.download=name;a.click()}
