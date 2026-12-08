const pages = [...document.querySelectorAll(".page")];
const navLinks = [...document.querySelectorAll(".nav-link")];
const crumb = document.getElementById("crumb");

function go(page) {
  if (!document.getElementById(`page-${page}`)) return;
  pages.forEach(p => p.classList.toggle("active", p.id === `page-${page}`));
  navLinks.forEach(n => n.classList.toggle("active", n.dataset.page === page));
  crumb.textContent = navLinks.find(n => n.dataset.page === page)?.textContent.trim() || page;
  document.getElementById("sidebar").classList.remove("open");
  window.scrollTo({top:0,behavior:"smooth"});
}
navLinks.forEach(n => n.addEventListener("click", () => go(n.dataset.page)));
document.querySelectorAll("[data-goto]").forEach(b => b.addEventListener("click", () => go(b.dataset.goto)));
document.getElementById("menuBtn").addEventListener("click", () => document.getElementById("sidebar").classList.toggle("open"));

function toast(message) {
  const el = document.getElementById("toast");
  el.textContent = message;
  el.classList.add("show");
  clearTimeout(toast.timer);
  toast.timer = setTimeout(() => el.classList.remove("show"), 2400);
}

// Preparedness checklist — persisted locally.
const checklist = [
  {id:"water",label:"Drinking water supply"},
  {id:"food",label:"Non-perishable food"},
  {id:"torch",label:"Torch / flashlight and batteries"},
  {id:"power",label:"Power bank and charging cable"},
  {id:"firstaid",label:"First-aid kit and medicines"},
  {id:"radio",label:"Battery-powered radio"},
  {id:"clothes",label:"Basic clothes and hygiene items"},
  {id:"ids",label:"Identity documents (safe copies)"},
  {id:"cash",label:"Emergency cash"},
  {id:"contacts",label:"Family emergency contact list"}
];
const storage = {
  get(key, fallback) { try { const v=localStorage.getItem(key); return v===null?fallback:JSON.parse(v); } catch { return fallback; } },
  set(key, value) { try { localStorage.setItem(key,JSON.stringify(value)); } catch {} }
};
let checked = storage.get("safehaven-checks", []);
function renderChecklist() {
  const supply = document.getElementById("supplyItems");
  const docs = document.getElementById("documentItems");
  supply.innerHTML = ""; docs.innerHTML = "";
  checklist.forEach((item,i) => {
    const label=document.createElement("label"); label.className="check-item";
    const input=document.createElement("input"); input.type="checkbox"; input.checked=checked.includes(item.id);
    input.addEventListener("change",()=>{checked=input.checked?[...checked,item.id]:checked.filter(x=>x!==item.id);storage.set("safehaven-checks",checked);renderChecklist();});
    const text=document.createElement("span");text.textContent=item.label;
    label.append(input,text);(i<7?supply:docs).append(label);
  });
  const count=checklist.filter(x=>checked.includes(x.id)).length;
  const pct=Math.round(count/checklist.length*100);
  document.getElementById("checkPercent").textContent=pct+"%";
  document.getElementById("checkBar").style.width=pct+"%";
  document.getElementById("checkSummary").textContent=`${count} of ${checklist.length} items completed`;
  document.getElementById("progressPercent").textContent=pct+"%";
  document.getElementById("progressText").textContent=pct===100?"Your kit is ready!":pct>=50?"Good progress — keep going":"Let's get prepared";
  document.getElementById("progressSub").textContent=pct===100?"You've checked every item on this demo list.":"Complete your checklist to improve your readiness.";
  document.getElementById("progressCount").textContent=`${count} of ${checklist.length} essentials completed`;
  document.getElementById("miniProgress").style.width=pct+"%";
  document.getElementById("progressRing").style.background=`conic-gradient(#16a89e ${pct*3.6}deg,#e9eff2 0deg)`;
}
renderChecklist();
document.getElementById("resetChecklist").addEventListener("click",()=>{checked=[];storage.set("safehaven-checks",checked);renderChecklist();toast("Checklist reset.");});

// SOS location workflow.
let sosMessage="";
const gpsStatus=document.getElementById("gpsStatus");
const locationOutput=document.getElementById("locationOutput");
document.getElementById("getLocation").addEventListener("click",()=>{
  locationOutput.hidden=true;
  if(!navigator.geolocation){gpsStatus.textContent="This browser does not support location services.";return;}
  gpsStatus.innerHTML='<span class="status-dot"></span> Waiting for location permission…';
  const button=document.getElementById("getLocation");button.disabled=true;button.textContent="REQUESTING LOCATION…";
  navigator.geolocation.getCurrentPosition(pos=>{
    const lat=pos.coords.latitude,lng=pos.coords.longitude;
    const url=`https://www.google.com/maps?q=${lat},${lng}`;
    sosMessage=`EMERGENCY! I need help. My current location: ${url}`;
    document.getElementById("coords").textContent=`Latitude: ${lat.toFixed(6)} · Longitude: ${lng.toFixed(6)}`;
    document.getElementById("mapsUrl").href=url;
    locationOutput.hidden=false;
    gpsStatus.innerHTML='<span class="green-dot"></span> Location captured successfully.';
    button.disabled=false;button.innerHTML="<span>✚</span> GET LOCATION AGAIN";
  },err=>{
    const msg={1:"Permission denied. Allow location in browser settings and retry.",2:"Location unavailable. Try again or share a nearby landmark.",3:"Location request timed out. Please retry."};
    gpsStatus.textContent=msg[err.code]||"Could not get location. Please retry.";
    button.disabled=false;button.innerHTML="<span>✚</span> RETRY LOCATION";
  },{enableHighAccuracy:true,timeout:15000,maximumAge:0});
});
document.getElementById("copyMessage").addEventListener("click",async()=>{try{await navigator.clipboard.writeText(sosMessage);toast("SOS message copied. Share it with your contact.");}catch{toast("Clipboard unavailable in this browser.");}});
document.getElementById("shareMessage").addEventListener("click",async()=>{if(navigator.share){try{await navigator.share({title:"Emergency location",text:sosMessage});}catch{}}else{try{await navigator.clipboard.writeText(sosMessage);toast("Message copied. You can paste it into a message.");}catch{toast("Sharing is not supported here. Copy the map link instead.");}}});

// Contact management using browser Local Storage.
let contacts=storage.get("safehaven-contacts",[]);
const modal=document.getElementById("contactModal");
function renderContacts(){
  const holder=document.getElementById("savedContacts");holder.innerHTML="";
  document.getElementById("contactCount").textContent=`${contacts.length} SAVED`;
  if(!contacts.length){holder.innerHTML='<div class="empty-state">No personal contacts saved yet. Select “Add a contact” to add a trusted person.</div>';return;}
  contacts.forEach((c,i)=>{
    const row=document.createElement("div");row.className="saved-contact";
    const avatar=document.createElement("span");avatar.className="contact-avatar";avatar.textContent=c.name.trim().charAt(0).toUpperCase();
    const info=document.createElement("div");const name=document.createElement("b");name.textContent=c.name;const phone=document.createElement("small");phone.textContent=c.phone;info.append(name,phone);
    const call=document.createElement("a");call.className="contact-call";call.href="tel:"+c.phone.replace(/[^\d+]/g,"");call.textContent="Call ↗";
    const del=document.createElement("button");del.className="delete-contact";del.textContent="×";del.title="Delete contact";del.addEventListener("click",()=>{contacts.splice(i,1);storage.set("safehaven-contacts",contacts);renderContacts();toast("Contact removed.");});
    row.append(avatar,info,call,del);holder.append(row);
  });
}
renderContacts();
function closeModal(){modal.hidden=true;document.getElementById("contactForm").reset();}
document.getElementById("addContactBtn").addEventListener("click",()=>{modal.hidden=false;document.getElementById("contactName").focus();});
document.getElementById("closeModal").addEventListener("click",closeModal);
document.getElementById("cancelModal").addEventListener("click",closeModal);
modal.addEventListener("click",e=>{if(e.target===modal)closeModal();});
document.getElementById("contactForm").addEventListener("submit",e=>{
  e.preventDefault();
  const name=document.getElementById("contactName").value.trim(),phone=document.getElementById("contactPhone").value.trim();
  if(!name||!phone)return;
  contacts.push({name,phone});storage.set("safehaven-contacts",contacts);renderContacts();closeModal();toast("Emergency contact saved in this browser.");
});

// Facility map searches. No facilities are claimed or fabricated by this demo.
document.getElementById("findHospitals").addEventListener("click",()=>window.open("https://www.google.com/maps/search/hospitals+near+me/","_blank","noopener"));
document.getElementById("findShelters").addEventListener("click",()=>window.open("https://www.google.com/maps/search/relief+shelters+near+me/","_blank","noopener"));

// Alert category filters.
document.querySelectorAll(".filter").forEach(btn=>btn.addEventListener("click",()=>{
  document.querySelectorAll(".filter").forEach(b=>b.classList.toggle("active",b===btn));
  document.querySelectorAll(".alert-item").forEach(card=>card.hidden=btn.dataset.filter!=="all"&&card.dataset.kind!==btn.dataset.filter);
}));

// Hazard guidance tabs.
const guides={
 flood:{
  before:["Know whether your home is in a flood-prone area.","Keep drinking water, medicines, torch and documents ready.","Identify higher ground and local evacuation routes."],
  during:["Move to higher ground when flooding threatens.","Never walk, swim or drive through floodwater.","Stay away from fallen power lines and electrical equipment."],
  after:["Return only when authorities say it is safe.","Avoid floodwater that may be contaminated.","Use safe drinking water and check for structural damage."]
 },
 earthquake:{
  before:["Secure heavy furniture and objects that could fall.","Identify safe cover spaces and practice Drop, Cover and Hold On.","Keep an emergency kit and family contact plan ready."],
  during:["Drop to your hands and knees.","Cover your head and neck under sturdy furniture if possible.","Hold on until shaking stops; stay away from windows."],
  after:["Expect aftershocks and be ready to Drop, Cover and Hold On.","Check for injuries and hazards; leave damaged buildings carefully.","Follow official updates and avoid damaged structures."]
 },
 cyclone:{
  before:["Monitor official cyclone bulletins and evacuation notices.","Secure loose outdoor objects and protect important documents.","Charge phones and prepare water, food and medicines."],
  during:["Stay indoors and away from windows.","Do not go outside during a lull; it may be the eye of the storm.","Follow evacuation instructions from local authorities."],
  after:["Wait for the official all-clear before going outside.","Avoid fallen power lines, damaged buildings and floodwater.","Use safe water and report hazards to authorities."]
 },
 fire:{
  before:["Check smoke alarms and plan at least two exit routes.","Keep exits clear and know how to contact emergency services.","Store flammable materials safely."],
  during:["Raise the alarm and evacuate if there is a fire.","Stay low under smoke and use stairs, not elevators.","Once outside, stay out and call emergency services."],
  after:["Do not re-enter until authorities declare it safe.","Seek medical help if exposed to smoke or injured.","Have utilities and building safety checked by professionals."]
 }
};
function renderGuide(kind){
 const data=guides[kind],labels=[["BEFORE","Prepare in advance"],["DURING","What to do"],["AFTER","After the event"]];
 document.getElementById("guideContent").innerHTML=labels.map(([tag,title],i)=>`<article class="guide-phase"><span>${tag}</span><h3>${title}</h3><ul>${data[["before","during","after"][i]].map(x=>`<li>${x}</li>`).join("")}</ul></article>`).join("");
}
renderGuide("flood");
document.querySelectorAll(".guide-tab").forEach(btn=>btn.addEventListener("click",()=>{
 document.querySelectorAll(".guide-tab").forEach(b=>b.classList.toggle("active",b===btn));renderGuide(btn.dataset.hazard);
}));
