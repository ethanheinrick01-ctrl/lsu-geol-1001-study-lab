/* Build one cumulative mock and its independent Focus retrievals from the same reviewed targets. */
(function (L) {
  'use strict';
  const esc = L.util.esc;
  const rows = L.FINAL_WALKTHROUGH;
  const byNumber = new Map(rows.map(row => [row.number, row]));
  const byStem = new Map(rows.map(row => [row.stem, row]));

  // Resolve against the saved wording so past attempts receive the matching explanation.
  function optionReason(item, option) {
    const row = byStem.get(item.q);
    if (!row?.reasons) return L.FINAL_SUPPORTING_CHOICE_REASONS?.[item.q]?.[option.t] || '';
    if (option.ok) return option.t === row.answer ? row.reasons[0] : '';
    const index = row.distractors.indexOf(option.t);
    return index < 0 ? '' : row.reasons[index + 1];
  }
  const figures = {
    2: ['assets/img/slides/l3-slide-40.jpg', 'Paired magnetic bands on opposite sides of a ridge', 'Lecture 3 · slide 40'],
    5: ['assets/img/slides/l1b-slide-16.jpg', 'Blocks of different sizes floating in water', 'Lecture 1b · slide 16'],
    7: ['assets/img/tb/ch5-porphyritic.jpg', 'Rock specimen with crystals of more than one size', 'Exploring Geology · §5.1'],
    10: ['assets/img/tb45/figure-29.jpg', 'Pressure–temperature graph with points A, B and C and a vertical arrow from C to B', 'Exploring Geology · §5.5'],
    17: ['assets/figures/exam2-ppt/ch12-slide-009.webp', 'Earthquake-depth map centered on the western Pacific, with a three-color depth legend', 'Chapter 12 · slide 9'],
    25: ['assets/figures/ch9-lessons/selected/9-13-figure.png', 'Numbered rock units in a block with an exposed vertical section', 'Exploring Geology · Fig. 09.13.c1'],
    26: ['assets/figures/chapter13/image116.webp', 'Paired air-temperature and carbon-dioxide records plotted against time', 'Chapter 13 · slide 46'],
    29: ['assets/figures/lecture16/s14-i31.webp', 'Current velocity and sediment grain size with transport and deposition fields', 'Chapter 16 · slide 14'],
    30: ['assets/figures/lecture16/s20-i38.webp', 'A meander and cross sections through bends in the channel', 'Chapter 16 · slide 20']
  };
  const typed = {
    18: ['exhumation', 'tectonic exhumation', 'uplift and erosion', 'uplift followed by erosion'],
    22: ['superposition', 'law of superposition', 'principle of superposition'],
    33: ['Milankovitch theory', 'Milankovitch cycles', 'Milankovitch', 'Milankovitch orbital theory', 'Milanković', 'Milankovic', 'Milanković cycles'],
    35: ['saltwater intrusion', 'salt water intrusion', 'seawater intrusion', 'saline intrusion']
  };
  const focusId = n => 'final-walkthrough-recall-v1-'+n;
  const mockId = n => 'final-walkthrough-mock-v1-'+n;

  function build(units, items, makeGroup) {
    const groups = [];
    L.SOURCES['Dec3'] = {t:'December 3 review transcript', tier:1, unit:'lines'};
    for (const row of rows) {
      const pkey = 'q'+row.number;
      const unit = units.find(u => u.points.some(p => p.key === pkey));
      const p = unit.points.find(p => p.key === pkey);
      const figure = figures[row.number];
      const evidence = 'December 3 review, lines '+row.lines+'. '+p.refs.join(' · ')+'.';
      const id = mockId(row.number);
      const question = {
        id, examId:'final', focusSection:unit.n, c:p.concept, t:'mc', q:row.stem,
        o:[row.answer,...row.distractors].map((t,i) => ({t,ok:i===0})),
        x:p.body+' '+evidence, s:['Final review:'+p.label,'Dec3:'+row.lines], tier:2, masteryRoot:id
      };
      if (figure) question.media = {kind:'img',src:figure[0],alt:figure[1],cap:figure[2]};
      items[id] = question;
      const recall = Object.assign({}, question, {id:focusId(row.number),q:typed[row.number] ? row.cue : row.stem,masteryRoot:focusId(row.number)});
      if (typed[row.number]) {
        recall.t = 'fill';
        recall.acc = typed[row.number];
        delete recall.o;
      }
      items[recall.id] = recall;
      groups.push(makeGroup(row.number,'mc',p.title,'',[id],2));
    }
    for (const [i,c] of L.FINAL_WALKTHROUGH_CASES.entries()) {
      const unit = units[c.section-1];
      const ids = c.questions.map(([q,model,rubric],j) => {
        const id = 'final-walkthrough-inv-'+(c.figureKey ? 'v2' : 'v1')+'-'+(i+1)+'-'+(j+1);
        items[id] = {id,t:'teach',q,model,rubric,c:unit.points[Math.min(j,unit.points.length-1)].concept,examId:'final',focusSection:unit.n,
          worksheetKey:c.figureKey || c.key,worksheetPart:j,masteryRoot:id,s:['Dec3:'+c.lines],tier:2};
        return id;
      });
      groups.push(makeGroup(41+i,'inv',c.title,c.basis,ids,5));
    }
    return {title:'Final Exam · Walkthrough mock',groups};
  }

  function progress() {
    const runs = L.store.load().examRuns.filter(r => r.examId==='final' && r.walkthroughRecall);
    const passed = new Set();
    const missed = new Set();
    const attempts = L.engine.allAttempts({attempts:[],examRuns:runs,teach:{}}).sort((a,b)=>a.t-b.t);
    for (const a of attempts) {
      if (a.correction) continue;
      if (!a.ok) missed.add(a.i);
      else if (!a.h && a.cf!=='l') {passed.add(a.i); missed.delete(a.i);}
    }
    return {passed,missed};
  }

  function note(p,record) {
    const row = byNumber.get(Number(p.key.slice(1)));
    if (!row || p.key !== 'q'+row.number) return '';
    const id = focusId(row.number);
    const state = record.missed.has(id) ? 'Needs review' : record.passed.has(id) ? 'Passed independently' : 'Unchecked';
    const source = row.number === 12 ? 'Projected Q12 · spoken transition unclear' : 'December 3 review · lines '+row.lines;
    return '<div class="pilot-checkpoint"><b class="pilot-check-label">Walkthrough question</b> '+esc(row.cue)+'</div>'+
      '<p><b>Answer to retrieve</b> · '+esc(row.answer)+'</p><p class="small muted">'+source+' · '+esc(state)+'</p>'+
      '<button type="button" class="btn" data-walkthrough-recall="'+row.number+'">Check Q'+row.number+' independently</button>';
  }

  function tracker() {
    const p = progress();
    return '<section class="card"><h2>Walkthrough mastery</h2><p><b>'+p.passed.size+' / 40</b> reviewed questions passed independently.</p>'+
      '<div class="row"><a class="btn pri" href="#final/sets">Walkthrough mock</a><a class="btn" href="#final/ilea">ILEA Focus · four investigations</a></div></section>';
  }

  L.finalWalkthrough = {build,focusId,progress,note,tracker,optionReason};
})(window.L);
