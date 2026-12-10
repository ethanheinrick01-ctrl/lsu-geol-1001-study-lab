/* Chapter Study uses the same teaching cards, session engine and progress as Exam 2. */
(function (L) {
  'use strict';
  if (!L.FINAL_STUDY) return;
  const { topics } = L.FINAL_STUDY, E = L.engine, esc = L.util.esc;
  const topic = id => topics.find(t => t.id === id);
  const lessonRoute = t => 'final/topic/' + t.id;

  function figureRefs(id) {
    const t = topic(id);
    if (!t) return [];
    const items = E.itemsFor(it => it.examId === 'final' && it.media && it.t !== 'teach' && t.concepts.includes(it.c));
    return items.sort((a, b) => Number(!!b.lectureFigure) - Number(!!a.lectureFigure)).map(it => ({id: it.id}));
  }

  function topicCard(t) {
    const { mastered, concepts, total, auto, self } = L.exam1.ui.topicMetrics(t);
    const route = '#' + lessonRoute(t);
    const count = (n, word) => n + ' ' + word + (n === 1 ? '' : 's');
    return '<article class="card exam-topic final-topic"><h3><a href="' + route + '">' + esc(t.title) + '</a></h3>' +
      '<p class="small">' + mastered + '/' + concepts + ' mastered · ' + count(total, 'check') + ' · ' +
      count(auto + self, 'first response') + '</p><div class="progress" role="progressbar" aria-label="' +
      esc(t.title) + ' mastery" aria-valuemin="0" aria-valuemax="' + concepts + '" aria-valuenow="' + mastered +
      '"><i style="width:' + L.util.pct(mastered, concepts) + '%"></i></div><div class="row">' +
      '<a class="btn pri" href="' + route + '">Learn</a>' +
      '<button type="button" class="btn" data-e2-practice="' + t.id + '">Practice topic</button>' +
      (figureRefs(t.id).length ? '<button type="button" class="btn" data-e2-diagram="' + t.id + '">Practice figure</button>' : '') +
      '</div>' + L.exam1.ui.masteryDetails(t, 'final') + '</article>';
  }

  function filmHTML(t) {
    const film = L.FINAL_FILMS?.[t.id];
    if (!film) return '';
    const b = 'videos/final-study/' + film.id;
    const version = film.revision ? '?v=' + encodeURIComponent(film.revision) : '';
    const video = b + '.mp4' + version;
    const stages = film.stages;
    return '<section class="card ad-video final-film" data-process-film="' + t.id + '" aria-label="Narrated explanation">' +
      '<h2>Watch the concept unfold</h2>' +
      '<video controls playsinline preload="metadata" width="1280" height="720" poster="' + b + '.webp' + version + '" aria-label="' +
      esc(t.title) + ' narrated animation"><source src="' + video + '" type="video/mp4">' +
      (typeof window.VTTCue === 'function' ? '' : '<track kind="captions" src="' + b + '.vtt" srclang="en" label="English narration">') +
      'Download the video below to watch it.</video>' +
      '<div class="ad-film-controls"><div class="ad-chapters" aria-label="Film chapters">' + stages.map(s =>
        '<button type="button" class="btn small" data-film-seek="' + s.start + '">' + esc(s.label) + '</button>').join('') +
      '</div><label>Film speed <select data-film-speed><option value="0.75">0.75×</option><option value="1" selected>1×</option>' +
      '<option value="1.25">1.25×</option><option value="1.5">1.5×</option></select></label>' +
      '<button type="button" class="btn small" data-final-captions aria-pressed="false">Captions: off</button></div>' +
      '<div class="row"><a class="btn small" href="' + video + '" download>Save video</a>' +
      '<a class="btn small" href="' + b + '.vtt" download>Save captions</a></div>' +
      '<details class="ad-narration"><summary>Read the film transcript</summary>' + stages.map(s =>
        '<h3>' + esc(s.label) + '</h3><p>' + esc(s.text) + '</p>').join('') + '</details>' +
      '<details class="ad-narration"><summary>Visual sources and diagram notes</summary><ul>' + stages.flatMap(stage => stage.figures || [stage]).map(figure =>
        '<li>' + esc(figure.source) + ' · <a href="' + esc(figure.asset) + '" target="_blank" rel="noopener">Open course figure</a></li>').join('') +
      '</ul><p>Distances and process time are schematic. Narration uses Ethan’s synthetic voice.</p></details>' +
      '<p class="small muted">Watching does not award mastery.</p></section>';
  }

  function wireFilm(main, t) {
    const panel = main.querySelector('.final-film');
    if (!panel) return;
    L.animatedDiagrams.wire(main);
    const video = panel.querySelector('video'), button = panel.querySelector('[data-final-captions]');
    const cues = L.FINAL_FILMS[t.id].cues;
    const custom = typeof window.VTTCue === 'function' && video.addTextTrack;
    const track = custom ? video.addTextTrack('captions', 'English narration', 'en') : video.textTracks[0];
    if (!track) { button.hidden = true; return; }
    track.mode = 'hidden';
    if (custom) cues.forEach(([start, end, text]) => track.addCue(new window.VTTCue(start, end, text)));
    const update = () => {
      const showing = track.mode === 'showing';
      button.textContent = 'Captions: ' + (showing ? 'on' : 'off');
      button.setAttribute('aria-pressed', String(showing));
    };
    button.onclick = () => { track.mode = track.mode === 'showing' ? 'hidden' : 'showing'; update(); };
    video.textTracks.addEventListener('change', update);
  }

  function sourceHTML(item) {
    const citations = (item.s || item.src || []).map(code => {
      const { loc, src } = L.srcParse(code);
      const reference = typeof src?.f === 'string' && src.f.startsWith('https://') ? '<a href="' + esc(src.f) + '">Read report</a>' : '';
      return '<li>' + esc(src ? src.t : code) + (loc ? ' · ' + esc(loc) : '') + (reference ? ' · ' + reference : '') + '</li>';
    });
    return '<details class="e2-source"><summary>Course sources</summary><ul>' + citations.join('') + '</ul></details>';
  }

  function lesson(t) {
    const cards = L.GUIDE[t.sec].map(card =>
      '<section class="e2-note-topic">' + L.exam2Reading.wrap(card.id, card.html) + '</section>'
    ).join('');
    return L.exam1.ui.topicLesson(t, {
      examId: 'final',
      emphasis: filmHTML(t),
      html: cards + '<button type="button" class="btn" data-final-write="' + t.writing + '">Explain it in writing</button>',
      mediaIntro: 'Chapter ' + t.ch + ' course figures. Select a figure to enlarge it.'
    });
  }

  function addPracticeBuilder(main) {
    const stats = E.conceptStats();
    const valid = new Set(L.pilotPractice.concepts(L.examScope.concepts('final'), 'final'));
    const groups = topics.map(t => ({...t, concepts: t.concepts.filter(c => valid.has(c))})).filter(t => t.concepts.length);
    const builder = document.createElement('details');
    builder.className = 'card final-builder';
    builder.innerHTML = '<summary>Build your own practice</summary><p>Choose concepts from Final Exam and set your question count. Original answers stay in your history; misses and low-confidence answers may add follow-up questions.</p>' +
      '<form><div class="final-builder-controls"><label>Number of questions <select name="count"><option>10</option><option selected>15</option><option>20</option><option>30</option></select></label>' +
      '<button class="btn" type="button" data-all>Select all concepts</button><button class="btn" type="button" data-clear>Clear selection</button></div>' +
      groups.map(t => {
        const mastered = t.concepts.filter(c => stats[c]?.status === 'mastered').length;
        const review = t.concepts.filter(c => stats[c]?.reviewOpen).length;
        return '<details class="final-builder-topic' + (mastered === t.concepts.length ? ' topic-complete' : '') + '"><summary>' +
          esc(t.title) + ' <span class="final-builder-caption">· ' + mastered + '/' + t.concepts.length + ' mastered · ' +
          Math.round(mastered / t.concepts.length * 100) + '%' + (review ? ' · ' + review + ' need review' : '') + '</span></summary>' +
          '<div class="final-builder-options"><label><input type="checkbox" data-topic-choice> All concepts in this topic</label>' +
          t.concepts.map(c => {
            const st = stats[c];
            const status = st?.status === 'mastered' ? 'Mastered' : st?.att ? 'In progress' : 'Not started';
            return '<label><input type="checkbox" name="concept" value="' + esc(c) + '"> ' + esc(L.CONCEPTS[c].name) +
              '<span class="final-builder-progress' + (status === 'Mastered' ? ' is-mastered' : '') + '">' +
              status + (st?.reviewOpen ? ' · Needs review' : '') + ' · ' + (st?.att || 0) + ' checks</span></label>';
          }).join('') + '</div></details>';
      }).join('') +
      '<div class="final-builder-controls"><button class="btn" type="button" data-unfinished>Select unfinished</button><button class="btn" type="button" data-review>Select needs review</button></div>' +
      '<p role="status" aria-live="polite" data-count></p><button type="submit" class="btn pri" disabled>Start selected practice</button></form>';
    main.append(builder);
    const form = builder.querySelector('form');
    const inputs = [...form.querySelectorAll('input[name="concept"]')];
    let current;
    function update() {
      const ids = inputs.filter(input => input.checked).map(input => input.value);
      current = L.pilotPractice.plan(ids, Number(form.elements.count.value), 'final');
      form.querySelector('[data-count]').textContent = ids.length + ' concepts selected · ' + current.pool.authored + ' eligible questions' +
        (current.refs.length ? ' · ' + current.refs.length + ' in this set' : '');
      form.querySelector('[type="submit"]').disabled = !current.refs.length;
      form.querySelectorAll('.final-builder-topic').forEach(group => {
        const choices = [...group.querySelectorAll('input[name="concept"]')];
        const selected = choices.filter(input => input.checked).length;
        const all = group.querySelector('[data-topic-choice]');
        all.checked = selected === choices.length;
        all.indeterminate = selected > 0 && selected < choices.length;
      });
    }
    function select(predicate) {
      inputs.forEach(input => { input.checked = predicate(input.value); });
      update();
    }
    form.addEventListener('change', event => {
      if (event.target.matches('[data-topic-choice]')) {
        event.target.closest('.final-builder-topic').querySelectorAll('input[name="concept"]').forEach(input => { input.checked = event.target.checked; });
      }
      update();
    });
    form.querySelector('[data-all]').onclick = () => select(() => true);
    form.querySelector('[data-clear]').onclick = () => select(() => false);
    form.querySelector('[data-unfinished]').onclick = () => select(c => stats[c]?.status !== 'mastered');
    form.querySelector('[data-review]').onclick = () => select(c => !!stats[c]?.reviewOpen);
    form.addEventListener('submit', event => {
      event.preventDefault();
      if (current.refs.length) L.pilotPractice.launch(current, 'Final Exam · Custom practice', 'final');
    });
    update();
  }

  function view(main, args) {
    const page = args[0], ch = Number(args[1]), available = L.EXAMS.final.available;
    const t = page === 'topic' ? topic(args[1]) : page === 'guide' ? topics.find(t => t.sec === args[1]) : null;
    if (['ilea','focus','take','sets'].includes(page) && !L.finalWorksheets.loaded) {
      const route = location.hash;
      L.finalWorksheets.ready.then(() => { if (location.hash===route) L.app.route(); });
      return;
    }
    if (page === 'ilea') {
      L.finalWorksheets.page(main);
      return;
    }
    if (['focus','sets','take','result'].includes(page)) {
      L.finalFocus.view(main, args);
      return;
    }
    if (page === 'guide') {
      L.app.go(t ? lessonRoute(t) : 'final');
      return;
    }
    if (page === 'progress') {
      L.app.sharedView(main, 'progress');
      return;
    }
    if (page === 'history') {
      main.innerHTML = L.exam1.ui.history('final');
      L.finalFocus.wire(main);
    } else if (page === 'review') {
      main.innerHTML = L.exam1.ui.review('final');
    } else if (page === 'sources') {
      main.innerHTML = '<h1>Final Exam sources</h1><section class="card"><h2>December 3 cumulative review</h2><p>The projected review and class discussion identify 40 multiple-choice topics and four investigations. Each Focus lesson lists the relevant course readings, slides or class exercise.</p><a class="btn" href="#final/focus">Review the 20 Focus sections</a></section>' + available.map(n => {
        const chapter = L.CHAPTERS[n];
        return '<section class="card"><h2>' + esc(chapter.name) + '</h2><p>' + esc(chapter.evidence) + '</p>' +
          (chapter.sourceNote ? '<p>' + esc(chapter.sourceNote) + '</p>' : '') + '</section>' +
          topics.filter(t => t.ch === n).map(t => '<section class="card"><h3><a href="#' + lessonRoute(t) + '">' + esc(t.title) + '</a></h3>' + sourceHTML({src: t.sources}) + '</section>').join('');
      }).join('');
    } else if (t) {
      main.innerHTML = lesson(t);
      wireFilm(main, t);
    } else if (page === 'chapter' && available.includes(ch)) {
      main.innerHTML = '<h1>' + esc(L.CHAPTERS[ch].name) + '</h1><p class="pilot-intro">Read the notes, then practice the course figures and concepts.</p>' +
        '<section class="pilot-topic-chapter final-topic-list" aria-labelledby="final-mini-chapters"><h2 id="final-mini-chapters">Mini-chapters</h2><div class="exam-topics">' +
        topics.filter(t => t.ch === ch).map(topicCard).join('') + '</div></section>';
    } else {
      main.innerHTML = '<h1>Final Exam</h1><p class="pilot-intro">Choose a chapter to read the notes and practice its figures.</p>' + L.pilotPractice.resumeHTML('final');
    }
    if (!page || page === 'map') addPracticeBuilder(main);
    main.querySelectorAll('[data-e2-practice]').forEach(b => {
      const lesson = topic(b.dataset.e2Practice);
      b.onclick = () => L.pilotPractice.launch(
        L.pilotPractice.plan(b.dataset.concept ? [b.dataset.concept] : lesson.concepts, 8, 'final'),
        lesson.title + ' · Section practice', lessonRoute(lesson)
      );
    });
    main.querySelectorAll('[data-e2-diagram]').forEach(b => {
      const lesson = topic(b.dataset.e2Diagram), figures = figureRefs(lesson.id);
      if (!figures.length) {
        b.remove();
        return;
      }
      b.onclick = () => {
        L.pilotPractice.launch({examId: 'final', refs: figures}, lesson.title + ' · Figure practice', lessonRoute(lesson));
      };
    });
    main.querySelectorAll('[data-final-write]').forEach(b => {
      b.onclick = () => L.pilotPractice.launch({examId: 'final', refs: [{id: b.dataset.finalWrite}]}, t.title + ' · Short answer', lessonRoute(t));
    });
    main.querySelectorAll('[data-e2-resume]').forEach(b => {
      b.onclick = () => L.app.resumeSession(b.dataset.e2Resume);
    });
  }
  L.finalExam = { topic, figureRefs, sourceHTML, filmHTML, wireFilm, view };
})(window.L);
