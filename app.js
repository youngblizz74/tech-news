const sampleMatches = [
  {home:"Manchester City",away:"Liverpool",h:"MCI",a:"LIV",time:"18:30",league:"Premier League",state:"Inakuja"},
  {home:"Arsenal",away:"Chelsea",h:"ARS",a:"CHE",time:"20:00",league:"Premier League",state:"Inakuja"},
  {home:"Newcastle",away:"Everton",h:"NEW",a:"EVE",time:"22:00",league:"Premier League",state:"Inakuja"},
  {home:"Brighton",away:"Tottenham",h:"BHA",a:"TOT",time:"22:00",league:"Premier League",state:"Inakuja"}
];
const matchMarkup = (m) => `<article class="match-card"><div class="match-side"><span class="mini-badge">${m.h}</span><span>${m.home}</span></div><div class="score"><strong>${m.time}</strong><span>${m.state}</span></div><div class="match-side"><span>${m.away}</span><span class="mini-badge">${m.a}</span></div></article>`;
document.querySelector("#homeMatches").innerHTML = sampleMatches.slice(0,2).map(matchMarkup).join("");
document.querySelector("#allMatches").innerHTML = sampleMatches.map(matchMarkup).join("");
const pages = [...document.querySelectorAll(".page")];
const navItems = [...document.querySelectorAll(".nav-item")];
function navigate(id){
  pages.forEach(p=>p.classList.toggle("active",p.id===id));
  navItems.forEach(b=>b.classList.toggle("active",b.dataset.go===id));
  window.scrollTo({top:0,behavior:"smooth"});
}
document.querySelectorAll("[data-go]").forEach(el=>el.addEventListener("click",()=>navigate(el.dataset.go)));
document.querySelector("#searchToggle").addEventListener("click",()=>{
  const box=document.querySelector("#searchBox");box.classList.toggle("hidden");
  if(!box.classList.contains("hidden"))document.querySelector("#searchInput").focus();
});
document.querySelector("#searchInput").addEventListener("input",e=>{
  const q=e.target.value.toLowerCase();
  document.querySelectorAll("#homeMatches .match-card").forEach(card=>card.style.display=card.textContent.toLowerCase().includes(q)?"grid":"none");
});
document.querySelectorAll(".date").forEach(btn=>btn.addEventListener("click",()=>{
  document.querySelectorAll(".date").forEach(x=>x.classList.remove("active"));btn.classList.add("active");
}));
document.querySelectorAll(".filter").forEach(btn=>btn.addEventListener("click",()=>{
  document.querySelectorAll(".filter").forEach(x=>x.classList.remove("active"));btn.classList.add("active");
}));
document.querySelectorAll(".sport-pill").forEach(btn=>btn.addEventListener("click",()=>{
  document.querySelectorAll(".sport-pill").forEach(x=>x.classList.remove("selected"));btn.classList.add("selected");
}));
document.querySelector("#signInInfo").addEventListener("click",()=>alert("Usajili na kuingia vitaongezwa kwenye hatua inayofuata."));
