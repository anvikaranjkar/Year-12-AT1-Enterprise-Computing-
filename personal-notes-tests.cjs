const assert=require('node:assert/strict'),fs=require('node:fs');
global.window=global;require('./personal-notes.js');const N=PersonalNotes;
const topics=[{id:'excel-functions',title:'Choose and build the right formula'},{id:'filter-clean',title:'Sort, filter, clean and validate safely'}];global.COURSE_NOTES=topics;
const legacy={errors:[{id:'old-error',correction:'Lock the target'}],notes:['excel-basics'],savedBooklets:{books:[{id:'b',title:'My revision'}],items:[{id:'h',text:'Keep my highlight'}]}};
const previous=structuredClone(legacy);let model=N.ensure(legacy);
for(const k of ['errors','notes','savedBooklets'])assert.deepEqual(legacy[k],previous[k]);
assert.deepEqual(model.items,[]);assert.equal(model.draft.category,'general');
assert.throws(()=>N.saveNote(model,{text:'   '}),/Write your note/);
assert.throws(()=>N.saveNote(model,{text:'A grouped mean',category:'topic'}),/Choose the topic/);
const general=N.saveNote(model,{text:'COUNT counts numeric values.',category:'general'});assert.equal(general.title,'COUNT counts numeric values.');
const specific=N.saveNote(model,{title:'Conditional mean',text:'AVERAGEIF checks one range and averages its aligned values.',category:'topic',topic:'excel-functions'});
const important=N.saveNote(model,{title:'Visible rows',text:'SUBTOTAL(109,F2:F13) sums visible rows.',category:'important'});
assert.equal(new Set(model.items.map(x=>x.id)).size,3);
assert(N.matches(specific,{query:'right formula',category:'all',topic:'all'},topics));assert(!N.matches(general,{query:'',category:'topic',topic:'all'},topics));assert(N.matches(important,{query:'109',category:'important',topic:'all'},topics));
assert(!N.matches(important,{query:'',category:'all',topic:'excel-functions'},topics));
const created=specific.createdAt;assert(N.startEdit(model,specific.id));model.draft.category='important';model.draft.text='Keep ranges aligned.';
const edited=N.saveNote(model,model.draft,model.editingId);assert.equal(edited.id,specific.id);assert.equal(edited.createdAt,created);assert.equal(edited.category,'important');assert.equal(edited.topic,'');assert.equal(model.items.length,3,'Editing changes one entry rather than duplicating it');
model.draft={title:'Unfinished',text:'Remember to check the equality boundary.',category:'topic',topic:'excel-functions'};
let restored=N.normalise(JSON.parse(JSON.stringify(model)));assert.deepEqual(restored.draft,model.draft);assert.deepEqual(restored.items,model.items);
assert(N.startEdit(restored,general.id));N.remove(restored,general.id);assert.equal(restored.editingId,null);assert.deepEqual(restored.draft,N.emptyDraft());assert.equal(restored.items.length,2);
const imported=N.normalise({items:[{id:'x',text:'<script>alert(1)</script>',category:'invalid'},{id:'x',text:'duplicate'}],draft:null});assert.equal(imported.items.length,1);assert.equal(imported.items[0].category,'general');assert.equal(N.escape(imported.items[0].text),'&lt;script&gt;alert(1)&lt;/script&gt;');
const exported=N.exportText(model,topics);assert(exported.includes('General'));assert(exported.includes('Important points to remember'));assert(exported.includes('SUBTOTAL(109,F2:F13)'));

// A small DOM stub exercises form, filter and autosave callbacks without a browser.
const decode=s=>s.replace(/&(amp|lt|gt|quot|#39);/g,(m,c)=>({amp:'&',lt:'<',gt:'>',quot:'"','#39':"'"}[c]));
class Element{
 constructor(tag,attrs,raw){this.tag=tag;this.attrs=attrs;this.dataset={};this.value=decode(attrs.value||'');this.hidden=/\bhidden\b/.test(raw);this.disabled=/\bdisabled\b/.test(raw);this.required=false;this.style={};this.textContent='';this.classList={toggle(){}};for(const [k,v]of Object.entries(attrs))if(k.startsWith('data-'))this.dataset[k.slice(5).replace(/-([a-z])/g,(_,c)=>c.toUpperCase())]=decode(v);}
 setAttribute(k,v){this.attrs[k]=v;}scrollIntoView(){}
}
class Root{
 set innerHTML(value){this.html=value;this.elements=[];for(const m of value.matchAll(/<([a-z][a-z0-9-]*)([^>]*)>/g)){const attrs=Object.fromEntries([...m[2].matchAll(/([a-zA-Z0-9-]+)="([^"]*)"/g)].map(x=>[x[1],x[2]]));this.elements.push(new Element(m[1],attrs,m[2]));}for(const m of value.matchAll(/<(select|textarea)[^>]*id="([^"]+)"[^>]*>([\s\S]*?)<\/\1>/g)){const el=this.querySelector('#'+m[2]);if(m[1]==='textarea')el.value=decode(m[3]);else{const options=[...m[3].matchAll(/<option([^>]*)value="([^"]*)"([^>]*)>/g)];const selected=options.find(x=>/\bselected\b/.test(x[1]+x[3]))||options[0];el.value=decode(selected?.[2]||'');}}}
 get innerHTML(){return this.html;}
 querySelector(s){return this.elements.find(x=>x.attrs.id===s.slice(1))||null;}
 querySelectorAll(s){const attr=s.slice(1,-1);return this.elements.filter(x=>Object.hasOwn(x.attrs,attr));}
}
const root=new Root(),state={errors:structuredClone(previous.errors),savedBooklets:structuredClone(previous.savedBooklets)};let snapshot='',messages=[],downloads=[];
const ctx={state,save(){snapshot=JSON.stringify(state);return true;},toast(text){messages.push(text);},download(...args){downloads.push(args);}};global.confirm=()=>true;
N.render(root,ctx);assert(root.innerHTML.includes('Important points to remember'));assert(root.innerHTML.includes('Choose and build the right formula'));
root.querySelector('#personal-text').value='SUBTOTAL(109,F2:F13) follows visible rows.';root.querySelector('#personal-text').oninput();assert.equal(JSON.parse(snapshot).personalNotes.draft.text,'SUBTOTAL(109,F2:F13) follows visible rows.');
root.querySelector('#personal-category').value='topic';root.querySelector('#personal-category').onchange();assert.equal(root.querySelector('#personal-topic-field').hidden,false);assert.equal(root.querySelector('#personal-topic').required,true);
root.querySelector('#personal-note-form').onsubmit({preventDefault(){}});assert.equal(state.personalNotes.items.length,0);assert(messages.at(-1).includes('Choose the topic'));
root.querySelector('#personal-topic').value='filter-clean';root.querySelector('#personal-topic').onchange();root.querySelector('#personal-note-form').onsubmit({preventDefault(){}});
assert.equal(state.personalNotes.items.length,1);assert.equal(state.personalNotes.items[0].topic,'filter-clean');const savedId=state.personalNotes.items[0].id;
root.querySelectorAll('[data-personal-edit]')[0].onclick();root.querySelector('#personal-category').value='important';root.querySelector('#personal-category').onchange();root.querySelector('#personal-note-form').onsubmit({preventDefault(){}});
assert.equal(state.personalNotes.items.length,1);assert.equal(state.personalNotes.items[0].id,savedId);assert.equal(state.personalNotes.items[0].category,'important');assert.equal(state.personalNotes.items[0].topic,'');
root.querySelector('#personal-text').value='COUNT and COUNTA answer different questions.';root.querySelector('#personal-note-form').onsubmit({preventDefault(){}});assert.equal(state.personalNotes.items.length,2);
root.querySelectorAll('[data-personal-filter]').find(x=>x.dataset.personalFilter==='important').onclick();assert.equal(root.querySelector('#personal-topic-filter').disabled,true);assert.equal(root.querySelectorAll('[data-personal-item]').filter(x=>!x.hidden).length,1);
root.querySelector('#personal-search').value='does not exist';root.querySelector('#personal-search').oninput();assert.equal(root.querySelector('#personal-empty').hidden,false);
root.querySelector('#personal-text').value='Draft to keep after reload';root.querySelector('#personal-text').oninput();const reloaded=JSON.parse(snapshot);N.render(root,{...ctx,state:reloaded});assert.equal(root.querySelector('#personal-text').value,'Draft to keep after reload');
root.querySelector('#personal-export').onclick();assert(downloads.at(-1)[1].includes('SUBTOTAL'));assert.deepEqual(state.errors,previous.errors);assert.deepEqual(state.savedBooklets,previous.savedBooklets);
const app=fs.readFileSync('app.js','utf8'),html=fs.readFileSync('index.html','utf8');assert(app.includes("['notebook','✎','Notebook']"));assert(app.includes('function mistakeLog(root)'));assert(app.includes("notebook('mistakes')"));assert(app.includes('personalNotes:{}'));assert(html.indexOf('personal-notes.js')<html.indexOf('app.js'));
console.log('Personal notebook: all three categories, required topic, draft persistence, edits without duplicates, search/filter, safe text rendering, export, backup round-trip and existing mistake/booklet preservation passed.');
