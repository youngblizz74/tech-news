
/* Convert accidental newline markers in visible text into real line breaks. */
function cleanVisibleNewlineMarkers(root=document.body){
 const walker=document.createTreeWalker(root,NodeFilter.SHOW_TEXT);
 const nodes=[];
 while(walker.nextNode()) nodes.push(walker.currentNode);
 for(const node of nodes){
  if(!node.parentElement || /^(SCRIPT|STYLE|TEXTAREA|INPUT)$/i.test(node.parentElement.tagName)) continue;
  const value=node.nodeValue;
  if(!value.includes("\\n") && !value.includes("/n")) continue;
  const normalized=value.replaceAll("\\n","\n").replaceAll("/n","\n");
  const parts=normalized.split("\n");
  const fragment=document.createDocumentFragment();
  parts.forEach((part,index)=>{if(index) fragment.appendChild(document.createElement("br"));if(part) fragment.appendChild(document.createTextNode(part));});
  node.parentNode.replaceChild(fragment,node);
 }
}
cleanVisibleNewlineMarkers();
const newlineMarkerObserver=new MutationObserver(records=>{
 for(const record of records){
  if(record.type==="characterData") cleanVisibleNewlineMarkers(record.target.parentElement||document.body);
  else record.addedNodes.forEach(node=>{if(node.nodeType===Node.TEXT_NODE) cleanVisibleNewlineMarkers(node.parentElement||document.body);else if(node.nodeType===Node.ELEMENT_NODE) cleanVisibleNewlineMarkers(node);});
 }
});
newlineMarkerObserver.observe(document.body,{subtree:true,childList:true,characterData:true});

const sampleMatches = [
 {home:"Manchester City",away:"Liverpool",h:"MCI",a:"LIV",time:"18:30",league:"Premier League",state:"Inakuja",homeLogo:"382",awayLogo:"364"},
 {home:"Arsenal",away:"Chelsea",h:"ARS",a:"CHE",time:"20:00",league:"Premier League",state:"Inakuja",homeLogo:"359",awayLogo:"363"},
 {home:"Newcastle",away:"Everton",h:"NEW",a:"EVE",time:"22:00",league:"Premier League",state:"Inakuja",homeLogo:"361",awayLogo:"368"},
 {home:"Brighton",away:"Tottenham",h:"BHA",a:"TOT",time:"22:00",league:"Premier League",state:"Inakuja",homeLogo:"331",awayLogo:"367"}
];
const sampleLive={home:"Manchester City",away:"Liverpool",h:"MCI",a:"LIV",homeLogo:"382",awayLogo:"364",score:"1 - 0",status:"LIVE · 62′"};
const sampleEnded={home:"Arsenal",away:"Chelsea",h:"ARS",a:"CHE",homeLogo:"359",awayLogo:"363",score:"2 - 1",status:"IMEISHA"};
const logoUrl=id=>`https://a.espncdn.com/i/teamlogos/soccer/500/${id}.png`;
const crest=(id,name)=>`<img class="team-crest" src="${logoUrl(id)}" alt="Logo ya ${name}" loading="lazy" onerror="this.style.display='none'">`;
const matchMarkup=m=>`<article class="match-card"><div class="match-side">${crest(m.homeLogo,m.home)}<span class="team-name">${m.home}</span></div><div class="score"><strong>${m.time}</strong><span>${m.state}</span></div><div class="match-side">${crest(m.awayLogo,m.away)}<span class="team-name">${m.away}</span></div></article>`;
document.querySelector("#homeMatches").innerHTML=sampleMatches.slice(0,2).map(matchMarkup).join("");
document.querySelector("#allMatches").innerHTML=sampleMatches.map(matchMarkup).join("");
const pages=[...document.querySelectorAll(".page")],navItems=[...document.querySelectorAll(".nav-item")];
function navigate(id){pages.forEach(p=>p.classList.toggle("active",p.id===id));navItems.forEach(b=>b.classList.toggle("active",b.dataset.go===id));window.scrollTo({top:0,behavior:"smooth"});}
function closeDrawer(){document.body.classList.remove("drawer-open");document.querySelector("#drawerBackdrop").setAttribute("aria-hidden","true");document.querySelector("#settingsDrawer").setAttribute("aria-hidden","true");document.querySelector("#settingsToggle").setAttribute("aria-expanded","false");}
function openDrawer(){document.body.classList.add("drawer-open");document.querySelector("#drawerBackdrop").setAttribute("aria-hidden","false");document.querySelector("#settingsDrawer").setAttribute("aria-hidden","false");document.querySelector("#settingsToggle").setAttribute("aria-expanded","true");}
document.querySelectorAll("[data-go]").forEach(el=>el.addEventListener("click",()=>{closeDrawer();navigate(el.dataset.go);}));
document.querySelectorAll("[data-drawer-go]").forEach(el=>el.addEventListener("click",()=>{closeDrawer();navigate(el.dataset.drawerGo);}));
document.querySelector("#drawerBackdrop").addEventListener("click",closeDrawer);
document.querySelector("#drawerClose").addEventListener("click",closeDrawer);
document.addEventListener("keydown",e=>{if(e.key==="Escape")closeDrawer();});
document.querySelector("#settingsToggle").setAttribute("aria-expanded","false");
document.querySelector("#settingsToggle").addEventListener("click",openDrawer);
document.querySelector("#drawerGoogle").addEventListener("click",()=>{closeDrawer();navigate("settings");googleNotice();});
document.querySelector("#profileToggle").addEventListener("click",()=>navigate("profile"));
document.querySelector("#searchToggle").addEventListener("click",()=>{const box=document.querySelector("#searchBox");box.classList.toggle("hidden");if(!box.classList.contains("hidden"))document.querySelector("#searchInput").focus();});
document.querySelector("#searchInput").addEventListener("input",e=>{const q=e.target.value.toLowerCase();document.querySelectorAll("#homeMatches .match-card").forEach(card=>card.style.display=card.textContent.toLowerCase().includes(q)?"grid":"none");});
document.querySelectorAll(".date").forEach(btn=>btn.addEventListener("click",()=>{document.querySelectorAll(".date").forEach(x=>x.classList.remove("active"));btn.classList.add("active");}));
document.querySelectorAll(".filter").forEach(btn=>btn.addEventListener("click",()=>{document.querySelectorAll(".filter").forEach(x=>x.classList.remove("active"));btn.classList.add("active");}));
const showcaseContent=document.querySelector("#showcaseContent");
function renderShowcase(type){
 document.querySelectorAll(".showcase-tab").forEach(b=>b.classList.toggle("active",b.dataset.showcase===type));
 let m=type==="live"?sampleLive:type==="ended"?sampleEnded:{home:"Arsenal",away:"Chelsea",h:"ARS",a:"CHE",homeLogo:"359",awayLogo:"363",score:"20:00",status:"26 DESEMBA"};
 document.querySelector("#showcaseCaption").textContent=type==="live"?"Matokeo ya mfano · si live halisi":type==="ended"?"Matokeo ya mfano · si rasmi":"Ratiba ya mechi · mfano";
 showcaseContent.innerHTML=`<div class="featured-match"><div class="featured-team">${crest(m.homeLogo,m.home)}<b>${m.home}</b><small>Nyumbani</small></div><div class="featured-score"><strong>${m.score}</strong><span>${m.status}</span>${type==="live"?'<em>LIVE</em>':""}</div><div class="featured-team">${crest(m.awayLogo,m.away)}<b>${m.away}</b><small>Ugenini</small></div></div>`;
}
document.querySelectorAll(".showcase-tab").forEach(b=>b.addEventListener("click",()=>renderShowcase(b.dataset.showcase)));
renderShowcase("upcoming");
document.querySelectorAll(".sport-category").forEach(btn=>btn.addEventListener("click",()=>{document.querySelectorAll(".sport-category").forEach(x=>x.classList.remove("active"));btn.classList.add("active");}));
function googleNotice(){const msg=document.createElement("div");msg.className="notice";msg.textContent="Kuingia kwa Google kutawezeshwa baada ya kusanidi Google OAuth. Kwa sasa kitufe kinaonyesha njia pekee ya kuingia.";const page=document.querySelector("#settings");const old=page.querySelector(".google-notice");if(old)old.remove();msg.classList.add("google-notice");page.querySelector(".settings-section").after(msg);}
document.querySelector("#googleSignIn").addEventListener("click",googleNotice);
document.querySelector("#googleSignInProfile").addEventListener("click",()=>{navigate("settings");googleNotice();});
