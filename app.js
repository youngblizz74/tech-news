/* JOSETECH SPORT TIPS — interface and sample data */
(() => {
  "use strict";

  // Convert only standalone accidental newline markers, never text such as "/news".
  function cleanVisibleNewlineMarkers(root = document.body) {
    const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
    const nodes = [];
    while (walker.nextNode()) nodes.push(walker.currentNode);
    for (const node of nodes) {
      const parent = node.parentElement;
      if (!parent || /^(SCRIPT|STYLE|TEXTAREA|INPUT)$/i.test(parent.tagName)) continue;
      const value = node.nodeValue || "";
      if (!value.includes("\\n") && !/(^|\s)\/n(?=\s|$)/.test(value)) continue;
      const normalized = value.replaceAll("\\n", "\n").replace(/(^|\s)\/n(?=\s|$)/g, "$1\n");
      if (!normalized.includes("\n")) continue;
      const fragment = document.createDocumentFragment();
      normalized.split("\n").forEach((part, index) => {
        if (index) fragment.appendChild(document.createElement("br"));
        if (part) fragment.appendChild(document.createTextNode(part));
      });
      node.parentNode.replaceChild(fragment, node);
    }
  }
  cleanVisibleNewlineMarkers();
  const newlineObserver = new MutationObserver(records => records.forEach(record => {
    if (record.type === "characterData") cleanVisibleNewlineMarkers(record.target.parentElement || document.body);
    record.addedNodes.forEach(node => {
      if (node.nodeType === Node.TEXT_NODE) cleanVisibleNewlineMarkers(node.parentElement || document.body);
      else if (node.nodeType === Node.ELEMENT_NODE) cleanVisibleNewlineMarkers(node);
    });
  }));
  newlineObserver.observe(document.body, {subtree:true, childList:true, characterData:true});

  const teams = [
    {id:"359",name:"Arsenal",short:"ARS",color:"#c91e35",accent:"#ffffff",pattern:"stripe"},
    {id:"363",name:"Chelsea",short:"CHE",color:"#0756a5",accent:"#ffffff",pattern:"stripe"},
    {id:"382",name:"Manchester City",short:"MCI",color:"#70c8e8",accent:"#ffffff",pattern:"plain"},
    {id:"364",name:"Liverpool",short:"LIV",color:"#c8102e",accent:"#f6d36a",pattern:"plain"},
    {id:"361",name:"Newcastle United",short:"NEW",color:"#171717",accent:"#ffffff",pattern:"stripe"},
    {id:"368",name:"Everton",short:"EVE",color:"#164194",accent:"#ffffff",pattern:"plain"},
    {id:"331",name:"Brighton",short:"BHA",color:"#0057b8",accent:"#ffffff",pattern:"stripe"},
    {id:"367",name:"Tottenham",short:"TOT",color:"#f4f5f7",accent:"#142b52",pattern:"plain"}
  ];
  const logoUrl = id => "https://a.espncdn.com/i/teamlogos/soccer/500/" + id + ".png";
  const crest = (id, name) => '<img class="team-crest" src="' + logoUrl(id) + '" alt="Nembo ya ' + name + '" loading="lazy" onerror="this.style.display=\'none\'">';
  const sampleMatches = [
    {home:"Manchester City",away:"Liverpool",homeLogo:"382",awayLogo:"364",time:"18:30",league:"Premier League",state:"Inakuja"},
    {home:"Arsenal",away:"Chelsea",homeLogo:"359",awayLogo:"363",time:"20:00",league:"Premier League",state:"Inakuja"},
    {home:"Newcastle",away:"Everton",homeLogo:"361",awayLogo:"368",time:"22:00",league:"Premier League",state:"Inakuja"},
    {home:"Brighton",away:"Tottenham",homeLogo:"331",awayLogo:"367",time:"22:00",league:"Premier League",state:"Inakuja"}
  ];
  const matchMarkup = m => '<article class="match-card"><div class="match-side">' + crest(m.homeLogo,m.home) + '<span class="team-name">' + m.home + '</span></div><div class="score"><strong>' + m.time + '</strong><span>' + m.state + '</span></div><div class="match-side">' + crest(m.awayLogo,m.away) + '<span class="team-name">' + m.away + '</span></div></article>';
  const homeMatches = document.querySelector("#homeMatches");
  const allMatches = document.querySelector("#allMatches");
  if (homeMatches) homeMatches.innerHTML = sampleMatches.slice(0,2).map(matchMarkup).join("");
  if (allMatches) allMatches.innerHTML = sampleMatches.map(matchMarkup).join("");

  const pages = [...document.querySelectorAll(".page")];
  const navItems = [...document.querySelectorAll(".nav-item")];
  function navigate(id) {
    pages.forEach(page => page.classList.toggle("active", page.id === id));
    navItems.forEach(button => button.classList.toggle("active", button.dataset.go === id));
    window.scrollTo({top:0,behavior:"smooth"});
    if (id === "teams") setTimeout(resizeJerseyViewer, 80);
  }
  function closeDrawer() {
    document.body.classList.remove("drawer-open");
    document.querySelector("#drawerBackdrop")?.setAttribute("aria-hidden","true");
    document.querySelector("#settingsDrawer")?.setAttribute("aria-hidden","true");
    document.querySelector("#settingsToggle")?.setAttribute("aria-expanded","false");
  }
  function openDrawer() {
    document.body.classList.add("drawer-open");
    document.querySelector("#drawerBackdrop")?.setAttribute("aria-hidden","false");
    document.querySelector("#settingsDrawer")?.setAttribute("aria-hidden","false");
    document.querySelector("#settingsToggle")?.setAttribute("aria-expanded","true");
  }
  document.querySelectorAll("[data-go]").forEach(el => el.addEventListener("click",() => {closeDrawer();navigate(el.dataset.go);}));
  document.querySelectorAll("[data-drawer-go]").forEach(el => el.addEventListener("click",() => {closeDrawer();navigate(el.dataset.drawerGo);}));
  document.querySelector("#drawerBackdrop")?.addEventListener("click",closeDrawer);
  document.querySelector("#drawerClose")?.addEventListener("click",closeDrawer);
  document.addEventListener("keydown",event => {if(event.key === "Escape") closeDrawer();});
  document.querySelector("#settingsToggle")?.addEventListener("click",openDrawer);
  document.querySelector("#drawerGoogle")?.addEventListener("click",() => {closeDrawer();navigate("settings");googleNotice();});
  document.querySelector("#profileToggle")?.addEventListener("click",() => navigate("profile"));
  document.querySelector("#searchToggle")?.addEventListener("click",() => {
    const box = document.querySelector("#searchBox");
    if (!box) return;
    box.classList.toggle("hidden");
    if (!box.classList.contains("hidden")) document.querySelector("#searchInput")?.focus();
  });
  document.querySelector("#searchInput")?.addEventListener("input",event => {
    const query = event.target.value.toLowerCase();
    document.querySelectorAll("#homeMatches .match-card").forEach(card => card.style.display = card.textContent.toLowerCase().includes(query) ? "grid" : "none");
  });
  document.querySelectorAll(".date").forEach(button => button.addEventListener("click",() => {
    document.querySelectorAll(".date").forEach(item => item.classList.remove("active"));button.classList.add("active");
  }));
  document.querySelectorAll(".filter").forEach(button => button.addEventListener("click",() => {
    document.querySelectorAll(".filter").forEach(item => item.classList.remove("active"));button.classList.add("active");
  }));
  document.querySelectorAll(".sport-category").forEach(button => button.addEventListener("click",() => {
    document.querySelectorAll(".sport-category").forEach(item => item.classList.remove("active"));button.classList.add("active");
  }));

  function googleNotice() {
    const page = document.querySelector("#settings");
    if (!page) return;
    page.querySelector(".google-notice")?.remove();
    const notice = document.createElement("div");
    notice.className = "notice google-notice";
    notice.textContent = "Kuingia kwa Google kutawezeshwa baada ya kusanidi Google OAuth. Kwa sasa kitufe kinaonyesha njia pekee ya kuingia.";
    page.querySelector(".settings-section")?.after(notice);
  }
  document.querySelector("#googleSignIn")?.addEventListener("click",googleNotice);
  document.querySelector("#googleSignInProfile")?.addEventListener("click",() => {navigate("settings");googleNotice();});

  // Team directory: club crests are fetched from ESPN's public image CDN.
  const teamDirectory = document.querySelector("#teamDirectory");
  let selectedTeam = teams[0];
  function selectTeam(team) {
    selectedTeam = team;
    document.querySelectorAll(".team-tile").forEach(tile => tile.classList.toggle("selected",tile.dataset.teamId === team.id));
    const name = document.querySelector("#kitTeamName");
    const logo = document.querySelector("#kitTeamLogo");
    if (name) name.textContent = team.name;
    if (logo) {logo.src = logoUrl(team.id);logo.alt = "Nembo ya " + team.name;}
    buildJersey(team);
  }
  if (teamDirectory) {
    teamDirectory.innerHTML = teams.map(team => '<button class="team-tile' + (team.id === selectedTeam.id ? ' selected' : '') + '" type="button" data-team-id="' + team.id + '"><img src="' + logoUrl(team.id) + '" alt="" loading="lazy" onerror="this.style.display=\'none\'"><span>' + team.name + '</span></button>').join("");
    teamDirectory.querySelectorAll(".team-tile").forEach(tile => tile.addEventListener("click",() => {
      const team = teams.find(item => item.id === tile.dataset.teamId);
      if (team) selectTeam(team);
    }));
  }

  // A lightweight interactive 3D jersey preview. The kit artwork is illustrative,
  // not a claim that this is an official current-season shirt.
  let renderer = null, scene = null, camera = null, jerseyGroup = null, animationFrame = 0, isDragging = false;
  let pointerX = 0, pointerY = 0, flipOffset = 0;
  const canvas = document.querySelector("#kitCanvas");
  const stage = document.querySelector("#kitStage");
  const loading = document.querySelector("#kitLoading");
  function makeJerseyTexture(team, back = false) {
    const c = document.createElement("canvas"); c.width = 512; c.height = 512;
    const ctx = c.getContext("2d");
    const grad = ctx.createLinearGradient(0,0,512,512);
    grad.addColorStop(0,team.color);grad.addColorStop(.55,team.color);grad.addColorStop(1,"#101820");
    ctx.fillStyle = grad;ctx.fillRect(0,0,512,512);
    if (team.pattern === "stripe") {
      ctx.fillStyle = team.accent + "35";
      for (let x=-120;x<650;x+=105) ctx.fillRect(x,0,38,512);
    } else {
      ctx.fillStyle = team.accent + "18";ctx.fillRect(18,0,12,512);ctx.fillRect(482,0,12,512);
    }
    ctx.fillStyle = team.accent;ctx.globalAlpha=.22;ctx.fillRect(0,40,512,7);ctx.globalAlpha=1;
    ctx.textAlign="center";ctx.fillStyle=team.accent;
    if (back) {
      ctx.font="bold 145px Arial";ctx.fillText("10",256,315);
      ctx.font="bold 30px Arial";ctx.fillText(team.short,256,115);
    } else {
      ctx.font="bold 26px Arial";ctx.fillText("JOSETECH",256,110);
      ctx.font="bold 15px Arial";ctx.fillText("SPORT",256,136);
      ctx.font="bold 13px Arial";ctx.fillText("MATCHDAY",256,430);
    }
    const texture = new THREE.CanvasTexture(c);texture.colorSpace = THREE.SRGBColorSpace || THREE.sRGBEncoding;return texture;
  }
  function makeFallbackCrest(team) {
    const c=document.createElement("canvas");c.width=128;c.height=128;const x=c.getContext("2d");
    x.fillStyle="#fff";x.beginPath();x.arc(64,64,59,0,Math.PI*2);x.fill();
    x.fillStyle=team.color;x.beginPath();x.arc(64,64,52,0,Math.PI*2);x.fill();
    x.fillStyle=team.accent;x.font="bold 34px Arial";x.textAlign="center";x.textBaseline="middle";x.fillText(team.short,64,66);
    return new THREE.CanvasTexture(c);
  }
  function makeBackNumberTexture(team) {
    const c=document.createElement("canvas");c.width=256;c.height=256;const x=c.getContext("2d");
    x.clearRect(0,0,256,256);x.textAlign="center";x.textBaseline="middle";
    x.font="900 170px Arial";x.lineWidth=8;x.strokeStyle="#00000055";x.strokeText("10",128,130);
    x.fillStyle=team.accent;x.fillText("10",128,130);
    return new THREE.CanvasTexture(c);
  }
  function createJerseyShape() {
    const shape = new THREE.Shape();
    shape.moveTo(-.34,1.02);shape.lineTo(-.73,.78);shape.lineTo(-.98,.35);shape.lineTo(-.75,.16);
    shape.lineTo(-.57,.42);shape.lineTo(-.52,-1.12);shape.lineTo(.52,-1.12);shape.lineTo(.57,.42);
    shape.lineTo(.75,.16);shape.lineTo(.98,.35);shape.lineTo(.73,.78);shape.lineTo(.34,1.02);
    shape.quadraticCurveTo(.28,.70,0,.70);shape.quadraticCurveTo(-.28,.70,-.34,1.02);
    return shape;
  }
  function buildJersey(team) {
    if (!window.THREE || !renderer || !scene) {
      if (loading) loading.textContent = "3D haipatikani kwenye browser hii.";
      return;
    }
    if (jerseyGroup) {scene.remove(jerseyGroup);jerseyGroup.traverse(obj => {
      if (obj.geometry) obj.geometry.dispose();
      if (obj.material) {const mats=Array.isArray(obj.material)?obj.material:[obj.material];mats.forEach(mat=>{mat.map?.dispose();mat.dispose();});}
    });}
    jerseyGroup = new THREE.Group();
    const geometry = new THREE.ExtrudeGeometry(createJerseyShape(),{depth:.12,bevelEnabled:true,bevelSegments:3,steps:1,bevelSize:.035,bevelThickness:.035,curveSegments:12});
    geometry.computeVertexNormals();
    const shirt = new THREE.Mesh(geometry,new THREE.MeshStandardMaterial({map:makeJerseyTexture(team),color:0xffffff,roughness:.82,metalness:0.01}));
    shirt.position.z=-.06;jerseyGroup.add(shirt);
    const loader = new THREE.TextureLoader();loader.setCrossOrigin("anonymous");
    const crestTexture = loader.load(logoUrl(team.id),undefined,undefined,() => {
      const fallback = makeFallbackCrest(team);
      crest.material.map = fallback;crest.material.needsUpdate = true;
    });
    const crest = new THREE.Mesh(new THREE.PlaneGeometry(.25,.25),new THREE.MeshBasicMaterial({map:crestTexture,transparent:true,side:THREE.DoubleSide,depthWrite:false}));
    crest.position.set(-.29,.38,.105);jerseyGroup.add(crest);
    const backNumber = new THREE.Mesh(new THREE.PlaneGeometry(.7,.8),new THREE.MeshBasicMaterial({map:makeBackNumberTexture(team),transparent:true,side:THREE.DoubleSide,depthWrite:false}));
    backNumber.position.set(0,.03,-.125);backNumber.rotation.y=Math.PI;jerseyGroup.add(backNumber);
    // Neck opening accent and subtle fabric seams.
    const collar = new THREE.Mesh(new THREE.TorusGeometry(.16,.025,8,32),new THREE.MeshStandardMaterial({color:team.accent,roughness:.7}));
    collar.position.set(0,.69,.105);collar.scale.set(1.35,.55,1);jerseyGroup.add(collar);
    jerseyGroup.rotation.y=flipOffset;jerseyGroup.rotation.x=-.04;scene.add(jerseyGroup);
    if (loading) loading.classList.add("hidden");
  }
  function resizeJerseyViewer() {
    if (!renderer || !camera || !stage) return;
    const width = Math.max(1,stage.clientWidth), height = Math.max(1,stage.clientHeight);
    renderer.setSize(width,height,false);camera.aspect=width/height;camera.updateProjectionMatrix();
  }
  function initJerseyViewer() {
    if (!canvas || !stage || !window.THREE || renderer) return;
    try {
      renderer = new THREE.WebGLRenderer({canvas,alpha:true,antialias:true});
      renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1,1.6));
      renderer.outputColorSpace = THREE.SRGBColorSpace || THREE.sRGBEncoding;
      scene = new THREE.Scene();
      camera = new THREE.PerspectiveCamera(34,1,.1,100);camera.position.set(0,0,5.1);
      scene.add(new THREE.AmbientLight(0xffffff,1.35));
      const keyLight=new THREE.DirectionalLight(0xffffff,2.1);keyLight.position.set(-3,4,5);scene.add(keyLight);
      const rimLight=new THREE.DirectionalLight(0x75d9bd,1.1);rimLight.position.set(3,1,-3);scene.add(rimLight);
      buildJersey(selectedTeam);resizeJerseyViewer();
      const animate=()=>{
        animationFrame=requestAnimationFrame(animate);
        if(jerseyGroup&&!isDragging&&document.querySelector("#teams")?.classList.contains("active")) jerseyGroup.rotation.y += .0025;
        renderer.render(scene,camera);
      };
      animate();
      canvas.addEventListener("pointerdown",event=>{isDragging=true;pointerX=event.clientX;pointerY=event.clientY;canvas.setPointerCapture?.(event.pointerId);});
      canvas.addEventListener("pointermove",event=>{if(!isDragging||!jerseyGroup)return;const dx=event.clientX-pointerX,dy=event.clientY-pointerY;jerseyGroup.rotation.y+=dx*.012;jerseyGroup.rotation.x=Math.max(-.45,Math.min(.45,jerseyGroup.rotation.x+dy*.006));pointerX=event.clientX;pointerY=event.clientY;});
      const stopDrag=()=>{isDragging=false;};canvas.addEventListener("pointerup",stopDrag);canvas.addEventListener("pointercancel",stopDrag);
      window.addEventListener("resize",resizeJerseyViewer);
      if ("ResizeObserver" in window) new ResizeObserver(resizeJerseyViewer).observe(stage);
    } catch(error) {
      console.error("Jersey viewer:",error);
      if(loading) loading.textContent="3D preview haikuweza kuanzishwa. Jaribu browser nyingine.";
    }
  }
  document.querySelector("#kitFlip")?.addEventListener("click",()=>{if(jerseyGroup) jerseyGroup.rotation.y+=Math.PI;});
  document.querySelector("#kitReset")?.addEventListener("click",()=>{if(jerseyGroup){jerseyGroup.rotation.set(-.04,0,0);}});
  initJerseyViewer();
  window.addEventListener("load",resizeJerseyViewer,{once:true});
  if (!window.THREE && loading) loading.textContent="3D library haikupatikana. Angalia internet kisha refresh.";
})();