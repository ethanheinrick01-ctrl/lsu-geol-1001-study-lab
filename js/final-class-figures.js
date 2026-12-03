/* Private class photographs are read from the student's local review file. Only image bytes are retained on this browser. */
(function (L) {
  'use strict';
  const groups={
    'groundwater':['Class cross section A','Class cross section B'],
    'el-nino-la-nina':['November 24 · map A','November 24 · map B'],
    'petroleum':['Chapter 18 Connect · lettered fold','Chapter 18 Connect · numbered salt flank'],
    'spheroidal-weathering':['November 17 · upper photograph','November 17 · lower photograph']
  };
  let images={},dbPromise;
  function db() {
    if (!dbPromise) dbPromise=new Promise((resolve,reject)=>{
      const req=indexedDB.open('geol1001-private-final-course-figures',1);
      req.onupgradeneeded=()=>req.result.createObjectStore('figures');
      req.onerror=()=>reject(req.error);
      req.onsuccess=()=>resolve(req.result);
    });
    return dbPromise;
  }
  async function disk(action,value){
    const database=await db();
    return new Promise((resolve,reject)=>{
      const tx=database.transaction('figures',action==='get'?'readonly':'readwrite');
      const s=tx.objectStore('figures');
      const req=action==='put'?s.put(value,'class-pairs'):action==='delete'?s.delete('class-pairs'):s.get('class-pairs');
      tx.oncomplete=()=>resolve(req.result);
      tx.onabort=()=>reject(tx.error);
      tx.onerror=()=>reject(tx.error);
    });
  }
  const ready=disk('get').then(v=>{images=v||{};}).catch(()=>{});
  function render(root){
    const blocks=root.querySelectorAll('[data-class-pair]');
    blocks.forEach(block=>{
      const key=block.dataset.classPair, pair=images[key];
      block.hidden=!pair;
      if(!pair){block.replaceChildren();return;}
      const entries=pair.map((src,i)=>({kind:'img',src,alt:groups[key][i],cap:groups[key][i]}));
      block.innerHTML=L.itemUI.mediaHTML(entries);
    });
    if(blocks.length)L.app?.wireZoom();
    root.querySelectorAll('[data-class-forget]').forEach(b=>b.hidden=!Object.keys(images).length);
  }
  async function loadFile(file) {
    if(!file||file.size>12*1024*1024)throw Error('Choose the December 3 HTML review file.');
    const template=document.createElement('template');template.innerHTML=await file.text();
    const result={};
    for(const key of Object.keys(groups)){
      const elements=[...template.content.querySelectorAll('article[id="'+key+'"] figure img')];
      if(elements.length!==2)throw Error('This file does not contain the four December 3 class figure pairs.');
      result[key]=elements.map(el=>{
        const src=el.getAttribute('src')||'';
        if(!/^data:image\/(webp|jpeg|png);base64,[a-zA-Z0-9+/=]+$/.test(src)||src.length>2500000)throw Error('The course figures must be embedded images.');
        return src;
      });
    }
    return result;
  }
  function addPair(host,key){
    if(!host||!groups[key])return;
    const block=document.createElement('div');
    block.setAttribute('data-class-pair',key);block.hidden=true;
    host.append(block);ready.then(()=>render(host));
  }
  function panel(main,key){
    const lecture=[...main.querySelectorAll('section.card')].find(s=>s.querySelector('h2')?.textContent==='Lecture diagrams for this section');
    if(!lecture)return;
    const box=document.createElement('details');box.className='card';box.innerHTML='<summary>Class worksheet figures on this device</summary><p>Choose your December 3 HTML review to see the original class figure pairs here and in the investigations. Your browser reads the file locally.</p><label class="small">December 3 review file <input type="file" accept=".html,text/html"></label> <button class="btn small" data-class-forget hidden>Remove saved class figures</button><p class="small muted" role="status"></p>';
    lecture.before(box);const gallery=document.createElement('div');box.before(gallery);addPair(gallery,key);ready.then(()=>render(main));
    const status=box.querySelector('[role=status]'),input=box.querySelector('input');
    input.onchange=async()=>{
      try { await ready;const pairs=await loadFile(input.files[0]);images=pairs;
        try{await disk('put',pairs);status.textContent='All four class figure pairs are saved on this device.';}
        catch{status.textContent='The class figures are available in this tab. Browser storage is unavailable.';}
        render(main);
      }catch(err){status.textContent=err.message;}input.value='';
    };
    box.querySelector('button').onclick=async()=>{
      try {await disk('delete');}
      catch{status.textContent='Browser storage is unavailable. Figures were removed from this tab.';images={};render(main);return;}
      images={};render(main);status.textContent='Class figures removed from this device.';
    };
  }
  L.finalClassFigures={panel,addPair};
})(window.L);
