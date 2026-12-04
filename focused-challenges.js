/* Three finite unseen practice sets, with repeatable random data and retained attempts. */
(function(root){
'use strict';
const T=root.LabTools, original=T.challenge;
const variants=[
 {id:'dispatch',title:'Dispatch orders',description:'Totals, conditional means, counts, exact lookup and a capped delay credit.'},
 {id:'tickets',title:'Event bookings',description:'Ticket totals, booking averages, inclusive criteria, exact lookup and fixed rate/cap inputs.'},
 {id:'service',title:'Service adjustments',description:'Missing ratings, zero delays, team summaries and a capped amount plus a separate fee.'}
];
const variantOf=p=>variants.some(v=>v.id===p?.variantId)?p.variantId:'dispatch';
function generate(seed,variant='dispatch'){
 if(variant==='dispatch'||!variants.some(v=>v.id===variant)){
  const p=original(seed);p.variantId='dispatch';p.seed=seed;p.title='Unseen 1 · Dispatch orders';return p;
 }
 let n=seed>>>0;const random=()=>{n=(1664525*n+1013904223)>>>0;return n/4294967296;},sum=a=>a.reduce((x,y)=>x+y,0),mean=a=>sum(a)/a.length;
 let rows,headers,cells,tasks;
 if(variant==='tickets'){
  rows=Array.from({length:20},(_,i)=>{const tickets=Math.floor(random()*7),price=[12,18,24][i%3];return ['B'+(101+i),i%2?'Afternoon':'Morning',['Child','Concession','Adult'][i%3],tickets,tickets*price,Math.floor(random()*9)];});
  headers=['BookingID','Session','TicketType','Tickets','Revenue','DelayHours','','','','Inputs','Answers',''];
  cells={I2:'Find booking',J2:'B108',I3:'Credit rate per hour',J3:5,I4:'Maximum credit',J4:24};
  tasks=[
   ['Total tickets','Calculate total tickets purchased across all 20 bookings, using Tickets in D2:D21.','=SUM(D2:D21)',sum(rows.map(r=>r[3])),['SUM'],'Add ticket quantities, not booking records or revenue.','SUM adds the ticket quantities in D2:D21.'],
   ['Average booking revenue','Calculate mean revenue per booking, using E2:E21. Include zero-revenue bookings.','=AVERAGE(E2:E21)',mean(rows.map(r=>r[4])),['AVERAGE'],'Average the revenue field, keeping genuine zeros.','AVERAGE divides total booking revenue by the count of numeric revenue observations. Zero-revenue bookings are included.'],
   ['Numeric ticket entries','Count numeric entries in D2:D21. Include bookings with zero tickets.','=COUNT(D2:D21)',20,['COUNT'],'Count numeric observations, not their total value.','COUNT counts all 20 numeric ticket entries, including zero.'],
   ['Recorded bookings','Count the non-empty text booking IDs in A2:A21.','=COUNTA(A2:A21)',20,['COUNTA'],'IDs are text. Count present ID cells.','COUNTA counts non-empty booking IDs; it counts bookings rather than individual tickets.'],
   ['At least four tickets','Count bookings with at least 4 tickets, using D2:D21. Include exactly 4.','=COUNTIF(D2:D21,">=4")',rows.filter(r=>r[3]>=4).length,['COUNTIF'],'At least means greater than or equal to.','COUNTIF applies the inclusive >=4 condition to each ticket quantity.'],
   ['Morning revenue','Calculate total revenue for Morning bookings. Session is B2:B21 and revenue is E2:E21.','=SUMIF(B2:B21,"Morning",E2:E21)',sum(rows.filter(r=>r[1]==='Morning').map(r=>r[4])),['SUMIF'],'Match Morning in B, then add the corresponding E values.','SUMIF uses the session field as the criteria range and revenue as the sum range.'],
   ['Lookup tickets','Retrieve Tickets for the booking ID in J2. Use an exact VLOOKUP on A2:F21. Tickets is the fourth column of that table.','=VLOOKUP(J2,$A$2:$F$21,4,FALSE)',rows[7][3],['VLOOKUP'],'Use J2 as the lookup value and require an exact ID match.','VLOOKUP searches the ID column A and returns column 4 (Tickets). FALSE prevents an approximate ID match.'],
   ['Capped delay credit','Calculate delay credit for the FIRST booking, B101 in row 2. Its delay hours are in F2. The rate is $5 per hour in J3; the maximum credit is $24 in J4. Use fixed references to both inputs. There is no separate fee.','=MIN(F2*$J$3,$J$4)',Math.min(rows[0][5]*5,24),['MIN'],'Multiply F2 by the rate, then choose the smaller amount or cap. Lock the input references.','F2 is the first booking’s delay. $J$3 and $J$4 keep the stated rate and cap fixed if the formula is copied. MIN enforces the $24 maximum.']
  ];
 }else{
  rows=Array.from({length:20},(_,i)=>['R'+(101+i),i%2?'Beta':'Alpha',['Repair','Setup','Delivery'][i%3],i===0?6+Math.floor(random()*4):i%5===0?0:Math.floor(random()*10),40+Math.floor(random()*160),i%6===0?'':i%7===0?'Pending':1+Math.floor(random()*5)]);
  headers=['JobID','Team','Service','DelayHours','Invoice','Rating','','','','Inputs','Answers',''];
  cells={I2:'Find job',J2:'R108',I3:'Rate per hour',J3:7,I4:'Variable amount cap',J4:30,I5:'Separate fixed fee',J5:4};
  const beta=rows.filter(r=>r[1]==='Beta');
  tasks=[
   ['Total invoice revenue','Calculate total invoice revenue for all 20 jobs, using E2:E21.','=SUM(E2:E21)',sum(rows.map(r=>r[4])),['SUM'],'Add the invoice amounts.','SUM adds revenue values from E2:E21, not delay hours or ratings.'],
   ['Beta mean delay','Calculate mean delay hours for Beta jobs. Team is B2:B21; DelayHours is D2:D21. Include zero-hour delays.','=AVERAGEIF(B2:B21,"Beta",D2:D21)',mean(beta.map(r=>r[3])),['AVERAGEIF'],'Match Beta in B, and average its numeric delay values in D.','AVERAGEIF uses B as the criteria range and D as the average range. A genuine zero is included in the mean.'],
   ['Numeric customer ratings','Count numeric ratings in F2:F21. Blank ratings and the text Pending must not count.','=COUNT(F2:F21)',rows.filter(r=>typeof r[5]==='number').length,['COUNT'],'Choose the count function that excludes text and blanks.','COUNT counts only numeric ratings. Pending is not a numeric rating, and a blank is missing data.'],
   ['Recorded jobs','Count the non-empty job IDs in A2:A21, including text IDs.','=COUNTA(A2:A21)',20,['COUNTA'],'Use the ID field to count recorded jobs.','COUNTA includes the text IDs and counts jobs, irrespective of missing ratings.'],
   ['Delay of four or more','Count jobs delayed by at least 4 hours, using D2:D21. Include exactly 4 hours.','=COUNTIF(D2:D21,">=4")',rows.filter(r=>r[3]>=4).length,['COUNTIF'],'Apply an inclusive boundary to the delay field.','COUNTIF counts D values meeting >=4. Zero-delay jobs do not meet this condition.'],
   ['Alpha invoice revenue','Calculate total invoice revenue for Alpha jobs. Team is B2:B21 and invoice revenue is E2:E21.','=SUMIF(B2:B21,"Alpha",E2:E21)',sum(rows.filter(r=>r[1]==='Alpha').map(r=>r[4])),['SUMIF'],'Match Alpha in B and add the corresponding invoice values in E.','The criteria range and sum range describe the same job rows.'],
   ['Exact invoice lookup','Retrieve Invoice for the job ID in J2, using an exact VLOOKUP on A2:F21. Invoice is table column 5.','=VLOOKUP(J2,$A$2:$F$21,5,FALSE)',rows[7][4],['VLOOKUP'],'Search the first table column and return the invoice field from the matched row.','VLOOKUP searches column A and returns column 5 (Invoice). FALSE requires the exact job ID.'],
   ['Cap before the separate fee','Calculate the final adjustment for the FIRST job, R101 in row 2. Delay hours are in D2. Multiply by the $7 hourly rate in J3; cap ONLY this variable amount at $30 in J4. Then add the separate $4 fixed fee in J5. Use fixed references to J3:J5.','=MIN(D2*$J$3,$J$4)+$J$5',Math.min(rows[0][3]*7,30)+4,['MIN'],'Apply MIN to the variable amount first. Add the separate fee outside the brackets.','MIN caps delay × rate at $30. The separate $4 fee is added afterwards, so the final amount may reach $34. A zero-hour delay still attracts the separate fee under this stated rule.']
  ];
 }
 const p={id:'challenge',final:true,variantId:variant,seed,title:'Unseen '+(variant==='tickets'?'2 · Event bookings':'3 · Service adjustments'),description:'Original focused unseen practice · '+variants.find(v=>v.id===variant).title+' · seed '+seed+'. Records are in rows 2–21; use the stated inputs and rules.',activeSheet:'Challenge',headers,rows,cells,lessons:tasks.map(([title,task,solution,value,required,hint,why],i)=>({id:'unseen-'+variant+'-'+i,title,topic:'Core unseen practice',kind:'formula',cell:'K'+(25+i),task:task+' Enter your formula in K'+(25+i)+'.',solution,value,required,hint,why}))};return p;
}
function snapshot(lab,now=Date.now()){
 const p=lab.challengePack,book=lab.books?.challenge;if(!p||!book)return null;
 const seed=p.seed??Number(/seed\s+(\d+)/.exec(p.description||'')?.[1]||0),variant=variantOf(p),id=lab.challengeAttemptId||'saved-'+variant+'-'+seed+'-'+(lab.challengeDeadline||0),sheet=book.sheets[book.sourceSheet||p.activeSheet||book.activeSheet]||{};
 return {id,variantId:variant,seed,title:p.title,finished:!!lab.challengeFinished,score:Number(lab.challengeScore)||0,total:p.lessons.length,answered:p.lessons.filter(l=>String(sheet[l.cell]??'').trim()).length,startedAt:lab.challengeStartedAt||null,finishedAt:lab.challengeFinished?(lab.challengeEndedAt||now):null,deadline:lab.challengeDeadline,pack:T.clone(p),book:T.clone(book),cursor:lab.cursor?.challenge||0,completed:Object.fromEntries(Object.entries(lab.completed||{}).filter(([k])=>k.startsWith('challenge-'))),help:Object.fromEntries(Object.entries(lab.help||{}).filter(([k])=>k.startsWith('challenge-')))};
}
function remember(lab,now=Date.now()){
 const record=snapshot(lab,now);if(!record)return null;lab.challengeHistory||=[];const index=lab.challengeHistory.findIndex(r=>r.id===record.id);if(index<0)lab.challengeHistory.push(record);else lab.challengeHistory[index]=record;lab.challengeAttemptId=record.id;if(record.finished&&!lab.challengeEndedAt)lab.challengeEndedAt=record.finishedAt;return record;
}
function restore(lab,id){
 const saved=lab.challengeHistory?.find(r=>r.id===id);if(!saved)return false;const record=T.clone(saved);remember(lab);
 lab.challengePack=record.pack;lab.books||={};lab.books.challenge=record.book;lab.challengeAttemptId=record.id;lab.challengeFinished=record.finished;lab.challengeScore=record.score;lab.challengeStartedAt=record.startedAt;lab.challengeEndedAt=record.finishedAt;lab.challengeDeadline=record.deadline;lab.cursor||={};lab.cursor.challenge=record.cursor;lab.completed||={};lab.help||={};
 for(const field of ['completed','help']){for(const key of Object.keys(lab[field]))if(key.startsWith('challenge-'))delete lab[field][key];Object.assign(lab[field],record[field]);}
 lab.mode='challenge';lab.packId='challenge';lab.challengePicker=false;lab.nextChallengeVariant=record.variantId;return true;
}
Object.assign(T,{challenge:generate,challengeVariants:variants,challengeVariant:variantOf,challengeSnapshot:snapshot,rememberChallenge:remember,restoreChallenge:restore});
})(typeof window!=='undefined'?window:globalThis);
