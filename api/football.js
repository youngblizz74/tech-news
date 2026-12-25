const API_BASE = 'https://v3.football.api-sports.io';
const CACHE = new Map();
const CACHE_TTL_MS = 60_000;

const LEAGUE_IDS = new Set(['567', '39', '140', '135', '78', '61']);

function send(res, status, body) {
  res.setHeader('Content-Type', 'application/json; charset=utf-8');
  res.setHeader('Cache-Control', status === 200 ? 'public, s-maxage=60, stale-while-revalidate=300' : 'no-store');
  res.status(status).json(body);
}

function cacheGet(key) {
  const entry = CACHE.get(key);
  if (!entry || entry.expiresAt < Date.now()) {
    CACHE.delete(key);
    return null;
  }
  return entry.data;
}

function cacheSet(key, data) {
  CACHE.set(key, { data, expiresAt: Date.now() + CACHE_TTL_MS });
}

async function apiRequest(params) {
  const url = new URL(`${API_BASE}/${params.path}`);
  for (const [key, value] of Object.entries(params.query)) url.searchParams.set(key, value);
  const response = await fetch(url, {
    headers: { 'x-apisports-key': process.env.API_FOOTBALL_KEY },
    signal: AbortSignal.timeout(10_000)
  });
  if (!response.ok) {
    throw new Error(response.status === 403
      ? 'API imekataa ombi. Hakiki mpango na ruhusa za API key.'
      : `Chanzo cha soka kimerudisha hitilafu (${response.status}).`);
  }
  const data = await response.json();
  if (data.errors && Object.keys(data.errors).length) {
    throw new Error('Chanzo cha soka kimeripoti hitilafu kwenye ombi.');
  }
  return data;
}

export default async function handler(req, res) {
  if (req.method !== 'GET') {
    res.setHeader('Allow', 'GET');
    return send(res, 405, { error: 'Njia hii inaruhusu ombi la GET pekee.' });
  }

  const { type, league, season, fixture } = req.query || {};
  if (!['fixtures', 'standings', 'analysis', 'live'].includes(type)) {
    return send(res, 400, { error: 'Aina ya taarifa haijulikani.' });
  }
  if (['fixtures', 'standings'].includes(type) && (!LEAGUE_IDS.has(String(league)) || !/^\d{4}$/.test(String(season)))) {
    return send(res, 400, { error: 'Ligi au msimu haukubaliki.' });
  }
  if (type === 'analysis' && !/^\d+$/.test(String(fixture))) {
    return send(res, 400, { error: 'Namba ya mechi haikubaliki.' });
  }
  if (!process.env.API_FOOTBALL_KEY) {
    return send(res, 503, { error: 'API ya soka haijaunganishwa bado. Taarifa za DEMO zimeonyeshwa.' });
  }

  const key = `${type}:${league || fixture || 'all'}:${season || ''}`;
  const cached = cacheGet(key);
  if (cached) return send(res, 200, cached);

  try {
    let data;
    if (type === 'live') {
      data = await apiRequest({ path: 'fixtures', query: { live: 'all', timezone: 'Africa/Dar_es_Salaam' } });
    } else if (type === 'analysis') {
      data = await apiRequest({ path: 'predictions', query: { fixture: String(fixture) } });
    } else if (type === 'standings') {
      data = await apiRequest({ path: 'standings', query: { league: String(league), season: String(season) } });
    } else {
      const start = new Date();
      const end = new Date(start);
      end.setDate(start.getDate() + 6);
      const day = (date) => new Intl.DateTimeFormat('en-CA', { timeZone: 'Africa/Dar_es_Salaam', year: 'numeric', month: '2-digit', day: '2-digit' }).format(date);
      data = await apiRequest({
        path: 'fixtures',
        query: {
          league: String(league),
          season: String(season),
          from: day(start),
          to: day(end),
          timezone: 'Africa/Dar_es_Salaam'
        }
      });
    }
    cacheSet(key, data);
    return send(res, 200, data);
  } catch (error) {
    const message = error.name === 'TimeoutError'
      ? 'Chanzo cha soka kimechelewa kujibu. Jaribu tena baada ya muda.'
      : error.message || 'Imeshindikana kupata taarifa za soka.';
    return send(res, 502, { error: message });
  }
}
