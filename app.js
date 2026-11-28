const STORE = "alltagspilot_mvp_v1";
const today = new Date();
const isoToday = () => new Date().toISOString().slice(0,10);
const initial = {people:[],tasks:[],deadlines:[],notes:[]};
let data = load();
let currentView = "overview";
function load(){try{return {...initial,...JSON.parse(localStorage.getItem(STORE)||"{}")}}catch{return {...initial}}}
function save(){localStorage.setItem(STORE,JSON.stringify(data));render()}
function esc(s=""){return String(s).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]))}
function fmt(d){if(!d)return "Kein Datum";return new Date(d+"T12:00:00").toLocaleDateString("de-DE")}
function dueClass(d){if(!d)return "";if(d<isoToday())return "overdue";let days=(new Date(d)-new Date(isoToday()))/86400000;return days<=7?"warn":""}
function header(kicker,title,desc,action){return `<div class="eyebrow">${kicker}</div><h1 class="page-title">${title}</h1><p class="subhead">${desc}</p>${action?`<div class="toolbar"><span></span><button class="btn" data-add="${action}">＋ Neu hinzufügen</button></div>`:""}`}
function empty(title,desc){return `<div class="empty"><strong>${title}</strong>${desc}</div>`}
function card(title,meta,tag="",tagClass=""){return `<article class="item-card"><div class="item-main"><div class="item-title">${esc(title)}</div><div class="item-meta">${esc(meta)}</div></div>${tag?`<span class="pill ${tagClass}">${esc(tag)}</span>`:""}</article>`}
function render(){
 const app=document.querySelector("#app");
 document.querySelectorAll(".nav-item").forEach(b=>b.classList.toggle("active",b.dataset.view===currentView));
 if(currentView==="overview") app.innerHTML=overview();
 if(currentView==="people") app.innerHTML=peopleView();
 if(currentView==="tasks") app.innerHTML=tasksView();
 if(currentView==="deadlines") app.innerHTML=deadlinesView();
 if(currentView==="notes") app.innerHTML=notesView();
}
function overview(){
 const open=data.tasks.filter(t=>!t.done).length;
 const upcoming=data.deadlines.filter(d=>d.date>=isoToday()).length;
 const overdue=data.deadlines.filter(d=>d.date<isoToday()).length;
 const soon=[...data.deadlines].sort((a,b)=>(a.date||"").localeCompare(b.date||"")).slice(0,4);
 return `<div class="hero"><div><div class="eyebrow">DEIN ALLTAG. BESSER ORGANISIERT.</div><h1>Gemeinsam den Überblick behalten.</h1><p>Menschen unterstützen kostet Kraft. ALLTAGSPILOT hilft dir, Aufgaben, Termine und wichtige Informationen an einem Ort zu sammeln.</p></div><div class="hero-art">🧭</div></div>
 <div class="stats"><div class="stat"><div class="stat-label">Menschen im Überblick</div><div class="stat-value">${data.people.length}</div><div class="stat-foot">Angelegte Personen</div></div><div class="stat"><div class="stat-label">Offene Aufgaben</div><div class="stat-value">${open}</div><div class="stat-foot">Noch zu erledigen</div></div><div class="stat"><div class="stat-label">Anstehende Fristen</div><div class="stat-value">${upcoming}</div><div class="stat-foot">${overdue?overdue+" überfällig": "Alles im Blick"}</div></div></div>
 <div class="section-head"><h2>Demnächst wichtig</h2><button class="btn ghost" data-view="deadlines">Alle Fristen →</button></div>
 <div class="list">${soon.length?soon.map(d=>card(d.title,`${fmt(d.date)} · ${d.person||"Ohne Zuordnung"}`,"Frist",dueClass(d.date))).join(""):empty("Noch keine Fristen eingetragen","Lege eine Frist an, damit nichts untergeht.")}</div>
 <div class="section-head"><h2>Deine nächsten Schritte</h2><button class="btn ghost" data-view="tasks">Alle Aufgaben →</button></div>
 <div class="list">${data.tasks.filter(t=>!t.done).slice(0,3).map(t=>card(t.title,`${t.person||"Allgemein"} · ${t.date?fmt(t.date):"Ohne Termin"}`,"Offen")).join("")||empty("Keine offenen Aufgaben","Eine kleine To-do-Liste kann den Kopf entlasten.")}</div>`;
}
function peopleView(){return `${header("DEIN UNTERSTÜTZUNGSNETZWERK","Menschen","Organisiere, für wen du da bist – ohne unnötige sensible Details.","person")}<div class="list">${data.people.map(p=>`<article class="item-card"><div class="item-main"><div class="item-title">${esc(p.name)}</div><div class="item-meta">${esc(p.relation||"Beziehung nicht angegeben")}${p.contact?" · "+esc(p.contact):""}</div></div><button class="btn secondary" data-delete="people" data-id="${p.id}">Entfernen</button></article>`).join("")||empty("Noch niemand eingetragen","Füge eine Person hinzu, für die du Aufgaben koordinierst.")}</div>`}
function tasksView(){return `${header("KLEINE SCHRITTE, WENIGER KOPFCHAOS","Aufgaben","Halte fest, was ansteht – und hake Erledigtes ab.","task")}<div class="list">${data.tasks.map(t=>`<article class="item-card"><div class="item-main"><div class="item-title">${t.done?"✓ ":""}${esc(t.title)}</div><div class="item-meta">${esc(t.person||"Allgemein")} · ${t.date?fmt(t.date):"Ohne Termin"}</div></div><div style="display:flex;gap:7px"><button class="btn secondary" data-toggle="${t.id}">${t.done?"Wieder öffnen":"Erledigt"}</button><button class="btn secondary" data-delete="tasks" data-id="${t.id}">×</button></div></article>`).join("")||empty("Noch keine Aufgaben","Erstelle eine Aufgabe – zum Beispiel einen Rückruf oder Einkauf.")}</div>`}
function deadlinesView(){return `${header("NICHTS MEHR VERPASSEN","Fristen & Termine","Trage wichtige Termine und Fristen ein. Prüfe rechtliche Fristen immer direkt im Originalbescheid.","deadline")}<div class="list">${[...data.deadlines].sort((a,b)=>a.date.localeCompare(b.date)).map(d=>`<article class="item-card"><div class="item-main"><div class="item-title">${esc(d.title)}</div><div class="item-meta">${fmt(d.date)} · ${esc(d.person||"Allgemein")}${d.note?" · "+esc(d.note):""}</div></div><div style="display:flex;gap:7px;align-items:center"><span class="pill ${dueClass(d.date)}">${d.date<isoToday()?"Überfällig":"Eingetragen"}</span><button class="btn secondary" data-delete="deadlines" data-id="${d.id}">×</button></div></article>`).join("")||empty("Noch keine Fristen","Erfasse zum Beispiel einen Arzttermin oder ein Rückmeldedatum.")}</div>`}
function notesView(){return `${header("GEDANKEN UND INFORMATIONEN","Notizen","Halte organisatorische Hinweise fest. Speichere hier keine Passwörter oder vertraulichen Gesundheitsdaten.","note")}<div class="list">${data.notes.map(n=>`<article class="note-card"><b>${esc(n.title)}</b><div class="item-meta">${fmt(n.created)}</div><p>${esc(n.body)}</p><button class="btn secondary" data-delete="notes" data-id="${n.id}">Notiz löschen</button></article>`).join("")||empty("Noch keine Notizen","Hier kannst du Gesprächsnotizen oder kleine Merkhilfen sammeln.")}</div>`}
function openModal(type){
 const modal=document.querySelector("#modal"),body=document.querySelector("#modal-body"),title=document.querySelector("#modal-title");
 const personOptions=`<option value="">Allgemein / nicht zugeordnet</option>${data.people.map(p=>`<option>${esc(p.name)}</option>`).join("")}`;
 const forms={
 person:{name:"Person hinzufügen",html:`<div class="field"><label>Name oder Kürzel *</label><input name="name" required maxlength="70" placeholder="z. B. Mama oder M."></div><div class="field"><label>Beziehung</label><input name="relation" maxlength="60" placeholder="z. B. Mutter, Partner, Nachbarin"></div><div class="field"><label>Kontakt (optional)</label><input name="contact" maxlength="80" placeholder="Telefon oder E-Mail – nur wenn nötig"></div>`},
 task:{name:"Aufgabe erstellen",html:`<div class="field"><label>Was ist zu tun? *</label><input name="title" required maxlength="120" placeholder="z. B. Rezept abholen"></div><div class="field"><label>Für wen?</label><select name="person">${personOptions}</select></div><div class="field"><label>Bis wann? (optional)</label><input type="date" name="date"></div>`},
 deadline:{name:"Frist oder Termin eintragen",html:`<div class="field"><label>Bezeichnung *</label><input name="title" required maxlength="120" placeholder="z. B. Rückmeldung Versicherung"></div><div class="field"><label>Für wen?</label><select name="person">${personOptions}</select></div><div class="field"><label>Datum *</label><input type="date" name="date" required></div><div class="field"><label>Hinweis (optional)</label><input name="note" maxlength="160" placeholder="z. B. Unterlagen bereithalten"></div>`},
 note:{name:"Notiz erstellen",html:`<div class="field"><label>Titel *</label><input name="title" required maxlength="100"></div><div class="field"><label>Notiz *</label><textarea name="body" required maxlength="1500" placeholder="Organisatorische Notiz ..."></textarea></div>`}
 };
 const f=forms[type];title.textContent=f.name;body.innerHTML=`<form id="create-form">${f.html}<div class="form-actions"><button type="button" class="btn secondary" id="cancel">Abbrechen</button><button class="btn">Speichern</button></div></form>`;
 body.querySelector("#cancel").onclick=()=>modal.close();
 body.querySelector("#create-form").onsubmit=e=>{e.preventDefault();const o=Object.fromEntries(new FormData(e.target));o.id=crypto.randomUUID?.()||String(Date.now());if(type==="note")o.created=isoToday();data[{person:"people",task:"tasks",deadline:"deadlines",note:"notes"}[type]].push(o);save();modal.close()};
 modal.showModal();
}
document.addEventListener("click",e=>{
 const nav=e.target.closest("[data-view]");if(nav){currentView=nav.dataset.view;render();return}
 const add=e.target.closest("[data-add]");if(add){openModal(add.dataset.add);return}
 const del=e.target.closest("[data-delete]");if(del){data[del.dataset.delete]=data[del.dataset.delete].filter(x=>x.id!==del.dataset.id);save();return}
 const toggle=e.target.closest("[data-toggle]");if(toggle){const t=data.tasks.find(x=>x.id===toggle.dataset.toggle);if(t)t.done=!t.done;save()}
});
render();