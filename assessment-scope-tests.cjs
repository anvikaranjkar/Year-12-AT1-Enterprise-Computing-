const assert=require('node:assert/strict');global.window=global;
for(const f of ['assessment-scope','study-week','content-notes','practice-content','learning-data','lab-curriculum','booklet-lab','booklet-data','statistics-practice','exam-focus','cheat-sheet-data','exam-coach-data','justification-mock','part-b-practice-data','final-exam-data','final-practical-data'])require('./'+f+'.js');
const S=AssessmentScope;
assert.equal(S.summary(LAB_PACKS).total,23);assert.equal(LAB_PACKS.reduce((n,p)=>n+p.lessons.length,0),123);
for(const p of FinalExam.packs){assert.equal(S.entries(p).length,p.lessons.length);for(const e of S.entries(p))assert.equal(e.lesson.id,p.lessons[e.index].id);}
assert.equal(S.entries(LAB_PACKS.find(p=>p.id==='dispatch')).length,0);assert.equal(S.entries(LAB_PACKS.find(p=>p.id==='dispatch'),true).length,18);
for(const id of ['q07','q12','fa-cap','fb-evaluate'])assert(S.isFocusQuiz(QUIZ_BANK.find(q=>q.id===id)),id);
for(const id of ['q09','q10','q18','q38','q39','q41','b2-q08','b2-q27'])assert(!S.isFocusQuiz(QUIZ_BANK.find(q=>q.id===id)),id);
for(const n of FinalExam.notes)assert.equal(S.noteKind(n.id),'priority');
for(const id of ['ethics-security','databases','b2-warehouse','b2-blockchain'])assert.equal(S.noteKind(id),'broader');
const lab={packId:'dispatch',completed:{'dispatch-d01':true},books:{dispatch:{raw:{H2:'=F2*G2'}}},cursor:{dispatch:11},help:{'dispatch-d01':{hint:true}}};const old=structuredClone(lab);assert(S.ensureLabFocus(lab));for(const key of ['completed','books','cursor','help'])assert.deepEqual(lab[key],old[key]);assert.equal(lab.previousPackId,'dispatch');assert.equal(lab.packId,'final-studio');lab.studyScope='all';assert.equal(S.ensureLabFocus(lab),false);assert.equal(lab.studyScope,'all');
const state={lab,notes:['b2-warehouse'],mocks:{dispatch:{answers:{B4:'Keep my response'}}},savedBooklets:{items:[{id:'saved'}]}};const before=structuredClone(state);const root={innerHTML:''};S.render(root,{state,esc:String});assert(root.innerHTML.includes('Part A 24 marks'));assert(root.innerHTML.includes('Part B 16 marks'));assert(root.innerHTML.includes('Chart and pivot construction'));assert.deepEqual(state,before);
assert(S.noteLinks(COURSE_NOTES,[],'b2-warehouse',String).includes('<details open><summary>Archived course notes'));
console.log('Latest scope: core task selection, excluded recall topics, archived course content and preserved workbook/mock/note progress passed.');
