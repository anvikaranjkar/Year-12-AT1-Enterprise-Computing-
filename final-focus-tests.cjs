const assert=require('node:assert/strict'),fs=require('node:fs');global.window=global;
for(const f of ['assessment-scope','study-week','content-notes','practice-content','sheet-engine','learning-data','lab-curriculum','booklet-lab','booklet-data','statistics-practice','lab-tools','exam-focus','cheat-sheet-data','exam-coach-data','justification-mock','part-b-practice-data','final-exam-data','final-practical-data','final-exam-view','cloud-sync'])require('./'+f+'.js');
const F=FinalExam,B=PartBPractice,T=LabTools;
assert.deepEqual(F.coreFunctions,['SUM','SUMIF','COUNT','COUNTA','COUNTIF','AVERAGE','AVERAGEIF','VLOOKUP','MIN']);
assert.equal(F.notes.length,10);assert.equal(B.papers.length,7);assert.equal(B.drills.length,18);assert.equal(B.metalanguage.length,22);assert.equal(F.mocks.length,3);assert.equal(MOCKS.length,4,'Original attempts retain their data and IDs');
const close=(a,b)=>assert(Math.abs(a-b)<1e-8,`${a} != ${b}`),sum=a=>a.reduce((n,v)=>n+v,0);
for(const p of B.papers){
 assert.deepEqual(p.questions.map(q=>q.marks),[1,1,2,3,4,5]);assert.equal(sum(p.questions.map(q=>q.marks)),16);
 for(let i=0;i<3;i++){close(p.revenue[i]/p.volumes[i],p.averages[i]);assert.equal(p.trends[i].at(-1),p.revenue[i]);}
 close(p.totalRevenue,sum(p.revenue));close(p.totalVolume,sum(p.volumes));close(p.overallAverage,p.totalRevenue/p.totalVolume);
 for(const q of p.questions){assert(q.answer&&q.criteria.length===q.marks);assert(!/SQL|security|blockchain|construct a chart|create a pivot|system change/i.test(q.prompt));}
 const rendered=FinalExamView.dashboardHTML(p);assert(rendered.includes(p.title));assert(rendered.includes('Revenue ($ thousands)'));assert(rendered.includes('role="img"'));assert(rendered.includes('Exact values'));
}
assert.equal(B.papers[0].overallAverage,45);assert.equal(B.papers[0].questions[5].answer.includes('footfall'),true);
for(const d of B.drills)assert(B.papers.some(p=>p.id===d.paper));
for(const p of F.packs){const book=T.createBook(p),e=new SheetEngine(book.sheets[book.activeSheet],{sheets:book.sheets,activeSheet:book.activeSheet});
 for(const l of p.lessons){
  if(l.kind==='formula'){if(l.rule?.fill)for(let row=3;row<=9;row++)e.fill('E2','E'+row);else e.set(l.cell,l.solution);assert(T.checkFormula(e,l).ok,p.id+'/'+l.id);if(l.rule?.fill)assert(T.checkFill(e,l).ok);close(e.get(l.cell),l.value);}
  if(l.kind==='input'){e.set('J2',l.rule.values.J2);for(const [cell,value]of Object.entries(l.rule.values))close(e.get(cell),value);for(const formula of l.rule.formulas)assert(T.checkFormula(e,formula).ok);}
 }
}
for(const m of F.mocks){
 assert.equal(sum(m.questions.filter(q=>q.section==='A').map(q=>q.marks)),24);assert.equal(sum(m.questions.filter(q=>q.section==='B').map(q=>q.marks)),16);assert.deepEqual(m.questions.filter(q=>q.section==='B').map(q=>q.marks),[1,1,2,3,4,5]);
 for(const q of m.questions)assert(!/SQL|security|blockchain|build a chart|create a chart|pivot table|system change/i.test(q.prompt));
 const grid=F.csvRows(m),cells=T.makeSheet(grid[0],grid.slice(1)),e=new SheetEngine(cells);const end=m.rows.length+1;
 for(const input of m.inputs)assert.equal(e.get(input.cell),input.value);
 for(let row=2;row<=end;row++){e.set('F'+row,`=MIN(D${row}*$J$2,$J$3)+$J$4`);close(e.get('F'+row),Math.min(m.rows[row-2][3]*m.rate,m.cap)+m.base);}
 e.set('K20',`=SUM(F2:F${end})`);const base=sum(m.rows.map(r=>Math.min(r[3]*m.rate,m.cap)+m.base));close(e.get('K20'),base);e.set('J2',m.newRate);const revised=sum(m.rows.map(r=>Math.min(r[3]*m.newRate,m.cap)+m.base));close(e.get('K20'),revised);e.set('J2',m.rate);close(e.get('K20'),base);
 assert(m.questions.find(q=>q.id==='A8').answer.includes('from '+base+' to '+revised));
 m.chart.labels.forEach((group,i)=>{const rows=m.rows.filter(r=>r[1]===group);close(m.chart.values[i],sum(rows.map(r=>r[3]))/rows.length);});
 assert(B.papers.some(p=>p.id===m.partBPaper));
}
for(const seed of [7,21]){const p=T.challenge(seed);assert(p.final);for(const l of p.lessons)for(const fn of l.required)assert(F.coreFunctions.includes(fn));}
for(const q of QUIZ_BANK){assert(Number.isInteger(q.correct)&&q.correct>=0&&q.correct<q.options.length,q.id);}
const state={version:1,days:[],notes:['excel-basics'],errors:[],quiz:{q01:{lastCorrect:true}},lab:{completed:{'dispatch-d01':true}},mocks:{dispatch:{answers:{B4:'Keep the original'}}},coach:{writing:{previous:'Preserve'}},savedBooklets:{items:[{id:'saved',text:'My highlight'}]},personalNotes:{items:[{id:'my-note',text:'Remember zero'}]}};
const before=structuredClone(state),w=FinalExamView.stateFor(state),a=FinalExamView.attempt(w,'freshchoice');a.answers.B5='My judgement with $84,000 evidence.';a.checks['B5:0']=true;a.marks.B5=3;a.history.push({answers:{B1:'Older attempt'}});const restored=CloudSyncCore.parseProgressBackup(JSON.stringify(state));assert.deepEqual(restored.coach.finalPartB,w);for(const key of ['notes','lab','mocks','savedBooklets','personalNotes'])assert.deepEqual(state[key],before[key]);assert.deepEqual(state.coach.writing,before.coach.writing);
const migrated={...structuredClone(state),studyWeek:{id:StudyWeek.ID,startDate:'2026-11-29',scope:'enterprise',checks:{'d6:enterprise:systems':true,'d6:enterprise:responsibility':true,'d5:enterprise:mock':true,'d1:enterprise:scope':true}}};StudyWeek.ensure(migrated);assert(migrated.studyWeek.referenceChecks['d6:enterprise:systems']);assert(migrated.studyWeek.referenceChecks['d5:enterprise:mock']);assert(!migrated.studyWeek.checks['d5:enterprise:focused-mock']);assert.equal(migrated.studyWeek.checks['d1:enterprise:scope'],true);assert.equal(StudyWeek.ensure(migrated),false);
assert(StudyWeek.days.flatMap(d=>d.notes).every(id=>F.notes.some(n=>n.id===id)));for(const d of StudyWeek.days.filter(d=>d.mock))assert(F.mocks.some(m=>m.id===d.mock));
const html=fs.readFileSync('index.html','utf8');for(const name of ['part-b-practice-data.js','final-exam-data.js','final-practical-data.js','final-exam-view.js'])assert(html.indexOf(name)<html.indexOf('app.js'));assert(fs.statSync('resources/part-a-companion.xlsx').size===12041);assert(fs.statSync('resources/formula-mastery-six-scenarios.xlsx').size===16349);
// The reported seeded cap exercise must state all its rules and upgrade saved wording without touching work.
const reportedChallenge=T.challenge(992030057),capLesson=reportedChallenge.lessons[7];
assert.equal(reportedChallenge.rows[0][4],3);assert.equal(capLesson.value,18);
for(const text of ['FIRST order','C101','row 2','E2','$6 per hour','$32','no extra fee','K32'])assert(capLesson.task.includes(text),text+' must be visible in the question');
const capBook=T.createBook(reportedChallenge),capEngine=new SheetEngine(capBook.sheets.Challenge,{sheets:capBook.sheets,activeSheet:'Challenge'});
capEngine.set('K32','=MIN(E2*6,32)');assert.equal(capEngine.get('K32'),18);assert(T.checkFormula(capEngine,capLesson).ok);
capEngine.set('K32','=MIN(E3*6,32)');assert(!T.checkFormula(capEngine,capLesson).ok,'A different record must not pass');
const cachedChallenge=T.clone(reportedChallenge);delete cachedChallenge.instructionVersion;
for(const l of cachedChallenge.lessons){l.task=l.title+'. Put your formula in '+l.cell+'.';l.hint='';l.why='Check the requested output, field, range, units and criterion.';}
const preserve=p=>({rows:p.rows,headers:p.headers,cells:p.cells,description:p.description,answers:p.lessons.map(l=>({id:l.id,cell:l.cell,solution:l.solution,value:l.value,required:l.required}))});
const cachedBefore=JSON.stringify(preserve(cachedChallenge));capBook.sheets.Challenge.L40='My saved review note';
const savedAttempt={challengePack:cachedChallenge,books:{challenge:capBook},challengeScore:7,challengeFinished:true,cursor:{challenge:7},completed:{'challenge-final-challenge-0':'independent'}};
const workBefore=JSON.stringify({...savedAttempt,challengePack:null});
assert(T.refreshChallengeInstructions(cachedChallenge));assert.equal(JSON.stringify(preserve(cachedChallenge)),cachedBefore);assert.equal(JSON.stringify({...savedAttempt,challengePack:null}),workBefore);
assert(!T.refreshChallengeInstructions(cachedChallenge),'Repeated visits do not remigrate current wording');
assert(cachedChallenge.lessons.every(l=>l.task.includes(l.cell)&&l.hint&&l.why));
assert(fs.readFileSync('lab-view.js','utf8').includes('T.refreshChallengeInstructions(lab.challengePack)'), 'Saved challenges receive corrected wording');
console.log('Final focused material: 7 reconciled dashboards, 18 drills, 22 terms, 23 in-app tasks, 3 focused mocks, caps/input recalculation, stable archived IDs and backup/sync-ready response history passed.');
