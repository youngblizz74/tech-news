const LEAGUES = {
  567: { label: 'Tanzania · NBC Premier League', short: 'Tanzania', season: currentSeason() },
  39: { label: 'England · Premier League', short: 'England', season: currentSeason() },
  140: { label: 'Spain · La Liga', short: 'Spain', season: currentSeason() },
  135: { label: 'Italia · Serie A', short: 'Italia', season: currentSeason() },
  78: { label: 'Germany · Bundesliga', short: 'Germany', season: currentSeason() },
  61: { label: 'France · Ligue 1', short: 'France', season: currentSeason() }
};

const DEMO_STANDINGS = [
  ['Young Africans', 22, 17, 4, 1, 31, 55],
  ['Simba SC', 22, 16, 5, 1, 29, 53],
  ['Azam FC', 22, 13, 5, 4, 20, 44],
  ['Coastal Union', 22, 10, 7, 5, 8, 37],
  ['KMC FC', 22, 9, 6, 7, 2, 33],
  ['Namungo FC', 22, 8, 7, 7, 1, 31]
];

const DEMO_FIXTURES = [
  { home: 'Young Africans', away: 'Simba SC', league: 'NBC Premier League', date: nextMatchDate(1), time: '16:00', fixture: 0, demo: true },
  { home: 'Azam FC', away: 'Coastal Union', league: 'NBC Premier League', date: nextMatchDate(1), time: '19:00', fixture: 0, demo: true },
  { home: 'Arsenal', away: 'Liverpool', league: 'Premier League', date: nextMatchDate(2), time: '18:30', fixture: 0, demo: true }
];

const $ = (selector) => document.querySelector(selector);
const matchList = $('#match-list');
const liveList = $('#live-list');
const liveStatus = $('#live-status');
const standingsBody = $('#standings-body');
const leagueSelect = $('#league-select');
const status = $('#data-status');
const pageParams = new URLSearchParams(location.search);
let fixtures = [];
let demoMode = false;
let initialDeepLinkHandled = false;
let loadSequence = 0;
let matchFilter = 'all';
let toastTimer;

function currentSeason() {
  const now = new Date();
  return now.getMonth() >= 6 ? now.getFullYear() : now.getFullYear() - 1;
}

function renderForm(value) {
  const form = String(value || '').toUpperCase().replace(/[^WDL]/g, '').slice(-5);
  if (!form) return '<span class="form-na">—</span>';
  return `<span class="form-strip" aria-label="Fomu ya hivi karibuni: ${form.split('').join(', ')}">${form.split('').map((result) => `<span class="form-dot form-${result.toLowerCase()}" aria-hidden="true">${result}</span>`).join('')}</span>`;
}

function nextMatchDate(days) {
  const [year, month, day] = dateKeyInTanzania(new Date()).split('-').map(Number);
  return new Date(Date.UTC(year, month - 1, day + days)).toISOString().slice(0, 10);
}

function dateLabel(date, options = { weekday: 'short', day: 'numeric', month: 'short' }) {
  return new Intl.DateTimeFormat('sw-TZ', { ...options, timeZone: 'Africa/Dar_es_Salaam' }).format(new Date(date));
}

function escapeHtml(value = '') {
  return String(value).replace(/[&<>"']/g, (char) => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
  }[char]));
}

function teamBadge(name, logo, className) {
  let image = '';
  try {
    const url = new URL(logo);
    if (url.protocol === 'https:' && url.hostname === 'media.api-sports.io') {
      image = `<img src="${escapeHtml(url.href)}" alt="" loading="lazy">`;
    }
  } catch {
    image = '';
  }
  return `<span class="${className}" data-team-name="${escapeHtml(name)}">${image || escapeHtml(initials(name))}</span>`;
}

function selectedLeague() {
  return LEAGUES[leagueSelect.value] || LEAGUES[567];
}

function setStatus(message, kind = 'live') {
  status.className = `data-status${kind === 'demo' ? ' is-demo' : kind === 'error' ? ' is-error' : ''}`;
  status.innerHTML = `<span class="status-dot"></span><span>${escapeHtml(message)}</span>`;
}

async function getApiData(type, params = {}) {
  const query = new URLSearchParams({ type, ...params });
  const response = await fetch(`/api/football?${query}`, { headers: { Accept: 'application/json' } });
  const result = await response.json().catch(() => ({}));
  if (!response.ok) throw new Error(result.error || `Taarifa hazikupatikana (${response.status}).`);
  return result;
}

function renderTopEvent(match, isDemo) {
  const card = $('#top-event-card');
  if (!card) return;
  if (!match) {
    card.innerHTML = '<div class="hero-match-meta"><span>TOP EVENTS</span><span class="hero-match-state">HAKUNA MECHI</span></div><div class="hero-match-body"><div class="hero-match-copy"><strong>Hakuna mechi zilizopangwa</strong><p>Jaribu tena baadaye au chagua ligi nyingine.</p></div></div><div class="hero-match-footer"><span>TAARIFA ZA CHANZO</span><span>EAT</span></div>';
    return;
  }
  const hasScore = match.homeScore !== null && match.homeScore !== undefined;
  const score = hasScore ? `${match.homeScore ?? 0} : ${match.awayScore ?? 0}` : 'VS';
  const state = match.isLive ? (match.elapsed ? `LIVE · ${match.elapsed}′` : 'LIVE') : isDemo ? 'DEMO' : 'RATIBA';
  const time = match.isLive ? 'INAENDELEA SASA' : `${dateLabel(match.date)} · ${match.time || 'Muda haujathibitishwa'} EAT`;
  card.innerHTML = `<div class="hero-match-meta"><span>${escapeHtml(match.league || 'FOOTBALL')}</span><span class="hero-match-state ${match.isLive ? 'is-live' : ''}">${escapeHtml(state)}</span></div>
    <div class="hero-match-teams">
      <div class="hero-match-team">${teamBadge(match.home, match.homeLogo, 'hero-team-logo')}<strong>${escapeHtml(match.home)}</strong></div>
      <div class="hero-match-score">${escapeHtml(score)}</div>
      <div class="hero-match-team">${teamBadge(match.away, match.awayLogo, 'hero-team-logo')}<strong>${escapeHtml(match.away)}</strong></div>
    </div>
    <div class="hero-match-footer"><span>${escapeHtml(time)}</span><a href="/matches">MATCH CENTRE <span aria-hidden="true">↗</span></a></div>`;
  addLogoFallbacks(card, '.hero-team-logo');
}

function renderFixtures(data, isDemo) {
  fixtures = data;
  renderTopEvent(data[0] || null, isDemo);
  const today = dateKeyInTanzania(new Date());
  const visible = data.map((match, index) => ({ match, index })).filter(({ match }) => {
    const matchDate = dateKeyInTanzania(match.date);
    if (matchFilter === 'today') return matchDate === today;
    if (matchFilter === 'upcoming') return matchDate > today;
    return true;
  });
  if (!visible.length) {
    const emptyMessage = matchFilter === 'today'
      ? 'Hakuna mechi za leo zilizopangwa kwenye ligi hii.'
      : matchFilter === 'upcoming'
        ? 'Hakuna mechi zijazo zilizopangwa kwenye kipindi hiki.'
        : 'Hakuna mechi zilizopangwa kwenye ligi hii kwa sasa. Jaribu ligi nyingine au rudi baadaye.';
    matchList.innerHTML = `<div class="empty-state">${emptyMessage}</div>`;
    $('#match-count').textContent = 'Hakuna mechi katika kichujio hiki';
    return;
  }
  matchList.innerHTML = visible.slice(0, 9).map(({ match, index }) => {
    const home = match.home || 'Timu ya nyumbani';
    const away = match.away || 'Timu ya ugenini';
    const finished = ['FT', 'AET', 'PEN'].includes(match.status);
    const hasScore = match.homeScore !== null && match.homeScore !== undefined;
    const score = hasScore ? `${match.homeScore ?? 0} : ${match.awayScore ?? 0}` : 'VS';
    const stateTag = match.isLive ? '<span class="live-tag"><span></span> LIVE</span>' : finished ? '<span class="fixture-tag">IMEISHA</span>' : isDemo ? '<span class="demo-tag">DEMO</span>' : '<span class="fixture-tag">RATIBA</span>';
    const timeLabel = match.isLive
      ? `${match.elapsed ? `${match.elapsed}′ · ` : ''}LIVE SASA`
      : finished
        ? 'IMEISHA'
        : `${match.time || 'Muda haujathibitishwa'} EAT`;
    return `<article class="match-card" tabindex="0" role="button" data-match-index="${index}" aria-label="Fungua uchambuzi wa ${escapeHtml(home)} dhidi ya ${escapeHtml(away)}">
      <div class="match-top"><span class="match-league">${escapeHtml(match.league || selectedLeague().label)}</span>${stateTag}</div>
      <div class="teams-row">
        <div class="team">${teamBadge(home, match.homeLogo, 'team-logo')}<span class="team-name">${escapeHtml(home)}</span></div>
        <span class="${hasScore ? 'match-score' : 'versus'}">${escapeHtml(score)}</span>
        <div class="team">${teamBadge(away, match.awayLogo, 'team-logo')}<span class="team-name">${escapeHtml(away)}</span></div>
      </div>
      <div class="match-bottom"><span>${escapeHtml(dateLabel(match.date))}</span><span class="match-time${match.isLive ? ' is-live' : ''}">${escapeHtml(timeLabel)}</span></div>
    </article>`;
  }).join('');
  $('#match-count').textContent = `${visible.length} ${visible.length === 1 ? 'mechi imepatikana' : 'mechi zimepatikana'}`;
  matchList.querySelectorAll('.match-card').forEach((card) => {
    const open = () => openAnalysis(Number(card.dataset.matchIndex));
    card.addEventListener('click', open);
    card.addEventListener('keydown', (event) => {
      if (event.key === 'Enter' || event.key === ' ') {
        event.preventDefault();
        open();
      }
    });
  });
  addLogoFallbacks(matchList, '.team-logo');
}

function initials(name) {
  return name.split(/\s+/).slice(0, 2).map((part) => part[0] || '').join('').toUpperCase();
}

function dateKeyInTanzania(date) {
  const parts = new Intl.DateTimeFormat('en', {
    timeZone: 'Africa/Dar_es_Salaam',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit'
  }).formatToParts(new Date(date));
  const values = Object.fromEntries(parts.map(({ type, value }) => [type, value]));
  return `${values.year}-${values.month}-${values.day}`;
}

function addLogoFallbacks(container, selector) {
  container.querySelectorAll(`${selector} img`).forEach((image) => {
    image.addEventListener('error', () => {
      image.parentElement.textContent = initials(image.parentElement.dataset.teamName || '');
    }, { once: true });
  });
}

function renderStandings(rows, league, isDemo) {
  $('#table-league-name').textContent = league.label;
  $('#table-updated').textContent = isDemo ? 'Mfano wa DEMO' : `Imesasishwa ${new Intl.DateTimeFormat('sw-TZ', { hour: '2-digit', minute: '2-digit', timeZone: 'Africa/Dar_es_Salaam' }).format(new Date())}`;
  if (!rows.length) {
    standingsBody.innerHTML = '<tr><td class="table-message" colspan="9">Msimamo haupatikani kwa ligi hii au msimu huu.</td></tr>';
    return;
  }
  standingsBody.innerHTML = rows.slice(0, 20).map((team, index) => `<tr class="${index === 0 ? 'top-team' : ''}">
    <td>${index + 1}</td><td><span class="team-cell">${teamBadge(team.name, team.logo, 'table-crest')}${escapeHtml(team.name)}</span></td>
    <td>${team.played}</td><td>${team.wins}</td><td>${team.draws}</td><td>${team.losses}</td><td>${team.goalDiff > 0 ? '+' : ''}${team.goalDiff}</td><td>${team.points}</td><td>${renderForm(team.form)}</td>
  </tr>`).join('');
  addLogoFallbacks(standingsBody, '.table-crest');
  $('#table-note').textContent = `${isDemo ? 'DEMO — ' : ''}MP: mechi · W: ushindi · D: sare · L: kipigo · GD: tofauti ya mabao · PTS: pointi`;
}

function normalizeStandings(payload) {
  const groups = payload?.response?.[0]?.league?.standings?.[0] || [];
  return groups.map((row) => ({
    name: row.team?.name || 'Timu',
    logo: row.team?.logo,
    form: row.form || '',
    played: row.all?.played ?? 0,
    wins: row.all?.win ?? 0,
    draws: row.all?.draw ?? 0,
    losses: row.all?.lose ?? 0,
    goalDiff: row.goalsDiff ?? 0,
    points: row.points ?? 0
  }));
}

function normalizeFixtures(payload) {
  return (payload?.response || []).map((item) => ({
    home: item.teams?.home?.name || 'Timu ya nyumbani',
    away: item.teams?.away?.name || 'Timu ya ugenini',
    homeLogo: item.teams?.home?.logo,
    awayLogo: item.teams?.away?.logo,
    league: item.league?.name || selectedLeague().label,
    date: item.fixture?.date || new Date().toISOString(),
    time: new Intl.DateTimeFormat('en-GB', { hour: '2-digit', minute: '2-digit', timeZone: 'Africa/Dar_es_Salaam' }).format(new Date(item.fixture?.date)),
    fixture: item.fixture?.id,
    status: item.fixture?.status?.short || 'NS',
    elapsed: item.fixture?.status?.elapsed,
    isLive: ['1H', 'HT', '2H', 'ET', 'P', 'BT', 'LIVE'].includes(item.fixture?.status?.short),
    homeScore: item.goals?.home,
    awayScore: item.goals?.away,
    homeId: item.teams?.home?.id,
    awayId: item.teams?.away?.id
  }));
}


function renderLiveFixtures(items) {
  if (!liveList || !liveStatus) return;
  if (!items.length) {
    liveList.innerHTML = '<div class="empty-state">Hakuna mechi za moja kwa moja zilizoripotiwa kwa sasa.</div>';
    liveStatus.textContent = 'Hakuna mechi LIVE zilizoripotiwa na chanzo.';
    return;
  }
  liveStatus.textContent = `Mechi ${items.length} · imesasishwa ${new Intl.DateTimeFormat('sw-TZ', { hour: '2-digit', minute: '2-digit', timeZone: 'Africa/Dar_es_Salaam' }).format(new Date())} EAT`;
  liveList.innerHTML = items.map((match) => {
    const score = match.homeScore !== null && match.homeScore !== undefined ? `${match.homeScore ?? 0} : ${match.awayScore ?? 0}` : '— : —';
    const minute = match.elapsed ? `${match.elapsed}′` : 'LIVE';
    return `<article class="live-card"><div class="live-card-top"><span>${escapeHtml(match.league)}</span><span class="live-tag"><span></span>${escapeHtml(minute)}</span></div><div class="live-teams"><div class="live-team">${teamBadge(match.home, match.homeLogo, 'team-logo')}<strong>${escapeHtml(match.home)}</strong></div><span class="live-score">${escapeHtml(score)}</span><div class="live-team">${teamBadge(match.away, match.awayLogo, 'team-logo')}<strong>${escapeHtml(match.away)}</strong></div></div><div class="live-card-foot">Chanzo: API-FOOTBALL · EAT</div></article>`;
  }).join('');
  addLogoFallbacks(liveList, '.team-logo');
}
async function loadLiveFixtures() {
  if (!liveList || !liveStatus) return;
  liveStatus.textContent = 'Inatafuta taarifa za moja kwa moja...';
  try {
    const payload = await getApiData('live');
    if (!Array.isArray(payload.response)) throw new Error('Jibu la chanzo halijakamilika.');
    renderLiveFixtures(normalizeFixtures(payload));
  } catch (error) {
    liveList.innerHTML = `<div class="empty-state">${escapeHtml(error.message)} Mechi za LIVE hazitaonyeshwa bila chanzo kuthibitisha taarifa.</div>`;
    liveStatus.textContent = 'Taarifa za LIVE hazipatikani kwa sasa.';
  }
}

async function loadPage() {
  const sequence = ++loadSequence;
  const leagueId = leagueSelect.value;
  const league = selectedLeague();
  $('#table-league-name').textContent = league.label;
  setStatus('Inatafuta mechi na misimamo...', 'live');
  matchList.innerHTML = '<div class="loading-card"><span class="loader"></span> Inapakia mechi...</div>';
  standingsBody.innerHTML = '<tr><td class="table-message" colspan="9"><span class="loader"></span> Inapakia msimamo...</td></tr>';
  try {
    const [fixtureData, standingsData] = await Promise.all([
      getApiData('fixtures', { league: leagueId, season: league.season }),
      getApiData('standings', { league: leagueId, season: league.season })
    ]);
    if (sequence !== loadSequence) return;
    const liveFixtures = normalizeFixtures(fixtureData);
    const liveStandings = normalizeStandings(standingsData);
    const hasData = Array.isArray(fixtureData.response) && Array.isArray(standingsData.response);
    if (!hasData) throw new Error('Chanzo cha data kimerudisha jibu lisilotarajiwa.');
    demoMode = false;
    renderFixtures(liveFixtures, false);
    renderStandings(liveStandings, league, false);
    setStatus(`Data ya ${league.short} · imetoka kwenye chanzo cha soka`, 'live');
    $('#table-updated').textContent = `Imesasishwa ${new Intl.DateTimeFormat('sw-TZ', { hour: '2-digit', minute: '2-digit', timeZone: 'Africa/Dar_es_Salaam' }).format(new Date())}`;
    if (!initialDeepLinkHandled) {
      initialDeepLinkHandled = true;
      const matchIndex = fixtures.findIndex((match) => String(match.fixture) === pageParams.get('match'));
      if (matchIndex >= 0) openAnalysis(matchIndex);
    }
  } catch (error) {
    if (sequence !== loadSequence) return;
    demoMode = true;
    if (leagueId === '567') {
      renderFixtures(DEMO_FIXTURES.slice(0, 2), true);
      renderStandings(DEMO_STANDINGS.map(([name, played, wins, draws, losses, goalDiff, points]) => ({ name, played, wins, draws, losses, goalDiff, points })), league, true);
    } else {
      renderFixtures([], true);
      renderStandings([], league, true);
    }
    setStatus(`${error.message} Unaona mifano ya DEMO, si taarifa za moja kwa moja.`, 'demo');
    initialDeepLinkHandled = true;
  }
}

function demoAnalysis(match) {
  const isTanzania = /Yanga|Young|Simba|Azam|Coastal/i.test(`${match.home} ${match.away}`);
  return {
    percentages: isTanzania ? [42, 30, 28] : [38, 29, 33],
    note: 'Huu ni mfano wa kuonyesha muundo wa uchambuzi. Makadirio halisi yanahitaji API iliyosanidiwa na data ya mechi husika.',
    demo: true
  };
}

function renderAnalysis(match, analysis) {
  const percent = analysis.percentages;
  const labels = [
    { name: `Ushindi wa ${match.home}`, value: percent[0] },
    { name: 'Sare', value: percent[1] },
    { name: `Ushindi wa ${match.away}`, value: percent[2] }
  ];
  const history = analysis.history?.length
    ? ` Mikutano ya karibuni: ${analysis.history.map((item) => `${item.home} ${item.homeScore ?? '–'}-${item.awayScore ?? '–'} ${item.away}`).join('; ')}.`
    : '';
  $('#analysis-content').innerHTML = `<h2 class="analysis-title" id="dialog-title">${escapeHtml(match.home)} <span style="color:#8ba658">vs</span> ${escapeHtml(match.away)}</h2>
    <div class="analysis-subtitle">${escapeHtml(match.league)} · ${escapeHtml(dateLabel(match.date))} · ${escapeHtml(match.time || '')} EAT ${analysis.demo ? '· DEMO' : ''}</div>
    <div class="probability-list">${labels.map((item) => `<div class="probability-row"><div class="probability-label"><span>${escapeHtml(item.name)}</span><span>${Number.isFinite(item.value) ? `${item.value}%` : 'Haipo'}</span></div><div class="probability-track"><div class="probability-fill" style="width:${Number.isFinite(item.value) ? Math.max(0, Math.min(100, item.value)) : 0}%"></div></div></div>`).join('')}</div>
    <div class="analysis-detail">${escapeHtml(analysis.note + history)}</div>
    <p class="analysis-warning">Makadirio ni ya taarifa tu, si uhakikisho wa matokeo wala ushauri wa kifedha. Usitumie kama msingi wa maamuzi ya kubeti.</p>
    ${match.fixture ? `<button class="button button-dark share-analysis" type="button" data-share-analysis="${escapeHtml(match.fixture)}">Shiriki uchambuzi <span aria-hidden="true">↗</span></button>` : ''}`;
}

async function openAnalysis(index) {
  const match = fixtures[index];
  if (!match) return;
  const dialog = $('#analysis-dialog');
  const content = $('#analysis-content');
  content.innerHTML = `<h2 class="analysis-title" id="dialog-title">${escapeHtml(match.home)} vs ${escapeHtml(match.away)}</h2><p class="analysis-subtitle"><span class="loader"></span> Inatafuta uchambuzi...</p>`;
  dialog.showModal();
  if (demoMode || !match.fixture) {
    renderAnalysis(match, demoAnalysis(match));
    return;
  }
  try {
    const data = await getApiData('analysis', { fixture: match.fixture });
    const prediction = data.response?.[0];
    if (!prediction) throw new Error('Uchambuzi wa mechi hii haupatikani kwa sasa.');
    const raw = prediction.predictions?.percent || {};
    const parsePercent = (value) => Number.parseInt(String(value || '').replace('%', ''), 10);
    const parsed = [
      parsePercent(raw.home),
      parsePercent(raw.draw),
      parsePercent(raw.away)
    ];
    const valid = parsed.every((value) => Number.isFinite(value) && value >= 0);
    const percentages = valid ? parsed : [Number.NaN, Number.NaN, Number.NaN];
    const formHome = prediction.teams?.home?.league?.form;
    const formAway = prediction.teams?.away?.league?.form;
    let note = prediction.predictions?.advice || 'Chanzo hakijatoa maelezo ya ziada kuhusu mechi hii.';
    if (formHome || formAway) note += ` Fomu ya hivi karibuni: ${match.home} (${formHome || 'haipo'}), ${match.away} (${formAway || 'haipo'}).`;
    if (!valid) note += ' Asilimia za uwezekano hazikurudishwa na chanzo.';
    const history = (prediction.h2h || []).slice(0, 3).map((item) => ({
      home: item.teams?.home?.name || 'Timu',
      away: item.teams?.away?.name || 'Timu',
      homeScore: item.goals?.home,
      awayScore: item.goals?.away
    }));
    renderAnalysis(match, { percentages, note, history, demo: false });
  } catch (error) {
    renderAnalysis(match, { percentages: [Number.NaN, Number.NaN, Number.NaN], note: error.message, demo: false });
  }
}

function showToast(message) {
  const toast = $('#toast');
  toast.textContent = message;
  toast.classList.add('show');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toast.classList.remove('show'), 2600);
}

function init() {
  if (location.hostname.endsWith('github.io')) {
    const pageTargets = { '/home': 'home', '/live': 'live', '/matches': 'matches', '/leagues': 'standings', '/analysis': 'matches', '/tips': 'matches', '/news': 'news', '/profile': 'profile' };
    document.querySelectorAll('a[href^="/"]').forEach((link) => {
      const target = pageTargets[link.getAttribute('href')];
      if (target) link.setAttribute('href', `#${target}`);
    });
  }
  if (LEAGUES[pageParams.get('league')]) leagueSelect.value = pageParams.get('league');
  syncLeagueChips();
  $('#header-date').textContent = dateLabel(new Date(), { weekday: 'long', day: 'numeric', month: 'long' });
  $('#year').textContent = new Date().getFullYear();
  $('#refresh-button').addEventListener('click', () => { loadPage(); loadLiveFixtures(); });
  $('#live-refresh')?.addEventListener('click', loadLiveFixtures);
  leagueSelect.addEventListener('change', () => {
    syncLeagueChips();
    loadPage();
  });
  document.querySelectorAll('.league-chip').forEach((button) => {
    button.addEventListener('click', () => {
      leagueSelect.value = button.dataset.league;
      syncLeagueChips();
      loadPage();
    });
  });
  document.querySelectorAll('.filter-tab').forEach((button) => {
    button.addEventListener('click', () => {
      matchFilter = button.dataset.filter;
      document.querySelectorAll('.filter-tab').forEach((tab) => {
        const active = tab === button;
        tab.classList.toggle('active', active);
        tab.setAttribute('aria-pressed', String(active));
      });
      renderFixtures(fixtures, demoMode);
    });
  });
  $('#dialog-close').addEventListener('click', () => $('#analysis-dialog').close());
  $('#analysis-dialog').addEventListener('click', async (event) => {
    if (event.target === event.currentTarget) event.currentTarget.close();
    const shareButton = event.target.closest('[data-share-analysis]');
    if (shareButton) {
      const url = new URL(location.origin);
      url.searchParams.set('league', leagueSelect.value);
      url.searchParams.set('match', shareButton.dataset.shareAnalysis);
      try {
        await navigator.clipboard.writeText(url.toString());
        showToast('Kiungo cha uchambuzi kimenakiliwa.');
      } catch {
        showToast('Nakili kiungo cha ukurasa kutoka kwenye anwani ya kivinjari.');
      }
    }
  });
  const menuToggle = $('#menu-toggle');
  const nav = $('#main-nav');
  menuToggle.addEventListener('click', () => {
    const open = menuToggle.getAttribute('aria-expanded') === 'true';
    menuToggle.setAttribute('aria-expanded', String(!open));
    nav.classList.toggle('open', !open);
  });
  nav.querySelectorAll('a').forEach((link) => link.addEventListener('click', () => {
    nav.classList.remove('open');
    menuToggle.setAttribute('aria-expanded', 'false');
  }));
  document.querySelectorAll('.bottom-item').forEach((link) => {
    link.addEventListener('click', () => {
      document.querySelectorAll('.bottom-item').forEach((item) => {
        const active = item === link;
        item.classList.toggle('active', active);
        if (active) item.setAttribute('aria-current', 'page');
        else item.removeAttribute('aria-current');
      });
    });
  });
  $('#matches').addEventListener('click', async (event) => {
    const link = event.target.closest('[data-share-match]');
    if (link) {
      try {
        await navigator.clipboard.writeText(location.href.split('#')[0] + '#matches');
        showToast('Kiungo kimenakiliwa.');
      } catch {
        showToast('Nakili kiungo cha ukurasa kutoka kwenye anwani ya kivinjari.');
      }
    }
  });
  loadPage();
  loadLiveFixtures();
  const directRoutes = { '/': 'home', '/home': 'home', '/live': 'live', '/matches': 'matches', '/leagues': 'standings', '/analysis': 'matches', '/tips': 'matches', '/news': 'news', '/profile': 'profile' };
  const routePath = location.pathname.endsWith('/') ? location.pathname.slice(0, -1) : location.pathname;
  const routeTarget = directRoutes[routePath || '/'];
  if (routeTarget) window.setTimeout(() => document.getElementById(routeTarget)?.scrollIntoView({ behavior: 'smooth', block: 'start' }), 80);
  window.setInterval(() => { if (!document.hidden) loadLiveFixtures(); }, 60 * 1000);
  window.setInterval(() => {
    if (!document.hidden) loadPage();
  }, 15 * 60 * 1000);
}

function syncLeagueChips() {
  document.querySelectorAll('.league-chip').forEach((button) => {
    const active = button.dataset.league === leagueSelect.value;
    button.classList.toggle('active', active);
    button.setAttribute('aria-pressed', String(active));
  });
}

init();
