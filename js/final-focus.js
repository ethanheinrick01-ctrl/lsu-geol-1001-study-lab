/* Final review content uses the same Focus sessions, grading and history as Exam 2. */
(function (L) {
  'use strict';
  const esc = L.util.esc;
  const reading = L.FINAL_FOCUS_READING;
  const points = new Map(reading.points.map(p => [p.key, p]));
  const items = {}, forms = {}, source = 'Final review';
  const practiceNote = 'The review assigns 80 points to multiple choice and 20 to investigations. These practice forms divide the investigation points evenly among the four cases. The component weights and practice prompts are lab choices.';
  L.SOURCES[source] = {t:'December 3 cumulative Final Exam review', f:'', tier:1, unit:'topic'};
  function figure(file, alt, cap) {
    return {kind:'img', src:'assets/figures/'+file+'.webp', alt, cap};
  }
  const plate = (file, label) => figure('exam2-ppt/'+file, label, 'Lecture PowerPoint · '+label);
  const figures = {
    1:[L.exam1.topic('T3').media[0],L.exam1.topic('T4').media[0]],
    2:[L.exam1.topic('T5').media[0],L.exam1.topic('T3').media[2]],
    3:[L.exam1.topic('T8').media[0],L.exam1.topic('T12').media[0]],
    4:[L.exam1.topic('T7').media[0],L.exam1.topic('T14').media[0]],
    10:[figure('chapter13/image116','Atmospheric carbon dioxide and inferred temperature plotted through time','Chapter 13 slide 46 · compare the two ice-core records'),figure('chapter13/fig-14','Warm air and cold air on opposite sides of a front','Chapter 13 · warm and stationary fronts')],
    11:[figure('lecture16/s20-i38','Plan view of a river bend','Chapter 16 slide 20 · meandering river')],
    12:[figure('lecture15/s8-i24','Grooves at a weathered mineral surface','Chapter 15 slide 8 · dissolution')],
    13:[figure('chapter13/arctic','Sea ice and dark open water','Chapter 13 · surface reflectance and climate feedback')],
    14:[figure('chapter17/17.03.c2','Two grain arrangements and their pore space','Exploring Geology · Fig. 17.03.c2'),figure('chapter17/17.07.c2','Coastal water table and saltwater boundary','Exploring Geology · Fig. 17.07.c2')],
    15:[figure('chapter18/18.02.a1','Folded reservoir layers below a cap','Exploring Geology · Fig. 18.02.a1')],
    16:[figure('chapter18/18.04.a5','Buried plant-rich sediment and a coal seam','Exploring Geology · Fig. 18.04.a5')],
    5:[plate('ch7-slide-044','Chapter 7 slide 44 · shoreline migration')],
    6:[plate('ch8-slide-091','Chapter 8 slide 91 · shale-derived textures'),plate('ch8-slide-098','Chapter 8 slide 98 · metamorphic conditions')],
    7:[plate('ch12-slide-009','Chapter 12 slide 9 · earthquake-depth distribution')],
    8:[plate('ch9-slide-035','Chapter 9 slide 35 · evidence for Earth’s age')],
    9:[plate('ch10-slide-056','Chapter 10 slide 56 · Gulf salt'),plate('ch9-slide-004','Chapter 9 slide 4 · stratigraphic sequence')],
    17:[figure('chapter17/stream-exchange-final','Two stream sections with well levels and flow arrows','Practice cross sections · A and B share the same vertical scale. Follow the arrows through each streambed.'),figure('chapter17/lake-exchange','Numbered locations around a lake and stream','Chapter 17 Connect · groundwater and surface-water exchange')],
    18:[figure('chapter13/fig-26','Two Pacific maps with the equator across the middle and South America at right','Chapter 13 slide 26 · map A on the left, map B on the right. Compare the eastern equatorial Pacific.')],
    19:[figure('chapter18/18.02.a1','Layers arch over a fold with a crest in the middle','Exploring Geology · Fig. 18.02.a1 · folded beds'),figure('chapter18/salt-closure','Numbered locations in beds beside a salt body','Chapter 18 Connect · numbered salt-dome section')],
    20:[figure('lecture15/s17-i43','A block bounded by three sets of planar faces','Chapter 15 slide 17 · starting geometry'),figure('lecture15/s17-i45','A rounded core from the same sequence','Chapter 15 slide 17 · later geometry')]
  };
  const scenarios = [
    {letter:'w', title:'Groundwater', stem:'Trace water through an unconfined aquifer to a stream. Use head and the direction of flow to support each conclusion.', prompt:'The stream surface is at 28 m. A nearby shallow well in the same unconfined aquifer stands at 31 m. Describe the saturated zone, the direction of exchange and a source of recharge.', model:'Pores below the water table are saturated. The well has higher head than the stream, so water can flow from the aquifer into this gaining reach. Precipitation that infiltrates to the water table can recharge the aquifer.', rubric:['Locates the saturated zone below the water table.','Uses 31 m versus 28 m to justify flow toward the stream.','Identifies the stream as gaining.','Identifies infiltration reaching the aquifer as recharge.']},
    {letter:'e', title:'El Niño and La Niña', stem:'Orient the two equatorial Pacific maps. Use sea-surface temperature, trade winds and coastal upwelling together.', prompt:'Compare map A and map B with the neutral tropical Pacific. Name each phase and explain the difference in trade winds and eastern upwelling.', model:'Under neutral conditions trades push warm water west and cold water rises in the east. A shows warmth extending east under weaker trades and reduced eastern upwelling, characteristic of El Niño. B shows a stronger eastern cold tongue, stronger trades and enhanced upwelling, characteristic of La Niña.', rubric:['Describes the neutral westward trades and eastern upwelling.','Identifies warm-eastern A as El Niño and cool-eastern B as La Niña.','Explains weaker trades in A and stronger trades in B.','Connects each phase to the direction of change in eastern upwelling.']},
    {letter:'p', title:'Petroleum reservoirs and accumulation', stem:'Trace organic matter from a source through burial and migration. Use the fold and the salt flank to locate a sealed reservoir.', prompt:'Organic-rich shale beneath a folded sandstone reaches 100 °C during burial. A continuous shale seals the fold. Explain generation, migration, the likely accumulation site and the effect of a breached cap.', model:'Suitable organic matter can generate oil within the course oil window at 100 °C given sufficient time. Buoyant hydrocarbons migrate through connected sandstone pores and gather near the closed crest beneath the low-permeability shale. An open fracture through the seal can allow the accumulation to leak.', rubric:['Links a suitable organic-rich source and burial in the oil window.','Describes upward migration through connected pores or fractures.','Places the accumulation in the reservoir near the sealed crest.','Explains how a permeable breach can allow escape.']},
    {letter:'s', title:'Spheroidal weathering', stem:'Compare block shapes, infer the original joint pattern and explain the different rates of retreat.', prompt:'A rounded core with curved weathering rinds sits beside angular blocks bounded by joints. Reconstruct the starting shape and explain how it rounded in place.', model:'Intersecting joints outlined angular, roughly cubic blocks. Water reached a corner on three sides, an edge on two and a flat face on one. Corners therefore retreated first, edges next and faces most slowly. Continued chemical weathering left a rounded core with curved rinds.', rubric:['Infers an angular, joint-bounded starting block.','Explains access from three sides at corners, two at edges and one at faces.','Orders retreat from fastest at corners to slowest on faces.','Connects differential weathering to the rounded core or curved rinds in place.']}
  ];
  function studyTopic(route) {
    if(route==='guide/c1s1') return {href:'#guide/c1s1',sections:['1.1'],linkLabel:'1.1 · Think like a geologist'};
    if (/^T\d+$/.test(route)) {
      const t=L.exam1.topic(route);
      return t&&{scope:'exam1',id:t.id,sections:[],linkLabel:t.title};
    }
    const scope=Number(route.split('.')[0])>=13?'final':'exam2';
    const t=(scope==='final'?L.FINAL_STUDY:L.EXAM2).topics.find(t=>t.sections.includes(route));
    return t&&{scope,id:t.id,sections:t.sections,linkLabel:route};
  }
  function sourcesFor(point) { return [source+':'+point.label]; }
  const units=reading.units.map((entry,i)=>{
    const id='FINAL-'+String(i+1).padStart(2,'0'), ps=entry.keys.map(key=>points.get(key));
    const links=[...new Set(ps.map(p=>p.route))].map(studyTopic).filter(Boolean);
    return Object.assign({},entry,{id,n:i+1,order:i+1,members:[id],points:ps,topics:links,filmTopic:studyTopic(entry.film),sections:[...new Set(ps.map(p=>p.section))],extraSources:ps.map(p=>sourcesFor(p)[0]),figures:figures[i+1]||[],checks:[],skills:[],search:entry.coverage+' '+ps.map(p=>p.label+' '+p.title+' '+p.term).join(' ')});
  });
  // Use the published bank as immutable source material. Final answers are snapshotted under Final-only IDs.
  const known=new Map(L.ITEMS.map(it=>[it.id,it]));
  L.CASES.forEach(cs=>cs.items.forEach(it=>{if(!known.has(it.id))known.set(it.id,Object.assign({media:cs.media},it));}));
  Object.entries(L.EXAM2_REVISED_MOCKS.items).forEach(([id,it])=>known.set(id,it));
  const mckey=(key,v)=>'final-focus-'+key+'-'+v;
  function question(p,variant,unit) {
    const short=p.key.replace(/^q/,''), record=L.FINAL_FOCUS_QUESTIONS[short+variant], id=mckey(p.key,variant);
    if(!record)throw Error('Missing Final question '+id);
    let item;
    if(record.source) {
      const prior=known.get(record.source);
      if(!prior)throw Error('Missing course-bank item '+record.source);
      item=L.util.clone(prior);
      delete item.caseId;
      item.sourceItem=prior.id;
    } else {
      item={t:'mc',q:record.q,o:record.choices.map((t,i)=>({t,ok:i===0})),x:p.body};
      // The evidence used in a question stays visible before checking; the interpretation belongs in feedback.
      if(short==='p3'&&(variant==='a'||variant==='c'))item.media=figures[19][1];
      else if(short==='p3'&&variant==='b')item.media=figures[19][0];
      if(['e2','e3'].includes(short))item.media=figures[18][0];
      if(short==='w3')item.media=figures[17][0];
      if(['s1','s2','s3'].includes(short))item.media=figures[20];
      if(short==='s1')item.classFigure='spheroidal-weathering';
      if(short==='p3'||short==='e2'||short==='e3'||short==='w3')item.classFigure=unit.privateKey;
    }
    Object.assign(item,{id,examId:'final',c:p.concept,focusSection:unit.n,masteryRoot:'final-'+p.key,s:[...new Set(sourcesFor(p).concat(item.s||[]))],tier:2});
    items[id]=item;
    return id;
  }
  units.forEach(unit=>{
    unit.points.forEach(p=>{
      const variantKeys=p.key.startsWith('q')?'abcde':'abc';
      for(const v of variantKeys)question(p,v,unit);
      const versions=p.key.startsWith('q')?['a','c']:['a','b'];
      unit.checks.push({key:p.key,label:p.label+' · '+p.title,items:versions.map(v=>mckey(p.key,v))});
      if(p.key==='q33'){
        for(const v of ['f','g'])question(p,v,unit);
        unit.checks[0].label='Q33 · Identify orbital changes';
        unit.checks.push({key:'ice-feedback',label:'Q33 · Trace the ice–albedo feedback',items:['f','g'].map(v=>mckey(p.key,v))});
      }
    });
    unit.skills=unit.checks.map(c=>c.label);
  });
  function group(n,section,title,stem,ids,points) {
    return {n,section,title,stem,ids,points,weights:Object.fromEntries(ids.map(id=>[id,points/ids.length]))};
  }
  const mockDescriptions={A:'Trace the processes and identify features from the evidence.',B:'Apply the same objectives to a second set of multiple-choice problems.',C:'Use a third set of multiple-choice problems to check what you retained.'};
  ['A','B','C'].forEach((form,f)=>{
    const groups=Array.from({length:40},(_,idx)=>{
      const key='q'+(idx+1),p=points.get(key);
      return group(idx+1,'mc',p.title,'',[mckey(key,['b','d','e'][f])],2);
    });
    scenarios.forEach((s,i)=>{
      const unit=units[16+i],p=unit.points[0],written='final-investigation-'+s.letter+'-explain';
      items[written]={id:written,t:'teach',q:s.prompt,model:s.model,rubric:s.rubric,c:p.concept,s:sourcesFor(p),examId:'final',focusSection:unit.n,tier:2,media:unit.figures,classFigure:unit.privateKey,masteryRoot:written};
      groups.push(group(41+i,'inv',s.title,s.stem,unit.points.map(pt=>mckey(pt.key,'c')).concat(written),5));
    });
    forms[form]={description:mockDescriptions[form],groups};
  });
  // Phrases selected for individual review points. A changed sentence simply keeps its original text.
  const emphasis={q2:'New crust forms at the ridge and moves outward on both sides.',q5:'the thicker one extends both higher above and farther below the surface',q7:'Slow cooling at depth gives early crystals time to grow.',q10:'Adding water shifts the solidus to a lower temperature.',q15:'slate, phyllite, schist and gneiss',q17:'A band of increasing depths records the direction of dip.',q23:'Evaporation concentrated the brine and left salt.',q30:'Slower flow along the inner bank deposits sediment.',q32:'Slightly acidic water dissolves calcite',q33:'Growing ice reflects more sunlight and amplifies cooling.',q35:'Heavy coastal pumping lowers that head',q37:'connected pathways for migration',q39:'lignite, subbituminous coal, bituminous coal and anthracite',w2:'Water flows from higher head toward lower head.',e2:'Weaker trade winds allow warm water to extend farther east.',p1:'approximately 60–150 °C',s3:'Corners retreat fastest, then edges, then faces.'};
  function markedBody(p){
    const body=esc(p.body), phrase=emphasis[p.key];
    return phrase&&p.body.includes(phrase)?body.replace(esc(phrase),'<mark class="e2-study-emphasis">'+esc(phrase)+'</mark>'):body;
  }
  const pluralTerms=new Set(['q2','q27','q33','e1','s2']);
  function definitionVerb(p){
    if(pluralTerms.has(p.key))return ' are ';
    if(p.key==='q22'||p.key==='q26')return ' means that ';
    if(p.key==='q38')return ' describes ';
    if(p.key==='q20')return ' means ';
    return ' is ';
  }
  function readingHTML(unit){
    const parts=unit.points.map(p=>{
      const spot=p.key==='q12'?'The projected review explicitly lists this topic. The separate spoken cue between shoreline change and grain transport is indistinct.':'';
      return '<section class="card pilot-section-card e2-focus-lesson" data-focus-reading="'+unit.n+'"><section class="e2-note-group"><p class="eyebrow">'+esc(p.label)+'</p><h2 class="e2-note-heading">'+esc(p.title)+'</h2><ul class="e2-note-points"><li><mark class="pilot-term">'+esc(p.term)+'</mark>'+definitionVerb(p)+'<mark class="study-definition">'+esc(p.meaning)+'</mark>.</li><li>'+markedBody(p)+'</li><li class="pilot-checkpoint"><b class="pilot-check-label">Check your reasoning</b>'+esc(p.checkpoint)+'</li>'+(spot?'<li class="pilot-checkpoint"><b class="pilot-check-label">Source note</b>'+esc(spot)+'</li>':'')+'</ul></section><div class="pilot-card-source"><details class="e2-source"><summary>Course sources</summary><ul><li>December 3 final review · '+esc(p.label)+'</li>'+p.refs.map(s=>'<li>'+esc(s)+'</li>').join('')+'</ul></details></div><footer class="pilot-section-practice"><button class="btn pri" data-focus-practice="'+unit.id+'">Check this Focus section</button></footer></section>';
    }).join('');
    return L.studyOutline.keyHTML(unit.points.some(p=>emphasis[p.key]&&p.body.includes(emphasis[p.key])),true)+'<div class="pilot-reading-stack">'+parts+'</div>';
  }
  function filmHTML(unit){
    const t=unit.filmTopic;if(!t)return '';
    if(t.scope==='final')return L.finalExam.filmHTML(L.finalExam.topic(t.id));
    if(t.scope==='exam2')return L.exam2.filmHTML(L.exam2.topic(t.id));
    return L.animatedDiagrams.forTopic(t.id);
  }
  function wireFilm(main,unit){
    if(!unit)return;
    if(unit.privateKey)L.finalClassFigures?.panel(main,unit.privateKey);
    const t=unit.filmTopic;if(!t)return;
    if(t.scope==='final')L.finalExam.wireFilm(main,L.finalExam.topic(t.id));
    else if(t.scope==='exam1')L.animatedDiagrams.wire(main);
    else {
      const topic=L.exam2.topic(t.id);
      const chapterPlayers={7:L.ch7SectionMotion,8:L.ch8SectionMotion,9:L.ch9SectionMotion,10:L.ch10SectionMotion,11:L.ch11Motion,12:L.ch12Motion};
      chapterPlayers[topic.ch]?.wire(main);
    }
  }
  function intro(){
    return '<p class="lede">Work through the 40 numbered topics and the four investigations from the December 3 review. Related topics share a section. Practice each investigation in the order it was discussed in class.</p><details class="card"><summary>Review scope and investigation order</summary><p>Multiple choice is worth 80 points. The four investigations together are worth 20. Their spoken order was groundwater, El Niño and La Niña, petroleum, then spheroidal weathering. The slides number those topics 4, 1, 3 and 2, respectively.</p></details>';
  }
  function setsHTML(active,score,status,nav){
    const runs=L.store.load().examRuns.filter(r=>r.examId==='final'&&r.blueprint==='40mc-4inv-80-20');
    return '<p class="eyebrow">December 3 cumulative review</p><h1>Final Exam · Mocks</h1>'+nav+status+'<p class="lede">40 multiple-choice questions × 2 points, followed by four investigations worth 20 points in total.</p><section class="card"><h2>Practice the reviewed structure</h2><p>Each form uses a different set of 40 multiple-choice questions. The four figure investigations recur so you can practice interpreting the evidence again. Write the explanation before opening the rubric. First answers and corrections are saved separately.</p><p>'+esc(practiceNote)+'</p></section>'+(active&&score(active).unanswered?'<section class="card"><h2>Continue your saved mock</h2><button class="btn pri" data-e2-final-run="'+esc(active.id)+'">Resume '+esc(active.title)+'</button></section>':'')+'<div class="exam-sets">'+Object.keys(forms).map(k=>'<article class="card"><h2>Form '+k+'</h2><p>44 question groups · 80 MC points + 20 investigation points.</p><p>'+mockDescriptions[k]+'</p><p class="small muted">'+runs.filter(r=>r.form===k).length+' saved run(s).</p><button class="btn pri" data-e2-final-start="'+k+'">Start form '+k+'</button></article>').join('')+'</div><details class="card"><summary>Point-by-point review coverage</summary><ol>'+forms.A.groups.map(g=>'<li>'+esc(g.title)+'</li>').join('')+'</ol><a href="#final/focus">Open the complete focus map</a></details>';
  }
  function missedMocks(){
    return L.store.load().examRuns.filter(r=>r.examId==='final'&&r.blueprint==='40mc-4inv-80-20').map(r=>({id:r.id,title:r.title,count:Object.values(r.answers).filter(a=>{const last=L.exam1.latest(a);return last?.grade&&!last.grade.ok;}).length})).filter(r=>r.count).reverse();
  }
  L.FINAL_FOCUS={version:'final-20261203-v1',units,items,mocks:{version:'20261203',forms,items},scoringNote:practiceNote,readingHTML,filmHTML,wireFilm,intro,setsHTML,missedMocks};
  L.finalFocus=L.makeReviewLane('final',L.FINAL_FOCUS);
  L.EXAMS.final.mocks=true;
})(window.L);
