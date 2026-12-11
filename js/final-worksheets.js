/* Full class handouts stay in this browser. Only original practice and previously released figures ship with the lab. */
(function (L) {
  'use strict';
  const cases = L.FINAL_WALKTHROUGH_CASES;
  const esc = L.util.esc;
  let pages = {};
  let opening;
  let loaded = false;
  const imageURLs = new Map();

  function database() {
    if (!opening) opening = new Promise((resolve, reject) => {
      const request = indexedDB.open('geol1001-final-worksheets', 1);
      request.onupgradeneeded = () => request.result.createObjectStore('worksheets');
      request.onsuccess = () => resolve(request.result);
      request.onerror = () => reject(request.error);
    });
    return opening;
  }

  async function readPages() {
    const db = await database();
    return new Promise((resolve, reject) => {
      const request = db.transaction('worksheets').objectStore('worksheets').get('originals');
      request.onsuccess = () => resolve(request.result || {});
      request.onerror = () => reject(request.error);
    });
  }

  const ready = (typeof indexedDB === 'undefined' ? Promise.resolve() :
    readPages().then(saved => { pages = saved; }).catch(() => {})).then(() => { loaded = true; });

  async function importPages(file) {
    if (file.size > 40 * 1024 * 1024) throw Error('Choose the course worksheet pack (up to 40 MB).');
    const pack = JSON.parse(await file.text());
    if (pack.course !== 'GEOL1001-F26' || !Array.isArray(pack.pages) || !pack.pages.length)
      throw Error('Choose the GEOL 1001 final worksheet pack.');
    const supplied = {};
    for (const page of pack.pages) {
      const investigation = cases.find(c => c.key === page.key);
      if (!investigation || !Array.isArray(page.prompts) || page.prompts.length !== investigation.questions.length ||
          page.prompts.some(p => typeof p !== 'string' || !p.trim() || p.length > 4000) ||
          typeof page.image !== 'string' || !/^data:image\/(?:jpeg|png|webp);base64,[a-zA-Z0-9+/=]+$/.test(page.image))
        throw Error('The worksheet pages or question numbers do not match this form.');
      supplied[page.key] = {image:page.image, prompts:page.prompts};
    }
    const db = await database();
    await new Promise((resolve, reject) => {
      const tx = db.transaction('worksheets', 'readwrite');
      const store = tx.objectStore('worksheets');
      const get = store.get('originals');
      let updated;
      get.onsuccess = () => {
        updated = Object.assign({}, get.result, supplied);
        store.put(updated, 'originals');
      };
      tx.oncomplete = () => {
        for (const url of imageURLs.values()) URL.revokeObjectURL(url);
        imageURLs.clear(); pages = updated; resolve();
      };
      tx.onabort = tx.onerror = () => reject(tx.error || Error('Worksheet storage is unavailable.'));
    });
  }

  function picture(key) {
    const page = pages[key];
    if (!page) {
      // Saved attempts keep the figure set that accompanied their original prompt.
      const figure = key === 'petroleum' && {kind:'img', src:'assets/figures/chapter18/18.02.a1.webp', alt:'Earlier practice figure with numbered fold locations', cap:'Earlier practice · Exploring Geology, Fig. 18.02.a1'};
      return (figure ? L.itemUI.mediaHTML(figure) : '') + L.finalClassFigures.html(key);
    }
    if (!imageURLs.has(key)) {
      const [header,encoded] = page.image.split(',');
      const bytes = Uint8Array.from(atob(encoded), ch => ch.charCodeAt(0));
      imageURLs.set(key,URL.createObjectURL(new Blob([bytes], {type:header.slice(5,-7)})));
    }
    return L.itemUI.mediaHTML({kind:'img',src:imageURLs.get(key),alt:'Original class worksheet with its numbered questions and figures',cap:'Original worksheet · select to enlarge'});
  }

  function lesson(section) {
    const c = cases.find(item => item.section === section);
    if (!c) return '';
    const prompts = pages[c.figureKey || c.key]?.prompts || c.questions.map(q => q[0]);
    return '<section class="card"><h2>ILEA Focus · '+esc(c.title)+'</h2><p>'+esc(c.basis)+'</p>'+
      '<div data-worksheet-picture="'+c.key+'">'+picture(c.figureKey || c.key)+'</div>'+
      "<p><button class='btn pri' data-walkthrough-worksheet='"+section+"'>Practice this worksheet</button></p><ol>"+prompts.map((q,i) => '<li><p>'+esc(q)+'</p><details><summary>Check your explanation</summary><p>'+esc(c.questions[i][1])+'</p></details></li>').join('')+'</ol>'+
      '<a href="#final/ilea">All four investigations</a></section>';
  }

  function index() {
    return '<p class="eyebrow">Final exam · four investigations</p><h1>ILEA Focus</h1>'+
      '<p>Practice the written questions in the order they appeared in the review.</p>'+
      cases.map((c,i) => '<section class="card"><h2><a href="#final/focus/'+c.section+'">'+(i+1)+'. '+esc(c.title)+'</a></h2><p>'+esc(c.basis)+'</p></section>').join('')+
      '<section class="card"><h2>Original worksheet pages</h2><p>'+Object.keys(pages).length+' of 4 original pages attached in this browser. Attach the private pack to see the photographed pages and use their original wording in a new mock.</p><label>Attach worksheet pack <input type="file" data-worksheet-pack accept=".json,application/json"></label><p role="status" data-worksheet-status></p></section><a href="#final/sets">Open the walkthrough mock</a>';
  }

  function page(main) {
    main.innerHTML = index();
    const input = main.querySelector('[data-worksheet-pack]');
    input.onchange = async () => {
      const file = input.files[0];
      if (!file) return;
      try { await importPages(file); page(main); }
      catch (e) { main.querySelector('[data-worksheet-status]').textContent = e.message; }
    };
  }

  L.finalWorksheets = { ready, get loaded() { return loaded; }, picture, lesson, page,
    prompt(key, number) { return pages[key]?.prompts[number]; }
  };
})(window.L);
