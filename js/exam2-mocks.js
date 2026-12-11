/* Exam 2 review forms use the shared item renderer, grading and course record. */
(function(L){
'use strict';
L.CONFIG.version='4.9.4 · Consolidated Exam 2 Focus (2026-10-31)';
if(L.CH12)L.CH12.limits=L.CH12.limits.map(function(text){return text.indexOf('Full Exam 2 mocks remain deferred')===0?'The October 29 review is integrated into the focus section and final 35 + 9 mocks.':text;});
function makeReviewLane(scope, course){
var isFinal=scope==='final', label=isFinal?'Final Exam':'Exam 2', mcCount=isFinal?40:35, invCount=isFinal?4:9, mcPoints=isFinal?80:70, invPoints=isFinal?20:30;
var blueprint=isFinal?'40mc-4inv-80-20':'35mc-9inv-70-30', readPrefix=isFinal?'final-focus-':'e2-focus-';
var U=L.util,E=L.engine,S=L.store,I=L.itemUI,esc=U.esc;
function data(){return course||L.EXAM2_FINAL;}
function mockData(){return isFinal?course.mocks:L.EXAM2_REVISED_MOCKS;}
function byId(id){return S.load().examRuns.find(function(r){return r.id===id&&r.examId===scope;});}
function active(){return byId((S.load().examActiveByExam||{})[scope]);}
function resolve(r,id){return E.resolve({id:id,snapshot:r.items&&r.items[id]});}
function save(r){if(r)r.updated=Date.now();S.save();var el=document.querySelector&&document.querySelector('#examSave');if(el){el.textContent=S.ok()?'Saved in this browser · first answers and drafts retained.':'Saving failed. Keep this tab open and export a backup from Data.';el.className='small '+(S.ok()?'muted':'noc');}}
function first(r,id){var a=r.answers[id];return a&&a.first&&a.first.grade?a.first:null;}
function score(r){
 var s={mc:0,inv:0,auto:0,self:0,autoMax:0,selfMax:0,checked:0,total:0,groups:0,unanswered:0,corrected:0};
 r.groups.forEach(function(g){var complete=true;g.ids.forEach(function(id){var it=resolve(r,id),f=first(r,id),w=g.weights[id],a=r.answers[id];s.total++;if(it.t==='teach')s.selfMax+=w;else s.autoMax+=w;
  if(!f){s.unanswered++;complete=false;return;}s.checked++;var earned=Math.max(0,Math.min(1,f.grade.sc||0))*w;s[g.section==='mc'?'mc':'inv']+=earned;s[f.self?'self':'auto']+=earned;
  var last=L.exam1.latest(a);if(!f.grade.ok&&last&&last.grade&&last.grade.ok)s.corrected++;
 });if(complete)s.groups++;});s.points=s.mc+s.inv;return s;
}
function start(form){
 var f=mockData().forms[form];if(!f)throw Error('Unknown '+label+' form');
 var r={id:scope+'-final-'+Date.now().toString(36)+'-'+Math.random().toString(36).slice(2,8),examId:scope,version:mockData().version,title:f.title || label+(isFinal?' · Form ':' · Revised Form ')+form,form:form,mode:'review',blueprint:blueprint,groups:U.clone(f.groups),items:{},answers:{},orders:{},matchOrders:{},flags:{},cur:0,started:Date.now(),updated:Date.now(),finished:null,scoringNote:data().scoringNote};
 r.groups.forEach(function(g){g.ids.forEach(function(id){var it=E.resolve({id:id,snapshot:mockData().items[id]});if(!it)throw Error('Missing form item '+id);r.items[id]=U.clone(it);if(it.worksheetKey){var original=L.finalWorksheets.prompt(it.worksheetKey,it.worksheetPart);if(original)r.items[id].q=esc(original);}if(it.o)r.orders[id]=I.makeOrder(it);if(it.t==='match')r.matchOrders[id]=U.shuffleNotIdentity(U.uniq(it.pairs.map(function(p){return p[1];}).concat(it.extra||[])));});});
 var state=S.load();state.examRuns.push(r);state.examActiveByExam=state.examActiveByExam||{};state.examActiveByExam[scope]=r.id;save(r);return r;
}
function activate(id){var r=byId(id);if(!r)return;if(r.focusTrack===FOCUS_TRACK){L.app.go(scope+'/focus/'+focusUnit(r.focusUnit).n+'/check/'+r.id);return;}S.load().examActiveByExam=S.load().examActiveByExam||{};S.load().examActiveByExam[scope]=r.id;save(r);L.app.go(scope+'/take');}
function round(n){return Number(n.toFixed(2));}
function nav(){return '<nav class="row e2-final-links" aria-label="'+label+' focus"><a class="btn" href="#'+scope+'">Study</a><a class="btn" href="#'+scope+'/focus">'+label+' focus</a><a class="btn" href="#'+scope+'/sets">Final mocks</a><a class="btn" href="#'+scope+'/history">Saved history</a></nav>';}
function status(){return L.exam1.ui.status();}
function historyCard(r){if(r.focusTrack===FOCUS_TRACK)return focusHistoryCard(r);var s=score(r);return '<article class="card"><h2>'+esc(r.title)+'</h2><p>'+s.groups+'/44 question groups checked · '+s.checked+'/'+s.total+' response components'+(s.unanswered?' · in progress':' · complete')+'</p><p>First-answer points: '+round(s.mc)+'/'+mcPoints+' MC + '+round(s.inv)+'/'+invPoints+' investigations. '+s.corrected+' corrected components.</p><p class="small muted">'+new Date(r.started).toLocaleString()+(s.selfMax?' · historical written rubric credit is self-assessed.':' · multiple-choice responses are checked automatically.')+'</p><div class="row"><button class="btn" data-e2-final-run="'+esc(r.id)+'">'+(s.unanswered?'Resume':'Inspect answers')+'</button><a class="btn" href="#'+scope+'/result/'+esc(r.id)+'">Summary</a></div></article>';}
function setsHTML(){
 if(isFinal)return course.setsHTML(active(),score,status(),nav());
 var runs=S.load().examRuns.filter(function(r){return r.examId===scope&&r.blueprint===blueprint;}),r=active();
 return '<p class="eyebrow">November 3, 2026 · Chapters 7–12</p><h1>Exam 2 · Final mocks</h1>'+nav()+status()+'<p class="lede">35 multiple-choice questions × 2 points, followed by 9 investigations worth 30 points. Each form covers every point in the October 29 review.</p><section class="card"><h2>Practice the reviewed structure</h2><p>The 35 regular multiple-choice questions are different in Forms A, B and C and are reserved for these mocks. Diagram investigations intentionally recur to rehearse the reviewed tasks. You get immediate feedback after checking each response. Choose confidence before checking. Drafts, first answers, corrections and complete question versions are saved.</p><p>'+esc(data().scoringNote)+'</p><p>No exam duration was confirmed, so these forms are self-paced. Your earlier runs retain their original questions and scoring.</p></section>'+(r&&score(r).unanswered?'<section class="card"><h2>Continue your saved mock</h2><button class="btn pri" data-e2-final-run="'+r.id+'">Resume '+esc(r.title)+'</button></section>':'')+'<div class="exam-sets">'+Object.keys(mockData().forms).map(function(f){return '<article class="card"><h2>Form '+f+'</h2><p>44 question groups · 70 MC points + 30 investigation points.</p><p>'+esc(mockData().forms[f].description)+'</p><p class="small muted">'+runs.filter(function(r){return r.form===f;}).length+' saved run(s).</p><button class="btn pri" data-e2-final-start="'+f+'">Start form '+f+'</button></article>';}).join('')+'</div>'+mockCoverageHTML()+'<details class="card"><summary>Coverage and evidence limits</summary><p>All 39 note headings and their 45 detailed review points are mapped in the coverage list above. The review’s repeated diagram applications are preserved in the mocks; the Focus study path consolidates them. The transcript establishes 35 multiple-choice questions worth 70 points and 9 investigations worth 30 points. Exact wording, final figure selection, investigation subpart counts/weights and duration are not specified in the transcript. The supplied lecture PowerPoints now provide the actual figures in these forms; prompts and answer choices are original practice. EEZ law is excluded; nodule/vent-sulfide geology remains included.</p><a href="#'+scope+'/focus">Open the complete focus map</a></details>';
}
function mockCoverageHTML(){return '<details class="card"><summary>Point-by-point review coverage · all three forms</summary><p>Topic slots follow the review’s first appearances. Repeated applications remain in the investigations. Q1–35 are regular multiple choice; Q36–44 are the nine investigation groups. Placement and subpart weights are practice arrangements.</p><ol>'+mockData().coverage.map(function(row){return '<li>'+esc(row.title)+' · <b>'+row.slots.map(function(n){return 'Q'+n;}).join(', ')+'</b></li>';}).join('')+'</ol></details>';}
// Each distinct Focus skill has one home; saved question versions remain untouched.
var FOCUS_TRACK=scope+'-focus-v1',FOCUS_PLAN=isFinal?course.version:L.EXAM2_FOCUS_PLAN.version,focusGroupsCache;
function focusGroups(){
 if(isFinal)return course.units;
 if(focusGroupsCache)return focusGroupsCache;
 focusGroupsCache=L.EXAM2_FOCUS_PLAN.groups.map(function(g,index){
  var members=g.members.map(function(n){return data().units.find(function(u){return u.n===n;});}),base=U.clone(members[0]),unique=function(xs,key){var seen={};return xs.filter(function(x){var k=key?x[key]:x;if(seen[k])return false;seen[k]=true;return true;});};
  base.n=g.n;base.id='E2-'+String(g.n).padStart(2,'0');base.order=index+1;base.title=g.title;base.members=members.map(function(u){return u.id;});base.checks=g.checks;base.skills=g.checks.map(function(c){return c.label;});
  ['terms','sections','extraSources'].forEach(function(k){base[k]=unique(members.reduce(function(a,u){return a.concat(u[k]||[]);},[]));});
  base.topics=unique(members.reduce(function(a,u){return a.concat(u.topics||[]);},[]),'id');
  base.figures=unique(members.reduce(function(a,u){return a.concat(u.figures||[]);},[]),'src');
  // Foliation/lineation belongs with fabrics, even though the former map placed it under exhumation.
  if(g.n===21){var fabric=data().units.find(function(u){return u.n===12;}).figures[0];base.figures=unique(base.figures.concat([fabric]),'src');}
  if(g.explain)base.explain=g.explain;if(g.trap)base.trap=g.trap;return base;
 });return focusGroupsCache;
}
function focusUnit(id){var old=data().units.find(function(u){return u.id===id||String(u.n)===String(id)||String(u.n).padStart(2,'0')===String(id);});return old&&focusGroups().find(function(g){return g.members.indexOf(old.id)>=0;});}
function focusPool(u){return u.checks.map(function(c){return {root:'focus-skill-'+u.id+'-'+c.key,label:c.label,items:c.items.map(function(id){var it=E.resolve({id:id,snapshot:isFinal&&course.items[id]});if(!it||it.t!=='mc')throw Error('Invalid Focus item '+id);return it;})};});}
function focusSection(id){
 var u=focusUnit(id);if(!u)return null;var pool=focusPool(u),lookup={};pool.forEach(function(p){p.items.forEach(function(it){lookup[it.id]=p.root;});});
 var allRuns=S.load().examRuns.filter(function(r){return r.focusTrack===FOCUS_TRACK && !r.walkthroughRecall && !r.walkthroughWorksheet;});
 var current=allRuns.filter(function(r){return r.focusPlan===FOCUS_PLAN&&(r.focusUnits?r.focusUnits.includes(u.id):r.focusUnit===u.id);});
 var legacy=allRuns.filter(function(r){return r.focusPlan!==FOCUS_PLAN&&(u.members.indexOf(r.focusUnit)>=0||Object.keys(r.answers||{}).some(function(i){return lookup[i]&&r.answers[i].first;}));});
 var runs=current.concat(legacy),attempts=E.allAttempts({attempts:[],examRuns:allRuns,teach:{}}).filter(function(a){return lookup[a.i];}),anchor=pool[0].items[0].c;
 // Remap only this disposable read model: one item can qualify for just one skill/section.
 var scoped={focusTrack:FOCUS_TRACK,attempts:attempts.map(function(a){return Object.assign({},a,{c:anchor,root:lookup[a.i]});}),examRuns:[],teach:{},masteryCredits:{}};
 var st=E.conceptStats(scoped,true)[anchor],good={},review={};attempts.slice().sort(function(a,b){return (a.t||0)-(b.t||0);}).forEach(function(a){var root=lookup[a.i];if(!a.ok)review[root]=true;else if(!a.h&&!a.correction&&a.cf!=='l'){good[root]=true;review[root]=false;}});
 var correct=pool.filter(function(p){return good[p.root];}).length,mastered=pool.length>=2&&correct===pool.length&&st.earned;
 var flags=S.load().guideRead,read=!!flags[readPrefix+'group-'+u.id]||u.members.every(function(id){return !!flags[readPrefix+id];});
 return {id:u.id,n:u.n,title:u.title,diagram:!!u.figures.length,read:read,runs:runs,currentRuns:current,legacyRuns:legacy,attempts:attempts,pool:pool,stats:st,good:good,review:review,correct:correct,total:pool.length,mastered:!!mastered,practiced:attempts.length>0,needs:pool.some(function(p){return review[p.root];}),firstCorrect:attempts.filter(function(a){return !a.correction&&a.ok;}).length,firstTotal:attempts.filter(function(a){return !a.correction;}).length};
}
function focusProgress(){var rows=focusGroups().map(function(u){return focusSection(u.id);}),diagrams=rows.filter(function(r){return r.diagram;});return {rows:rows,total:rows.length,checks:rows.reduce(function(n,r){return n+r.total;},0),correct:rows.reduce(function(n,r){return n+r.correct;},0),started:rows.filter(function(r){return r.runs.length>0;}).length,mastered:rows.filter(function(r){return r.mastered;}).length,needs:rows.filter(function(r){return r.needs;}).length,read:rows.filter(function(r){return r.read;}).length,practiced:rows.filter(function(r){return r.practiced;}).length,diagramTotal:diagrams.length,diagramRead:diagrams.filter(function(r){return r.read;}).length};}
function focusNote(id,run){if(run&&run.focusPlan!==FOCUS_PLAN)return 'Saved earlier pass. Eligible answers count once toward their matching skills in the consolidated Focus review.';var p=focusSection(id);return (p.mastered?'Section mastery earned. ':p.correct+'/'+p.total+' skills checked correctly at medium/high confidence. ')+(p.needs?'A missed skill needs review. ':'')+'Each skill counts in one Focus section only.';}
function startFocus(id,fresh){
 var u=focusUnit(id);if(!u)throw Error('Unknown Focus section');var progress=focusSection(u.id),runs=progress.currentRuns,unfinished=runs.slice().reverse().find(function(r){return !r.focusUnits&&L.exam1.metrics(r).unanswered;});if(!fresh&&unfinished)return unfinished;
 return createFocus([progress],fresh);
}
function createFocus(sections,fresh){
 var u=focusUnit(sections[0].id);
 var r={id:scope+'-focus-'+Date.now().toString(36)+'-'+Math.random().toString(36).slice(2,8),examId:scope,focusTrack:FOCUS_TRACK,focusPlan:FOCUS_PLAN,focusUnit:u.id,title:label+' Focus · '+u.title,mode:'focus',groups:[],items:{},answers:{},orders:{},matchOrders:{},flags:{},cur:0,started:Date.now(),updated:Date.now(),finished:null};
 if(sections.length>1){r.focusUnits=sections.map(function(section){return section.id;});r.title=label+' Focus · Selected sections ('+sections.length+')';}
 sections.forEach(function(progress){
 var pool=progress.pool,remaining=pool.filter(function(p){return !progress.good[p.root]||progress.review[p.root];});
 if(!fresh&&remaining.length)pool=remaining;
 pool.forEach(function(p){var seen=progress.attempts.filter(function(a){return p.items.some(function(it){return it.id===a.i;})&&!a.correction;}).length,it=p.items[seen%p.items.length];r.groups.push({n:r.groups.length+1,section:'drill',ids:[it.id],focusSkill:p.root});r.items[it.id]=U.clone(it);r.orders[it.id]=I.makeOrder(it);});});S.load().examRuns.push(r);save(r);return r;
}
function startWalkthrough(unit,n,worksheet) {
 var ids=worksheet ? course.mocks.forms.Walkthrough.groups.find(g=>g.section==='inv' && course.items[g.ids[0]].focusSection===unit.n).ids :
   (n ? [L.finalWalkthrough.focusId(n)] : unit.points.map(p=>L.finalWalkthrough.focusId(Number(p.key.slice(1)))));
 var state=S.load();
 var existing=state.examRuns.slice().reverse().find(r=>r.focusTrack===FOCUS_TRACK && (worksheet?r.walkthroughWorksheet:r.walkthroughRecall) &&
   r.focusUnit===unit.id && r.groups.map(g=>g.ids[0]).join('|')===ids.join('|') && L.exam1.metrics(r).unanswered);
 if(existing) return existing;
 var pool=ids.map(id=>{
   var it=U.clone(course.items[id]);
   if(it.worksheetKey){var original=L.finalWorksheets.prompt(it.worksheetKey,it.worksheetPart);if(original)it.q=esc(original);}
   return {root:id,items:[it]};
 });
 var progress={id:unit.id,pool:pool,good:{},review:{},attempts:[]};
 var run=createFocus([progress],true);
 run.walkthroughRecall=!worksheet;run.walkthroughWorksheet=worksheet;
 run.title=label+(worksheet?' ILEA · ':' Walkthrough recall · ')+unit.title;
 save(run);return run;
}
function focusHistoryCard(r){var m=L.exam1.metrics(r),u=focusUnit(r.focusUnit);return '<article class="card"><h2>'+esc(r.title)+'</h2><p>'+m.checked+'/'+m.total+' questions checked · '+m.autoCorrect+' correct on first answer · '+m.corrected+' corrected.</p><p class="small muted">'+new Date(r.started).toLocaleString()+' · '+(r.focusPlan===FOCUS_PLAN?'Consolidated Focus check.':'Earlier pass · original answers and drafts preserved.')+'</p><button class="btn" data-e2-final-run="'+esc(r.id)+'">'+(m.unanswered?'Resume section check':'Inspect section answers')+'</button><a class="btn" href="#'+scope+'/focus/'+u.n+'">Section progress</a></article>';}
function takeFocus(main,id,runId){
 var u=focusUnit(id),r=byId(runId);if(!u||!r||r.focusTrack!==FOCUS_TRACK||focusUnit(r.focusUnit).id!==u.id){main.innerHTML='<h1>Section check unavailable</h1>'+nav();return;}
 r.cur=Math.max(0,Math.min(r.cur,r.groups.length-1));var g=r.groups[r.cur],m=L.exam1.metrics(r),back=r.focusUnits?scope+'/focus':scope+'/focus/'+u.n;
 main.innerHTML='<p class="eyebrow">Independent '+label+' Focus · '+u.id+'</p><h1>'+esc(r.focusUnits?r.title:u.title)+'</h1>'+nav()+status()+'<p>Question '+(r.cur+1)+' of '+r.groups.length+' · '+m.checked+' checked · '+m.autoCorrect+' correct on first answer.</p><p class="small muted">'+esc(r.walkthroughRecall?'An independent first answer at medium or high confidence counts toward walkthrough mastery.':r.walkthroughWorksheet?'Write each response before checking its rubric.':r.focusUnits?'Each answer counts toward its original Focus section.':focusNote(u.id,r))+'</p><div class="row"><a class="btn" href="#'+back+'">Save &amp; return</a><a class="btn" href="#'+scope+'/focus">Focus progression</a></div><div class="e2-final-answer" id="e2-focus-answer"></div><div class="row spread"><button class="btn" id="e2-focus-prev" '+(!r.cur?'disabled':'')+'>← Previous</button><button class="btn pri" id="e2-focus-next">'+(r.cur===r.groups.length-1?'View Focus progress':'Next question →')+'</button></div><details class="card question-map"><summary>Section question map</summary><nav class="mocknav exam-nav" aria-label="Section questions">'+r.groups.map(function(g,n){return '<button class="'+(n===r.cur?'cur ':'')+(first(r,g.ids[0])?(first(r,g.ids[0]).grade.ok?'r-ok':'r-no'):'')+'" data-focus-q="'+n+'">'+(n+1)+'</button>';}).join('')+'</nav></details>';
 if(r.focusPlan!==FOCUS_PLAN)main.querySelector('#e2-focus-answer').insertAdjacentHTML('beforebegin','<section class="card"><h2>This is an earlier saved pass</h2><p>Your original questions and draft are preserved here. The streamlined review removes repeated and unrelated checks.</p><button class="btn pri" data-focus-practice="'+u.id+'">Switch to consolidated section</button></section>');
 var worksheetFigure=r.walkthroughWorksheet && (resolve(r,g.ids[0]).worksheetKey || u.figureKey);
 if(r.walkthroughWorksheet)main.querySelector('#e2-focus-answer').insertAdjacentHTML('beforebegin',L.finalWorksheets.picture(worksheetFigure));
 main.querySelector('#e2-focus-prev').onclick=function(){r.cur--;save(r);L.app.route();window.scrollTo(0,0);};
 main.querySelector('#e2-focus-next').onclick=function(){if(r.cur<r.groups.length-1){r.cur++;save(r);L.app.route();window.scrollTo(0,0);}else{if(!L.exam1.metrics(r).unanswered)r.finished=Date.now();save(r);L.app.go(back);}};
 main.querySelectorAll('[data-focus-q]').forEach(function(b){b.onclick=function(){r.cur=+b.dataset.focusQ;save(r);L.app.route();};});
 L.exam1.renderAnswer(main.querySelector('#e2-focus-answer'),r,g.ids[0],r.walkthroughWorksheet?'Worksheet question '+g.n:r.walkthroughRecall?'Walkthrough recall':'Section question '+g.n,worksheetFigure || undefined);
}
function bar(label,n,total){return '<div class="progress" role="progressbar" aria-label="'+esc(label)+'" aria-valuemin="0" aria-valuemax="'+total+'" aria-valuenow="'+n+'"><i style="width:'+U.pct(n,total)+'%"></i></div>';}
function focusOverview(p){
 var next=p.rows.find(function(r){return r.needs;})||p.rows.find(function(r){return !r.mastered&&r.currentRuns.some(function(run){return L.exam1.metrics(run).unanswered;});})||p.rows.find(function(r){return !r.mastered;});
 return '<section class="card e2-focus-overview"><h2>'+label+' Focus progression</h2><div class="e2-focus-metrics"><div><b>'+p.mastered+'/'+p.total+'</b><span>Sections mastered</span>'+bar('Independent Focus sections mastered',p.mastered,p.total)+'</div><div><b>'+p.correct+'/'+p.checks+'</b><span>Skills checked · '+U.pct(p.correct,p.checks)+'% done</span>'+bar('Distinct Focus skills checked',p.correct,p.checks)+'</div><div><b>'+p.diagramRead+'/'+p.diagramTotal+'</b><span>Diagram topics studied</span>'+bar('Diagram topics studied',p.diagramRead,p.diagramTotal)+'</div></div><p>'+(p.needs?'<b class="warn">'+p.needs+' section'+(p.needs===1?' needs':'s need')+' review.</b>':p.started?'Your answers and drafts are saved.':'Choose a section to start your checks.')+'</p><p class="small muted">One home per skill. Check each skill correctly without assistance at medium/high confidence. Earlier Focus answers carry into their matching skills once; chapter work and mock scores stay separate. Reading is saved separately.</p><div class="row">'+(next?'<a class="btn pri" href="#'+scope+'/focus/'+next.n+'">'+(next.needs?'Review next: ':'Continue: ')+esc(next.title)+'</a>':'')+'<a class="btn" href="#data">Back up progress</a></div></section>';
}
function focusUnitProgress(row){
 var m=row.mastered?'Mastered':row.needs?'Needs review':row.runs.length?'In progress':'Not started';
 return '<div class="e2-focus-record"><p class="small"><b>'+m+'</b> · '+(row.read?'Studied':'Not marked studied')+'</p>'+bar(row.title+' independent mastery checks',row.correct,row.total)+'<p class="small">'+row.correct+'/'+row.total+' skills checked at medium/high confidence'+(row.mastered&&row.needs?' · <b class="warn">Recent miss needs review</b>':'')+'</p><details class="mastery-details"><summary>Skill checklist</summary><ul>'+row.pool.map(function(p){return '<li>'+(row.good[p.root]?'✓ ':'○ ')+esc(p.label)+(row.review[p.root]?' · needs review':'')+'</li>';}).join('')+'</ul><p>Each skill needs one unassisted correct check at medium/high confidence. Alternate versions count toward the same skill. Corrections preserve the original answer; use a later pass to check independently. Completed skills are skipped unless you choose to practice the whole section again.</p><p>Previous Focus answers count only toward matching skills here. These checks do not fill any other section, chapter or mock mastery.</p></details></div>';
}
function focusHTML(id){
 var progress=focusProgress(),us=focusGroups(),unit=id&&focusUnit(id);
 var h='<p class="eyebrow">'+(isFinal?'December 3':'October 29')+' review · GEOL 1001-002</p><h1>'+label+' focus'+(unit?' · '+esc(unit.title):'')+'</h1>'+nav()+status();
 if(!unit){h+=focusOverview(progress);h+=(isFinal?course.intro():'<p class="lede">25 focused sections · 72 distinct skill checks. Related points from the professor’s review are grouped together; repeated mentions do not create another mastery requirement.</p><details class="card"><summary>What changed in this review</summary><p>The earlier 45-unit map reused questions across several sections. It is now consolidated by learning objective. Each question belongs to one section, and equivalent questions are alternate practice for one skill. The full review coverage, original lecture diagrams and saved answers remain available.</p><p>These are study groups, not a prediction of the exam’s question count. The final mocks retain the reviewed 35 multiple-choice + 9 investigation structure.</p></details>')+'<div class="row e2-focus-filters"><label>Filter focus sections <input id="e2-focus-search" type="search" placeholder="Topic, skill or section"></label><label>Progress <select id="e2-focus-filter"><option value="all">All focus sections</option><option value="unread">Not marked studied</option><option value="unpracticed">Practice not checked</option><option value="unfinished">Not mastered</option><option value="mastered">Mastered</option><option value="review">Needs review</option><option value="diagrams">Diagram topics</option></select></label></div><div class="row"><button class="btn pri" id="e2-focus-mixed" disabled>Check selected sections</button><button class="btn" id="e2-focus-clear" disabled>Clear selection</button><span id="e2-focus-selected" role="status">0 selected</span></div><p id="e2-focus-count" role="status">'+us.length+' focus sections</p><div class="e2-focus-grid">'+us.map(function(u){var row=progress.rows.find(function(r){return r.id===u.id;});return '<article class="card" data-focus-card data-focus-id="'+u.id+'" data-search="'+esc((u.title+' '+(u.search||'')+' '+u.skills.join(' ')+' '+u.sections.join(' ')).toLowerCase())+'"><p class="eyebrow">Section '+u.order+' · '+(u.coverage||u.sections.join(', '))+'</p><h2><a href="#'+scope+'/focus/'+u.n+'">'+esc(u.title)+'</a></h2>'+focusUnitProgress(row)+'<label><input type="checkbox" data-focus-select="'+u.id+'" aria-label="Include '+esc(u.title)+'"> Include in concept check</label><div class="row"><a class="btn" href="#'+scope+'/focus/'+u.n+'">Study this section</a><button class="btn" data-focus-practice="'+u.id+'">'+(row.mastered&&!row.needs?'Practice section again':'Check remaining skills')+'</button></div></article>';}).join('')+'</div><p id="e2-focus-empty" hidden>No matching sections. Clear the filter or try a geological term.</p>';return h;}
 var section=focusSection(unit.id);
 if(isFinal&&!unit.figureKey){
   var walk=L.finalWalkthrough.progress(), done=unit.points.filter(p=>walk.passed.has(L.finalWalkthrough.focusId(Number(p.key.slice(1))))).length;
   h+='<section class="card"><h2>Walkthrough mastery</h2><p>'+done+' / '+unit.points.length+' reviewed questions passed independently in this section.</p><button class="btn pri" data-walkthrough-section="'+unit.id+'">Check the walkthrough targets</button></section>';
 }
 if(isFinal&&unit.figureKey)h+=L.finalWorksheets.lesson(unit.n);
 else if(unit.figureKey)h+='<section class="card"><h2>Class figures</h2>'+L.finalClassFigures.html(unit.figureKey)+'</section>';
 h+='<section class="card" id="e2-focus-detail-progress"><h2>This section’s independent mastery</h2>'+focusUnitProgress(section)+'</section>';
 h+=(isFinal?course.readingHTML(unit):L.studyOutline.keyHTML((L.studyOutline.focusGroups(unit)||[]).some(g=>g.html.includes('e2-study-emphasis')),(L.studyOutline.focusGroups(unit)||[]).some(g=>g.definitions?.length))+L.studyOutline.focusHTML(unit))+'<section class="card pilot-section-card e2-focus-lesson" data-focus-summary="'+unit.n+'"><p class="eyebrow">Section '+unit.order+' · '+(isFinal?unit.coverage:'textbook '+unit.sections.join(', '))+'</p><h2>'+esc(unit.title)+'</h2><h3>What to be able to do</h3><ul class="e2-focus-skills">'+unit.skills.map(function(s){return '<li>'+esc(s)+'</li>';}).join('')+'</ul>'+(isFinal?'':L.studyOutline.remainingFocusLimit(unit))+'<p>'+(isFinal?I.srcChips(unit.extraSources):I.srcChips(unit.sections.map(function(s){return 'TB'+s.split('.')[0]+':'+s;}).concat(unit.extraSources||[])))+'</p><div class="row"><button class="btn pri" data-focus-practice="'+unit.id+'">'+(section.mastered&&!section.needs?'Practice section again':'Check remaining skills')+'</button>'+unit.topics.map(function(t){return '<a class="btn" href="'+(t.href||'#'+(t.scope||scope)+'/topic/'+t.id)+'">Full lesson '+esc(t.linkLabel||t.sections.join(', '))+'</a>';}).join('')+'</div><label class="small"><input type="checkbox" data-focus-read="'+unit.id+'" '+(section.read?'checked':'')+'> Studied this focus (reading only)</label></section>';
 if(section.currentRuns.length)h+='<details class="card"><summary>Saved checks for this section ('+section.currentRuns.length+')</summary><button class="btn" data-focus-fresh="'+unit.id+'">Practice all skills again</button>'+section.currentRuns.slice().reverse().map(focusHistoryCard).join('')+'</details>';
 if(section.legacyRuns.length)h+='<details class="card"><summary>Earlier saved passes ('+section.legacyRuns.length+')</summary><p>Original questions, first answers and unfinished drafts are preserved. Use Check remaining skills above for the consolidated review.</p>'+section.legacyRuns.slice().reverse().map(focusHistoryCard).join('')+'</details>';
 if(isFinal)h+=course.filmHTML(unit);
 if(unit.figures.length&&!unit.figureKey)h+='<section class="card"><h2>Lecture diagrams for this section</h2><p class="small muted">'+(isFinal?'Use the captions to orient each figure. Select a figure to enlarge it.':'Original slide geometry and labels are preserved. Tap a figure to enlarge.')+'</p>'+I.mediaHTML(unit.figures)+'</section>';
 h+='<details class="card"><summary>Review coverage</summary><p>Includes these points from the earlier review map:</p><ul>'+(isFinal?unit.points.map(function(p){return '<li>'+esc(p.label+' · '+p.title)+'</li>';}).join(''):unit.members.map(function(id){var u=data().units.find(function(u){return u.id===id;});return '<li>'+esc(u.title)+'</li>';}).join(''))+'</ul></details>';
 var at=us.indexOf(unit);return h+'<nav class="row" aria-label="Adjacent focus sections">'+(at>0?'<a class="btn" href="#'+scope+'/focus/'+us[at-1].n+'">← Previous section</a>':'')+'<a class="btn" href="#'+scope+'/focus">All '+us.length+' sections</a>'+(at<us.length-1?'<a class="btn" href="#'+scope+'/focus/'+us[at+1].n+'">Next section →</a>':'')+'</nav>';
}
function take(main){
 var r=active();if(!r){main.innerHTML='<h1>No active '+label+' mock</h1>'+nav();return;}
 r.cur=Math.max(0,Math.min(r.cur,r.groups.length-1));var g=r.groups[r.cur],sc=score(r);
 var h='<p class="eyebrow">'+esc(r.title)+' · question '+g.n+' of 44</p><h1>'+(g.section==='mc'?'Multiple choice':'Investigation '+(g.n-mcCount))+'</h1><div class="row"><a class="btn" href="#'+scope+'/sets">Save &amp; leave</a><a class="btn" href="#'+scope+'/result/'+r.id+'">Progress summary</a><button class="btn" id="e2-final-flag">'+(r.flags[r.cur]?'★ Flagged':'Flag question')+'</button></div>'+status()+'<p>'+sc.groups+'/44 groups checked · '+sc.checked+'/'+sc.total+' response components. First-answer score stays separate from corrections.</p>';
 var worksheet=isFinal&&r.form==='Walkthrough'&&g.section==='inv';
 var firstItem=isFinal&&g.section==='inv'&&resolve(r,g.ids[0]);
 var figureKey=firstItem && (firstItem.worksheetKey || firstItem.classFigure || focusUnit(firstItem.focusSection)?.figureKey);
 if(worksheet)h+='<section class="card"><h2>'+esc(g.title)+'</h2><p>'+esc(g.stem)+'</p>'+L.finalWorksheets.picture(figureKey)+'<p class="small muted">Write your answers and check each response against its rubric. Practice allocation · '+g.points+' points.</p></section>';
 else if(g.section==='inv')h+='<section class="card"><h2>'+esc(g.title)+'</h2><p>'+esc(g.stem)+'</p>'+(figureKey?L.finalClassFigures.html(figureKey):'')+'<p class="small muted">Practice allocation: '+g.points+' points total, divided equally across '+g.ids.length+' components ('+round(g.points/g.ids.length)+' each). '+(g.ids.every(function(id){return resolve(r,id).t==='mc';})?'Choose one answer per component; each is checked automatically.':''+(isFinal?'Choose an answer for each figure check, then write and self-assess the explanation.':'This saved version retains its original response types and proportional scoring.')+'')+'</p></section>';
 g.ids.forEach(function(id,i){h+='<div class="e2-final-answer" id="e2-final-answer-'+i+'"></div>';});
 h+='<div class="row spread"><button class="btn" id="e2-final-prev" '+(!r.cur?'disabled':'')+'>← Previous</button><button class="btn pri" id="e2-final-next">'+(r.cur===43?'Save and view summary':'Next question →')+'</button></div><details class="card question-map"><summary>Question map · '+mcCount+' multiple choice + '+invCount+' investigations</summary><nav class="mocknav exam-nav" aria-label="Question map">'+r.groups.map(function(g,i){var complete=g.ids.every(function(id){return !!first(r,id);}),bad=g.ids.some(function(id){var a=L.exam1.latest(r.answers[id]);return a&&a.grade&&!a.grade.ok;});return '<button class="'+(r.cur===i?'cur ':'')+(complete?(bad?'r-no':'r-ok'):'')+'" data-e2-final-q="'+i+'" '+(r.cur===i?'aria-current="step"':'')+' aria-label="Question '+g.n+(complete?', checked':', unfinished')+'">'+g.n+(r.flags[i]?' ★':'')+'</button>';}).join('')+'</nav></details>';
 main.innerHTML=h;
 g.ids.forEach(function(id,i){L.exam1.renderAnswer(main.querySelector('#e2-final-answer-'+i),r,id,'Q'+g.n+(g.ids.length>1?String.fromCharCode(97+i):''),figureKey);});
 main.querySelector('#e2-final-prev').onclick=function(){r.cur--;save(r);L.app.route();window.scrollTo(0,0);};
 main.querySelector('#e2-final-next').onclick=function(){if(r.cur<43){r.cur++;save(r);L.app.route();window.scrollTo(0,0);}else{r.closedAt=Date.now();if(!score(r).unanswered)r.finished=Date.now();save(r);L.app.go(scope+'/result/'+r.id);}};
 main.querySelector('#e2-final-flag').onclick=function(){r.flags[r.cur]=!r.flags[r.cur];save(r);L.app.route();};
}
function resultHTML(id){
 var r=byId(id);if(!r)return '<h1>'+label+' run unavailable</h1>'+nav();var sc=score(r);
 return '<h1>'+esc(r.title)+' · Summary</h1>'+nav()+status()+'<p class="lede">'+(sc.unanswered?'In progress: '+sc.unanswered+' response components still need checking or rubric review.':'All 44 question groups checked.')+'</p><section class="card"><h2>First-answer score'+(sc.unanswered?' so far':'')+'</h2><p class="e2-final-score">'+round(sc.points)+' / 100</p><p>Multiple choice: '+round(sc.mc)+'/'+mcPoints+' · Investigations: '+round(sc.inv)+'/'+invPoints+'.</p><p>Automatically checked credit: '+round(sc.auto)+'/'+round(sc.autoMax)+' · Self-assessed written credit: '+round(sc.self)+'/'+round(sc.selfMax)+'.</p><p>'+sc.corrected+' components were later corrected. Those corrections do not replace this first-answer score.</p><p class="small muted">'+esc(r.scoringNote)+'</p><button class="btn pri" data-e2-final-run="'+r.id+'">Resume / inspect answers</button></section><section class="card"><h2>Question review</h2>'+r.groups.map(function(g,i){var earned=g.ids.reduce(function(n,id){var f=first(r,id);return n+(f?(f.grade.sc||0)*g.weights[id]:0);},0),checked=g.ids.every(function(id){return !!first(r,id);});return '<p><button class="btn small" data-e2-final-run="'+r.id+'" data-e2-final-at="'+i+'">Q'+g.n+' · '+(g.section==='mc'?'Multiple choice':esc(g.title))+'</button> '+round(earned)+'/'+g.points+' '+(checked?'first-answer points':'points so far · unfinished')+'</p>';}).join('')+'</section><section class="card"><h2>Choose the next retrieval</h2><p>Use another question after a break. Reading, a hinted correction or repeating the same bank does not create an independent first-answer mastery root.</p><a class="btn" href="#'+(isFinal?'review':scope+'/review')+'">Review open misses</a><a class="btn" href="#data">Back up all exams</a></section>';
}
function wire(main){
 if(isFinal)main.querySelectorAll('[data-walkthrough-recall],[data-walkthrough-section],[data-walkthrough-worksheet]').forEach(b=>{
   b.onclick=async function(){
     await L.finalWorksheets.ready;
     var n=Number(b.dataset.walkthroughRecall),isWorksheet=!!b.dataset.walkthroughWorksheet;
     var unit=n?focusGroups().find(u=>u.points.some(p=>p.key==='q'+n)):focusUnit(b.dataset.walkthroughSection||b.dataset.walkthroughWorksheet);
     var run=startWalkthrough(unit,n,isWorksheet);
     L.app.go(scope+'/focus/'+unit.n+'/check/'+run.id);
   };
 });
 main.querySelectorAll('[data-e2-final-start]').forEach(function(b){b.onclick=async function(){if(isFinal)await L.finalWorksheets.ready;start(b.dataset.e2FinalStart);L.app.go(scope+'/take');};});
 main.querySelectorAll('[data-e2-final-run]').forEach(function(b){b.onclick=function(){var r=byId(b.dataset.e2FinalRun);if(r&&b.dataset.e2FinalAt!==undefined)r.cur=+b.dataset.e2FinalAt;activate(b.dataset.e2FinalRun);};});
 main.querySelectorAll('[data-e2-final-q]').forEach(function(b){b.onclick=function(){var r=active();r.cur=+b.dataset.e2FinalQ;save(r);L.app.route();window.scrollTo(0,0);};});
 main.querySelectorAll('[data-focus-practice]').forEach(function(b){b.onclick=function(){var r=startFocus(b.dataset.focusPractice);L.app.go(scope+'/focus/'+focusUnit(r.focusUnit).n+'/check/'+r.id);};});
 main.querySelectorAll('[data-focus-fresh]').forEach(function(b){b.onclick=function(){var r=startFocus(b.dataset.focusFresh,true);L.app.go(scope+'/focus/'+focusUnit(r.focusUnit).n+'/check/'+r.id);};});
 main.querySelectorAll('[data-focus-read]').forEach(function(b){b.onchange=function(){S.load().guideRead[readPrefix+'group-'+b.dataset.focusRead]=b.checked;focusUnit(b.dataset.focusRead).members.forEach(function(id){S.load().guideRead[readPrefix+id]=b.checked;});save();var p=focusProgress(),box=main.querySelector('#e2-focus-detail-progress');if(box)box.innerHTML='<h2>This section’s independent mastery</h2>'+focusUnitProgress(p.rows.find(function(r){return r.id===b.dataset.focusRead;}),p);};});
 var mixed=main.querySelector('#e2-focus-mixed');if(mixed){
 var choices=Array.from(main.querySelectorAll('[data-focus-select]')),clear=main.querySelector('#e2-focus-clear');
 function selected(){return choices.filter(function(c){return c.checked;});}
 function update(){var count=selected().length;mixed.disabled=count<2;clear.disabled=!count;main.querySelector('#e2-focus-selected').textContent=count+' selected';}
 choices.forEach(function(c){c.onchange=update;});
 clear.onclick=function(){choices.forEach(function(c){c.checked=false;});update();};
 mixed.onclick=function(){var sections=selected().map(function(c){return focusSection(c.dataset.focusSelect);});if(sections.length>=2)activate(createFocus(sections,false).id);};
 update();
 }
 var input=main.querySelector('#e2-focus-search'),filter=main.querySelector('#e2-focus-filter');if(input){var progress=focusProgress(),apply=function(){var query=input.value.toLowerCase().trim(),mode=filter.value,count=0;main.querySelectorAll('[data-focus-card]').forEach(function(card){var r=progress.rows.find(function(r){return r.id===card.dataset.focusId;}),match=mode==='all'||mode==='unread'&&!r.read||mode==='unpracticed'&&!r.practiced||mode==='review'&&r.needs||mode==='unfinished'&&!r.mastered||mode==='mastered'&&r.mastered||mode==='diagrams'&&r.diagram;card.hidden=(!match)||(!!query&&!card.dataset.search.includes(query));if(!card.hidden)count++;});main.querySelector('#e2-focus-count').textContent=count+' of '+progress.total+' focus sections';main.querySelector('#e2-focus-empty').hidden=count>0;};input.oninput=apply;filter.onchange=apply;}
}
function view(main,args){var page=args[0];if(page==='focus'&&args[2]==='check')takeFocus(main,args[1],args[3]);else if(page==='take')take(main);else main.innerHTML=page==='focus'?focusHTML(args[1]):page==='result'?resultHTML(args[1]):setsHTML();wire(main);if(isFinal&&page==='focus'&&args[1]&&!args[2])course.wireFilm(main,focusUnit(args[1]));}
return {focusGroups:focusGroups,focusUnit:focusUnit,focusProgress:focusProgress,focusSection:focusSection,focusNote:focusNote,startFocus:startFocus,start:start,active:active,byId:byId,score:score,resolve:resolve,historyCard:historyCard,wire:wire,view:view};
}
L.makeReviewLane=makeReviewLane;
L.exam2Mocks=makeReviewLane('exam2');
})(window.L);
