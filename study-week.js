/* Seven-day preparation, anchored to the requested start date. */
(function(){
 'use strict';
 const ID='seven-days-2026-11-28',START_DATE='2026-11-28',SUBJECTS=['enterprise'];
 const names={enterprise:'Enterprise'};
 const task=(id,minutes,title,detail)=>({id,minutes,title,detail});
 const days=[
  {
    "id": "d1",
    "title": "Build spreadsheet foundations",
    "milestone": "Choose a total, count or mean and explain a safe copied reference.",
    "notes": [
      "final-a-tools",
      "final-a-counts"
    ],
    "enterprise": [
      {
        "id": "scope",
        "minutes": 10,
        "title": "Read the current test scope",
        "detail": "Use the latest formula references, companion and Part B model. Read supplied charts; do not construct them."
      },
      {
        "id": "grid",
        "minutes": 25,
        "title": "Choose the correct function",
        "detail": "Practise SUM, AVERAGE, COUNT and COUNTA using the supplied Studio orders worksheet. Include zero; distinguish missing data."
      },
      {
        "id": "references",
        "minutes": 40,
        "title": "Copy formulas safely",
        "detail": "Use relative row references and fixed shared input cells. Inspect the first, middle and final formula; check a changed input."
      },
      {
        "id": "recall",
        "minutes": 15,
        "title": "Repeat without the notes",
        "detail": "Recreate a tiny example independently. Record only actual gaps in your notebook."
      }
    ]
  },
  {
    "id": "d2",
    "title": "Filter and summarise matching records",
    "milestone": "Filter two fields, clear them, and choose COUNTIF, SUMIF or AVERAGEIF.",
    "notes": [
      "final-a-tools",
      "final-a-counts"
    ],
    "enterprise": [
      {
        "id": "recall",
        "minutes": 10,
        "title": "Recall count versus total versus mean",
        "detail": "State what each function measures. Explain why a zero-unit order still counts as a record."
      },
      {
        "id": "filters",
        "minutes": 30,
        "title": "Filter two fields and clear them",
        "detail": "Use Print AND Poster in the supplied companion. Identify the matching IDs and count, including the zero-unit record, then clear filters."
      },
      {
        "id": "conditional",
        "minutes": 45,
        "title": "Use conditional summaries",
        "detail": "Practise COUNTIF criteria including >= and >, SUMIF totals and AVERAGEIF means with matching row ranges."
      },
      {
        "id": "teachers",
        "minutes": 20,
        "title": "Use a changed school-workbook scenario",
        "detail": "Choose a relevant sheet from Formula Mastery Six Scenarios. Solve without copying a worked result."
      },
      {
        "id": "check",
        "minutes": 15,
        "title": "Hand-check the output",
        "detail": "Check one group mean and total. Explain the criteria range and the numbers being calculated."
      }
    ]
  },
  {
    "id": "d3",
    "title": "Exact lookup and capped calculations",
    "milestone": "Use exact VLOOKUP, a MIN cap, fixed references and a manual input change.",
    "notes": [
      "final-a-lookup",
      "final-a-caps",
      "final-a-whatif"
    ],
    "enterprise": [
      {
        "id": "min-cap",
        "minutes": 20,
        "title": "Apply the business rule with MIN",
        "detail": "Calculate raw amount, apply the maximum variable limit, then add a separate base fee only if instructed. Test zero, below, at and above the cap."
      },
      {
        "id": "lookup",
        "minutes": 25,
        "title": "Retrieve the correct field by ID",
        "detail": "Use exact VLOOKUP with FALSE. Explain the table first column, return index and fixed source range; check the source row."
      },
      {
        "id": "input-change",
        "minutes": 15,
        "title": "Change an input and record results",
        "detail": "Keep formulas linked. Record baseline, change the rate, record revised selected and total amounts, then restore the original rate."
      },
      {
        "id": "mixed",
        "minutes": 20,
        "title": "Complete a changed mixed set",
        "detail": "Use the companion Courier credits and Service desk sheets. Include a lookup, conditional mean and capped copied formula."
      },
      {
        "id": "justify",
        "minutes": 10,
        "title": "Explain the results precisely",
        "detail": "Use correct units, magnitude versus frequency, cap and fixed-reference terminology. Explain why a capped amount can stay unchanged."
      }
    ]
  },
  {
    "id": "d4",
    "title": "Interpret dashboards and answer the verb",
    "milestone": "Connect figures to comparisons, trends, evaluation and an action.",
    "notes": [
      "final-b-verbs",
      "final-b-evidence",
      "final-b-metalanguage"
    ],
    "enterprise": [
      {
        "id": "chart-reading",
        "minutes": 25,
        "title": "Read the supplied charts",
        "detail": "Check the metric, units and period. Connect revenue, transaction volume and average spend. Quantify differences."
      },
      {
        "id": "dashboard",
        "minutes": 30,
        "title": "Attempt FreshChoice before its model",
        "detail": "Complete the six Part B questions. Use the verb and marks to choose the depth of the response."
      },
      {
        "id": "recommend",
        "minutes": 25,
        "title": "Practise a judgement and recommendation",
        "detail": "Weigh supporting and contrasting evidence, a limitation and a judgement. Recommend one feasible action with figures and relevant additional data."
      },
      {
        "id": "recall",
        "minutes": 10,
        "title": "Retrieve the response structures",
        "detail": "Recall PEI, evaluation and recommendation structures. Use exact figures from a new dashboard rather than memorising one answer."
      }
    ]
  },
  {
    "id": "d5",
    "title": "First focused full mock",
    "milestone": "Complete 80 minutes independently and identify actual errors.",
    "notes": [],
    "mock": "final-studio-mock",
    "enterprise": [
      {
        "id": "focused-mock",
        "minutes": 80,
        "title": "Focused mock 1",
        "detail": "Use the provided CSV in actual Excel. Complete all 24 Part A and 16 Part B marks without notes, hints or solutions."
      },
      {
        "id": "focused-review",
        "minutes": 20,
        "title": "Mark the responses and diagnose gaps",
        "detail": "Compare with the practice guides. Record lost marks, corrected reasoning and a changed retest in the mistake log."
      }
    ]
  },
  {
    "id": "d6",
    "title": "Repair gaps and improve Part B writing",
    "milestone": "Use precise metalanguage, evidence, a qualified judgement and a justified action.",
    "notes": [
      "final-b-evaluate",
      "final-b-recommend",
      "final-b-metalanguage"
    ],
    "enterprise": [
      {
        "id": "repair",
        "minutes": 35,
        "title": "Retest actual Part A errors",
        "detail": "Choose changed examples of missed skills; keep the work limited to the supplied function and interpretation route."
      },
      {
        "id": "evaluate-response",
        "minutes": 25,
        "title": "Write and self-mark a new evaluation",
        "detail": "Use a new dashboard. Support the claim, contrast another indicator, explain a relevant limitation and make a qualified judgement."
      },
      {
        "id": "justify-action",
        "minutes": 20,
        "title": "Write a recommendation with evidence",
        "detail": "Give one feasible action, volume/trend figures, a reason it fits, and additional data with its purpose. Avoid invented causes."
      },
      {
        "id": "catchup",
        "minutes": 10,
        "title": "Use a short recall and catch-up block",
        "detail": "Review important errors or do short Part B drills. Do not make completion of every workbook exercise the goal."
      }
    ]
  },
  {
    "id": "d7",
    "title": "Final focused rehearsal",
    "milestone": "Complete a second full mock and repair remaining errors.",
    "notes": [],
    "mock": "final-courier-mock",
    "enterprise": [
      {
        "id": "focused-mock",
        "minutes": 80,
        "title": "Focused mock 2",
        "detail": "Use Excel for the changed dataset and complete both sections independently. Read the supplied visuals; create no charts or pivot tables."
      },
      {
        "id": "focused-review",
        "minutes": 20,
        "title": "Mark and retest the remaining gaps",
        "detail": "Use the practice rubrics honestly. Retest a changed example of each material error."
      },
      {
        "id": "ready",
        "minutes": 10,
        "title": "Check readiness and save your work",
        "detail": "Recall core formula choices and Part B structures. Check your class date and authorised software, then export progress."
      }
    ]
  }
];

 function validDate(s){if(typeof s!=='string'||!/^\d{4}-\d{2}-\d{2}$/.test(s))return false;const d=new Date(s+'T12:00:00Z');return Number.isFinite(d.getTime())&&d.toISOString().slice(0,10)===s;}
 function addDays(s,n){if(!validDate(s))throw new Error('Use a valid calendar date.');const d=new Date(s+'T12:00:00Z');d.setUTCDate(d.getUTCDate()+n);return d.toISOString().slice(0,10);}
 function today(date=new Date()){const p=new Intl.DateTimeFormat('en-AU',{timeZone:'Australia/Sydney',year:'numeric',month:'2-digit',day:'2-digit'}).formatToParts(date);return ['year','month','day'].map(type=>p.find(x=>x.type===type).value).join('-');}
 function label(s,full=false){return new Intl.DateTimeFormat('en-AU',{timeZone:'UTC',weekday:full?'long':'short',day:'numeric',month:'short',...(full?{year:'numeric'}:{})}).format(new Date(s+'T12:00:00Z'));}
 function ensure(state){
  let changed=false;
  if(!state.studyWeek||state.studyWeek.id!==ID){
   state.studyWeek={id:ID,startDate:START_DATE,checks:{},scope:'enterprise',legacyDays:Array.isArray(state.days)?state.days.slice():[],legacyStartDate:state.startDate||''};state.startDate=START_DATE;changed=true;
  }
  const p=state.studyWeek;
  if(!validDate(p.startDate)){p.startDate=START_DATE;changed=true;}
  if(!p.checks||typeof p.checks!=='object'||Array.isArray(p.checks)){p.checks={};changed=true;}
  if(p.scope!=='enterprise'){p.scope='enterprise';changed=true;}
  for(const field of ['order','englishDate','economicsDate'])if(Object.hasOwn(p,field)){delete p[field];changed=true;}
  const allowed=new Set(days.flatMap(d=>d.enterprise.map(t=>d.id+':enterprise:'+t.id)));
  const retired=Object.fromEntries(Object.entries(p.checks).filter(([k,v])=>k.includes(':enterprise:')&&!allowed.has(k)&&typeof v==='boolean'));
  if(Object.keys(retired).length){p.referenceChecks={...(p.referenceChecks||{}),...retired};changed=true;}
  const checks=Object.fromEntries(Object.entries(p.checks).filter(([k,v])=>allowed.has(k)&&typeof v==='boolean'));
  if(Object.keys(checks).length!==Object.keys(p.checks).length){p.checks=checks;changed=true;}
  return changed;
 }
 const key=(day,subject,t)=>day.id+':'+subject+':'+t.id;
 const blockMinutes=(day,subject)=>day[subject].reduce((n,t)=>n+t.minutes,0);
 const totalMinutes=day=>SUBJECTS.reduce((n,s)=>n+blockMinutes(day,s),0);
 const isDone=(p,day,subject)=>day[subject].every(t=>p.checks[key(day,subject,t)]===true);
 function summary(p){const totals=Object.fromEntries(SUBJECTS.map(s=>[s,days.reduce((n,d)=>n+blockMinutes(d,s),0)]));const enterpriseDone=days.filter(d=>isDone(p,d,'enterprise')).length,allDone=days.filter(d=>SUBJECTS.every(s=>isDone(p,d,s))).length;const remaining=days.reduce((n,d)=>n+SUBJECTS.reduce((a,s)=>a+d[s].filter(t=>!p.checks[key(d,s,t)]).reduce((b,t)=>b+t.minutes,0),0),0);return {totals,total:SUBJECTS.reduce((n,s)=>n+totals[s],0),enterpriseDone,allDone,remaining};}
 function focusIndex(p,now=today()){let index=days.findIndex((d,i)=>addDays(p.startDate,i)>=now&&!SUBJECTS.every(s=>isDone(p,d,s)));if(index<0)index=days.findIndex(d=>!SUBJECTS.every(s=>isDone(p,d,s)));return index;}
 function carryOver(p,now=today()){return days.flatMap((d,i)=>addDays(p.startDate,i)<now?d.enterprise.filter(t=>!p.checks[key(d,'enterprise',t)]).map(t=>({day:d,task:t,key:key(d,'enterprise',t),date:addDays(p.startDate,i)})):[]);}
 function deadlineWarning(p,enterpriseDate){const end=addDays(p.startDate,6);return validDate(enterpriseDate)&&enterpriseDate<=end?['Enterprise is dated '+label(enterpriseDate)+', on or before this plan finishes. Move its preparation earlier and follow the actual task date.']:[];}
 const API=window.StudyWeek={ID,START_DATE,SUBJECTS,names,days,validDate,addDays,today,label,ensure,key,blockMinutes,totalMinutes,isDone,summary,focusIndex,carryOver,deadlineWarning};
 const duration=n=>n<60?n+'m':Math.floor(n/60)+(n%60?'h '+n%60+'m':'h');
 API.duration=duration;
 API.exportText=function(p,enterpriseDate){return 'SEVEN-DAY ENTERPRISE STUDY PLAN\n'+label(p.startDate,true)+' to '+label(addDays(p.startDate,6),true)+'\nEnterprise class date: '+enterpriseDate+'\n\n'+days.map((d,i)=>'DAY '+(i+1)+' | '+label(addDays(p.startDate,i),true)+' | '+d.title+'\nEnterprise ('+blockMinutes(d,'enterprise')+' minutes)\n'+d.enterprise.map(t=>(p.checks[key(d,'enterprise',t)]?'[x] ':'[ ] ')+t.minutes+' min | '+t.title+'\n'+t.detail).join('\n')+'\nEXIT CHECK: '+d.milestone).join('\n\n'+'─'.repeat(45)+'\n\n');};
 API.render=function(root,ctx){
  const {state,save,toast,esc:E,download}=ctx;ensure(state);const p=state.studyWeek,now=today(),stats=summary(p),finish=addDays(p.startDate,6),order=SUBJECTS,focus=focusIndex(p,now),carry=carryOver(p,now),warnings=deadlineWarning(p,state.examDate);
  const $=s=>root.querySelector(s),$$=s=>[...root.querySelectorAll(s)];
  const anchor=(href,title,pack)=>'<a class="btn secondary small" href="'+E(href)+'" '+(pack?'data-week-pack="'+E(pack)+'"':'')+'>'+E(title)+' →</a>';
  const enterpriseLinks=(d,i)=>[
   ...(d.mock?[anchor('#mocks/'+d.mock,'Open today’s focused mock')]:[]),
   ...(i<3?[anchor('#part-a','Part A essentials'),anchor('#lab','Matched workbook practice','final-'+(i===2?'credits':'studio'))]:[]),
   ...(i===3||i===5?[anchor('#part-b','Part B dashboard practice'),anchor('#part-b/metalanguage','Metalanguage')]:[]),
   ...(i===5?[anchor('#notebook/mistakes','Mistake log')]:[]),
   anchor('#notes/'+(d.notes[0]||'final-b-evaluate'),'Current revision notes')
  ].join('');
  const session=(d,i,s)=>'<section class="week-subject week-'+s+'"><div class="flex-between"><h3>'+names[s]+'</h3><span class="week-minutes">'+blockMinutes(d,s)+' min</span></div><div class="week-tasks">'+d[s].map(t=>'<label class="week-task '+(p.checks[key(d,s,t)]?'checked':'')+'"><input type="checkbox" data-week-check="'+key(d,s,t)+'" '+(p.checks[key(d,s,t)]?'checked':'')+'><span><strong>'+E(t.title)+'</strong><small>'+t.minutes+' min</small><span>'+E(t.detail)+'</span></span></label>').join('')+'</div>'+(s==='enterprise'?'<div class="row week-links">'+enterpriseLinks(d,i)+'</div>'+(d.notes.length?'<details class="week-note-list"><summary>Selected note sections ('+d.notes.length+')</summary><ul>'+d.notes.map(id=>{const n=window.COURSE_NOTES.find(x=>x.id===id);return '<li><a href="#notes/'+E(id)+'">'+E(n?.title||id)+'</a></li>';}).join('')+'</ul></details>':''):'')+'</section>';
  root.innerHTML=`<div class="page-head"><div class="eyebrow">ONE WEEK / ENTERPRISE COMPUTING</div><h1>Your seven-day Enterprise plan.</h1><p class="intro">Start ${E(label(p.startDate))} and finish your planned preparation by ${E(label(finish))}. Build the spreadsheet skills, explain your decisions and practise independently.</p></div>
  <div class="cards three week-summary"><section class="card"><span class="stat-label">Finish by</span><span class="stat-value week-finish">${E(new Intl.DateTimeFormat('en-AU',{day:'numeric',month:'short',timeZone:'UTC'}).format(new Date(finish+'T12:00:00Z')))}</span><small>Seven consecutive study days</small></section><section class="card"><span class="stat-label">Focused Enterprise study</span><span class="stat-value">${duration(stats.total)}</span><small>90–120 minutes per day</small></section><section class="card"><span class="stat-label">Independent rehearsals</span><span class="stat-value">2 <small>full mocks</small></span><small>80 minutes each, plus marking</small></section></div>
  <section class="card week-settings"><div class="week-fields"><label class="field">Plan start<input type="date" id="week-start" value="${E(p.startDate)}"></label><label class="field">Enterprise class date<select id="week-enterprise-date"><option value="2026-12-07">7 Dec · Skelton</option><option value="2026-12-09">9 Dec · Daveson</option><option value="2026-12-11">11 Dec · Kaur</option></select></label></div><p class="notice">Confirm the date for your class with your teacher. Changing the start keeps the plan within seven consecutive days.</p><div class="row"><button class="btn" id="week-today">${focus<0?'View the final day':'Go to '+(addDays(p.startDate,focus)===now?'today’s':'next')+' work'}</button><button class="btn secondary" id="week-export">Export full timetable</button><button class="btn secondary" id="week-print">Print / PDF</button></div></section>
  <section class="card week-time-note"><h2>Your Enterprise workload</h2><p>Plan for <strong>90–120 minutes a day</strong>, totalling <strong>${duration(stats.total)}</strong> across the week. Add short breaks between learning and practice blocks; keep each 80-minute mock continuous. These are planning estimates.</p><p>Use lesson notes to learn a skill, then test it on changed data in actual Excel. Use the relevant sections of the linked notes. The full library is reference; the notification does not require completing all 100 exercises or every module. Use Day 6 to repair gaps.</p><p class="notice">Your completed Enterprise tasks, learned notes, spreadsheet work, quiz results, booklets and previous mock attempts are retained.</p></section>
  <div id="week-warning" role="status">${warnings.map(w=>'<p class="callout">'+E(w)+'</p>').join('')}</div>
  <div class="week-progress card"><div class="flex-between"><h2>Week progress</h2><strong id="week-count">${stats.enterpriseDone}/7 Enterprise days complete</strong></div><div class="progress"><span id="week-progress-bar" style="width:${Math.round((stats.total-stats.remaining)/stats.total*100)}%"></span></div><p class="notice" id="week-remaining">${duration(stats.remaining)} of Enterprise tasks still unchecked. Completion records practice; it does not predict an exam mark.</p></div>
  <section class="card week-carry" ${carry.length?'':'hidden'}><h2>Earlier tasks to revisit</h2><p class="notice">Review unchecked tasks from dates already passed alongside today’s work. Prioritise weak skills in Day 6’s repair block rather than adding every missed task to one evening.</p><div class="row">${[...new Set(carry.map(x=>x.day.id))].map(id=>{const i=days.findIndex(x=>x.id===id);return '<a class="btn secondary small" href="#week-'+id+'" data-week-jump="'+id+'">Day '+(i+1)+' · '+E(label(addDays(p.startDate,i)))+'</a>';}).join('')}</div></section>
  <section class="card week-calendar"><h2>The whole week at a glance</h2><div class="table-scroll"><table class="data"><thead><tr><th>Date</th><th>Enterprise focus</th><th>Study time</th></tr></thead><tbody>${days.map((d,i)=>'<tr><th scope="row"><a href="#week-'+d.id+'" data-week-jump="'+d.id+'">'+E(label(addDays(p.startDate,i)))+'</a></th><td>'+E(d.title)+'</td><td>'+duration(totalMinutes(d))+'</td></tr>').join('')}</tbody></table></div></section>
  <div class="week-days">${days.map((d,i)=>{const date=addDays(p.startDate,i);return '<article class="card week-day '+(date===now?'week-is-today':'')+'" id="week-'+d.id+'"><header class="week-day-head"><div><span class="eyebrow">DAY '+(i+1)+' / '+E(label(date))+(date===now?' / TODAY':'')+'</span><h2>'+E(d.title)+'</h2></div><span class="chip">'+duration(totalMinutes(d))+' focused study</span></header><div class="week-session-grid">'+session(d,i,'enterprise')+'</div><div class="week-milestone"><strong>Exit check:</strong> '+E(d.milestone)+'</div></article>';}).join('')}</div>
  <section class="card week-finish-card"><h2>Finish on ${E(label(finish))}, then protect your gains.</h2><p>The core learning, two mocks and targeted repairs are scheduled inside these seven days. If an exit check still needs work, use your recorded errors to choose a short retest. A brief recall before your actual task can help keep the skills familiar.</p><div class="row"><a class="btn secondary" href="#account">Back up progress →</a><a class="btn secondary" href="#notebook/mistakes">Review mistake log →</a></div></section>`;
  $('#week-enterprise-date').value=state.examDate;
  function refreshProgress(){const s=summary(p);$('#week-count').textContent=s.enterpriseDone+'/7 Enterprise days complete';$('#week-progress-bar').style.width=Math.round((s.total-s.remaining)/s.total*100)+'%';$('#week-remaining').textContent=duration(s.remaining)+' of Enterprise tasks still unchecked. Completion records practice; it does not predict an exam mark.';}
  $$('[data-week-check]').forEach(el=>el.onchange=()=>{p.checks[el.dataset.weekCheck]=el.checked;el.closest('.week-task').classList.toggle('checked',el.checked);save();refreshProgress();});
  $$('[data-week-pack]').forEach(a=>a.onclick=()=>{state.lab||={};state.lab.packId=a.dataset.weekPack;state.lab.mode='guided';save();});
  $$('[data-week-jump]').forEach(a=>a.onclick=e=>{e.preventDefault();$('#week-'+a.dataset.weekJump).scrollIntoView({behavior:'smooth',block:'start'});});
  $('#week-today').onclick=()=>$('#week-'+days[focus<0?6:focus].id).scrollIntoView({behavior:'smooth',block:'start'});
  $('#week-start').onchange=e=>{if(!validDate(e.target.value)){toast('Choose a valid start date.');return;}p.startDate=e.target.value;state.startDate=p.startDate;save();API.render(root,ctx);};
  $('#week-enterprise-date').onchange=e=>{state.examDate=e.target.value;save();API.render(root,ctx);};
  $('#week-export').onclick=()=>download('Study-week-'+p.startDate+'-to-'+finish+'.txt',API.exportText(p,state.examDate));
  $('#week-print').onclick=()=>window.print();
 };
})();
