const $ = s => document.querySelector(s);
const school = '武蔵高等学校中学校 東京都練馬区豊玉上1-26-1';
const hotel = 'ホテルメトロポリタンエドモント 東京都千代田区飯田橋1-10-8';
const maps = q => 'https://www.google.com/maps/search/?api=1&query=' + encodeURIComponent(q);
const AREA_ORDER = ['hotel', 'musashi', 'creators', 'shinjuku', 'tokyo'];

const AREAS = {
  creators: { label: '학교 출발 · 크리에이터 추천', intro: '도쿄 네모와 토요일의 도쿄가 소개한 세 곳이에요. 학교에서 전철이나 버스로 이동하며, 예상 시간에는 식사 대기를 포함하지 않았어요.' },
  hotel: {
    label: '호텔 근처',
    intro: '호텔 메트로폴리탄 에드몬트 도쿄 주변 — 이이다바시·카구라자카·스이도바시·진보초·도쿄돔을 호텔 도보권으로 돌아요. 구글 평점·영업시간은 2026-12-21 Google Maps 확인 기준이에요.'
  },
  musashi: {
    label: '무사시 고등학교 근처',
    intro: '무사시 고등학교(에코다·신에고타) 주변 — 기존 9곳에 일본 감성 신규 5곳과 네리마구청 20층 전망 로비를 더했어요. 자유시간에 맞춰 골라보세요.'
  },
  shinjuku: {
    label: '신주쿠 근처',
    intro: '호텔에서 JR 주오·소부선 직행 12분(환승 0회·IC 199엔) — 신주쿠역 주변 음식·쇼핑·놀거리 9곳이에요. 신주쿠역 출구 기준 도보 시간을 함께 표시했어요.'
  },
  tokyo: {
    label: '도쿄 원정 추천',
    intro: '호텔에서 한 번 더 나가보는 도쿄 원정 33곳 — 구라마에·야나카·나카노·기치조지·시모키타자와, 아키하바라·긴자·도쿄역·시부야·하라주쿠·산겐자야·에비스·이케지리오하시·우에노·아사쿠사까지. 전철·도보 시간은 2026-12-21·24 확인 기준이에요.'
  }
};

let state = { area: 'hotel', minutes: '' };
let favorites = [];
try {
  favorites = JSON.parse(localStorage.getItem('musashi-nearby-saved') || '[]');
  if (!Array.isArray(favorites)) favorites = [];
} catch {}

const courses = {
  10: ['10분 · 패밀리마트에서 과자나 음료 하나', '에코다 센카와도리점이 첫 후보예요. 교문에서 편도 3분 이내일 때 왕복 6분 + 구매 2분 + 여유 2분으로 계획하세요. 10분은 줄 없이 바로 결제할 때의 조건부 코스예요.'],
  20: ['20분 · 편의점 3곳 또는 플라네츠 중 한 곳', '빠르게 사려면 패밀리마트, 편의점 간식 비교는 로손·세븐일레븐, 동네 디저트는 플라네츠를 추천해요. 화과자 사사야도 20분 코스로 다녀올 수 있어요. 한 번에 한 곳만 방문하세요.'],
  30: ['30분 · 플라네츠에서 여유롭게 간식 고르기', '20분 후보를 조금 더 여유롭게 즐기거나, 기타아라이 공원·킷사 타임머신·가라쿠타야 네버랜드를 골라보세요.'],
  45: ['45분 · 유유로드 또는 센겐 신사·센겐유', '한 곳을 짧게 둘러보는 일정이에요. 전통 센토 센겐유(15:00 오픈)도 45분 코스에 들어요.'],
  60: ['60분 · 파를러 에코다에서 포장 또는 멘야 킨토키 라멘', '파를러 에코다는 타베로그 빵 TOKYO 백명점 2026 선정점이에요. 60분은 대기 없는 포장 기준이고, 멘야 킨토키는 현금만 쓰는 라멘 백명점이에요.'],
  90: ['90분 · 숲 공원 산책, 카페 또는 네리마구청 전망 로비', '에고타노모리 공원 한 구간을 산책하거나, 학교에서 도보 약 24분인 네리마구청 20층 전망 로비에서 후지산을 보거나 가까운 카페에서 쉬어 보세요.']
};

$('#school').href = maps(school);
$('#hotel').href = maps(hotel);
$('#return').href = 'https://www.google.com/maps/dir/?api=1&destination=' + encodeURIComponent(school) + '&travelmode=walking';

function areaPlaces(area) {
  return PLACES.filter(p => p.area === area);
}

function areaLabel(area) {
  return AREAS[area] ? AREAS[area].label : area;
}

function updateTabs() {
  document.querySelectorAll('[data-area]').forEach(btn => {
    const on = btn.dataset.area === state.area;
    btn.setAttribute('aria-selected', String(on));
    btn.tabIndex = on ? 0 : -1;
    if (on) $('#area-panel').setAttribute('aria-labelledby', btn.id);
  });
  document.querySelectorAll('[data-tab-count]').forEach(el => {
    el.textContent = String(areaPlaces(el.dataset.tabCount).length);
  });
  $('#musashi-plans').hidden = false;
}

function updateCourse() {
  const v = state.minutes;
  document.querySelectorAll('[data-plan]').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.plan === v)));
  $('#course').hidden = !v;
  $('#course').innerHTML = v
    ? '<b>' + courses[v][0] + '</b><p>' + courses[v][1] + '</p>'
    : '<b>시간 버튼을 누르면 가능한 장소만 추려드려요.</b><p>각 장소는 한 곳만 다녀오는 코스예요. 총시간은 학교 출입문 출발·복귀 기준이고, 교실 이동과 출입 절차는 별도예요.</p>';
}

function escapeText(value) {
  return String(value).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
}

function scopePool() {
  const savedOnly = $('#saved').checked;
  const allAreas = $('#all-areas').checked;
  if (savedOnly) return PLACES.filter(p => favorites.includes(p.id));
  if (allAreas) return PLACES;
  return areaPlaces(state.area);
}

function fillFilterOptions(pool) {
  const cross = $('#saved').checked || $('#all-areas').checked;

  const catSel = $('#category');
  const prevCat = catSel.value;
  const cats = [];
  pool.forEach(p => { if (!cats.includes(p.category)) cats.push(p.category); });
  catSel.innerHTML = '<option value="">모든 취향</option>' + cats.map(c => `<option value="${escapeText(c)}">${escapeText(c)}</option>`).join('');
  catSel.value = cats.includes(prevCat) ? prevCat : '';

  const zoneSel = $('#zone');
  const prevZone = zoneSel.value;
  if (cross) {
    let html = '<option value="">모든 동네</option>';
    AREA_ORDER.forEach(a => {
      const zones = [];
      pool.forEach(p => { if (p.area === a && !zones.includes(p.zone)) zones.push(p.zone); });
      if (zones.length) html += `<optgroup label="${escapeText(areaLabel(a))}">` + zones.map(z => `<option value="${escapeText(z)}">${escapeText(z)}</option>`).join('') + '</optgroup>';
    });
    zoneSel.innerHTML = html;
  } else {
    const zones = [];
    pool.forEach(p => { if (!zones.includes(p.zone)) zones.push(p.zone); });
    zoneSel.innerHTML = '<option value="">모든 동네</option>' + zones.map(z => `<option value="${escapeText(z)}">${escapeText(z)}</option>`).join('');
  }
  const zoneValues = Array.from(zoneSel.options).map(o => o.value);
  zoneSel.value = zoneValues.includes(prevZone) ? prevZone : '';
}

function travelMinutes(p) {
  const text = p.travel || '';
  const matches = [...text.matchAll(/(\d+(?:\.\d+)?)\s*(?:[–\-~〜]\s*\d+(?:\.\d+)?)?\s*분/g)];
  if (matches.length) return matches.reduce((sum, m) => sum + Number(m[1]), 0);
  if (typeof p.walkMax === 'number') return p.walkMax;
  if (typeof p.total === 'number') return p.total;
  return Infinity;
}

function sortPlaces(list, mode) {
  const indexed = list.map((p, i) => ({ p, i }));
  if (mode === 'rating') {
    indexed.sort((a, b) => {
      const ar = typeof a.p.rating === 'number' ? a.p.rating : null;
      const br = typeof b.p.rating === 'number' ? b.p.rating : null;
      if (ar !== br) {
        if (ar === null) return 1;
        if (br === null) return -1;
        return br - ar;
      }
      const av = typeof a.p.reviews === 'number' ? a.p.reviews : -1;
      const bv = typeof b.p.reviews === 'number' ? b.p.reviews : -1;
      if (av !== bv) return bv - av;
      return a.i - b.i;
    });
  } else if (mode === 'reviews') {
    indexed.sort((a, b) => {
      const av = typeof a.p.reviews === 'number' ? a.p.reviews : null;
      const bv = typeof b.p.reviews === 'number' ? b.p.reviews : null;
      if (av !== bv) {
        if (av === null) return 1;
        if (bv === null) return -1;
        return bv - av;
      }
      return a.i - b.i;
    });
  } else if (mode === 'time') {
    indexed.sort((a, b) => {
      const at = travelMinutes(a.p);
      const bt = travelMinutes(b.p);
      if (at !== bt) {
        if (at === Infinity) return 1;
        if (bt === Infinity) return -1;
        return at - bt;
      }
      return a.i - b.i;
    });
  } else {
    indexed.sort((a, b) => (Number(!!b.p.featured) - Number(!!a.p.featured)) || a.i - b.i);
  }
  return indexed.map(x => x.p);
}

function metaLine(p, withAccess) {
  const bits = [];
  if (p.rating) bits.push('Google ★' + p.rating + ' (' + p.reviews.toLocaleString('ko-KR') + '개)');
  if (p.tabelog) bits.push('Tabelog ' + p.tabelog);
  if (withAccess && p.access) bits.push(p.access);
  return bits.map(escapeText).join(' · ');
}

function updateSavedUi() {
  const n = favorites.length;
  const savedOnly = $('#saved').checked;
  $('#saved-label').textContent = `전체 저장 (${n})`;
  const tools = $('#saved-tools');
  const copyBtn = $('#copy-saved');
  if (n > 0) {
    tools.hidden = false;
    $('#saved-summary').textContent = `저장한 곳 ${n}곳 — 어느 구역에 있든 여기서 모아볼 수 있어요.`;
    copyBtn.hidden = false;
  } else if (savedOnly) {
    tools.hidden = false;
    $('#saved-summary').textContent = '아직 저장한 곳이 없어요. 카드의 ‘저장’을 눌러 모아보세요.';
    copyBtn.hidden = true;
  } else {
    tools.hidden = true;
    copyBtn.hidden = false;
  }
}

function render() {
  updateTabs();
  const area = state.area;
  const info = AREAS[area];
  const all = areaPlaces(area);
  const savedOnly = $('#saved').checked;
  const allAreas = $('#all-areas').checked;
  const crossArea = savedOnly || allAreas;
  const pool = scopePool();

  fillFilterOptions(pool);
  updateSavedUi();
  $('#area-intro').textContent = crossArea
    ? (savedOnly
      ? `전체 저장한 곳 ${favorites.length}곳을 모든 구역에서 한 번에 모아봅니다.`
      : `전체 구역 검색 — 5개 구역 ${PLACES.length}곳에서 한 번에 찾습니다.`)
    : info.intro;
  updateCourse();

  const query = $('#search').value.trim().toLowerCase();
  const minutes = (!crossArea && area === 'musashi') ? (Number(state.minutes) || Infinity) : Infinity;
  const category = $('#category').value;
  const zone = $('#zone').value;
  const cashOnly = $('#cash').checked;
  const sortMode = $('#sort').value;

  const filtered = pool.filter(p => {
    const hay = [p.creator, p.name, p.jp, p.category, p.sub, p.zone, p.point, p.address, (p.menu || []).join(' '), (p.tips || []).join(' '), p.payment, p.hours].join(' ').toLowerCase();
    return (!query || query.split(/\s+/).every(q => hay.includes(q)))
      && (crossArea || area !== 'musashi' || p.total <= minutes)
      && (!category || p.category === category)
      && (!zone || p.zone === zone)
      && (!cashOnly || p.payment === '현금만')
      && (!savedOnly || favorites.includes(p.id));
  });
  const found = sortPlaces(filtered, sortMode);

  const best = found.find(p => p.featured) || found[0];
  const pickArea = best ? (crossArea ? areaLabel(best.area) : info.label) : '';
  const pickMeta = best
    ? (crossArea ? escapeText(best.zone) + ' · ' : '') + escapeText(best.category + ' · ' + best.sub) + (best.rating ? ' · Google ★' + best.rating + ' (' + best.reviews.toLocaleString('ko-KR') + '개)' : '') + ' · ' + escapeText(best.access)
    : '';
  $('#pick').innerHTML = best
    ? `<div><small>${escapeText(pickArea)} · 대표 장소</small><h3>${escapeText(best.name)}</h3><b>${pickMeta}</b><p>${escapeText(best.point)}</p></div><button id="read-pick" type="button">추천 장소 자세히 보기</button>`
    : '';
  if (best) $('#read-pick').onclick = e => openDetail(best.id, e.currentTarget);

  if (savedOnly) $('#count').textContent = `${found.length}곳 표시 · 전체 저장 ${favorites.length}곳`;
  else if (allAreas) $('#count').textContent = `${found.length}곳 표시 · 전체 5개 구역 ${PLACES.length}곳`;
  else $('#count').textContent = `${found.length}곳 표시 · ${info.label} 전체 ${all.length}곳`;

  const countsText = AREA_ORDER.map(a => `${areaLabel(a)} ${areaPlaces(a).length}`).join(' · ');
  $('#research-note').textContent = `${PLACES.length}곳(${countsText})에서 검색합니다. 카드에는 동네명·카테고리·소요 시간(편도)·가격대·영업시간·휴무일·결제·Google 평점(확인된 곳)을 표시했어요. 장소를 고르면 상세 설명과 이용 팁을 먼저 보여드리고, 지도는 상세 화면의 ‘구글 지도 열기’로 열 수 있습니다.`;

  let emptyHtml;
  if (savedOnly && favorites.length === 0) {
    emptyHtml = '<div class="empty"><h3>아직 저장한 곳이 없어요.</h3><p>마음에 드는 장소의 ‘저장’ 버튼을 누르면 어느 구역에 있든 여기에 모여요.</p></div>';
  } else {
    const scopeText = savedOnly ? '전체 저장' : allAreas ? '전체 5개 구역' : info.label;
    emptyHtml = `<div class="empty"><h3>조건에 맞는 장소가 없어요.</h3><p>다른 검색어나 필터를 선택해 보세요. 현재 ${escapeText(scopeText)} 기준 ${pool.length}곳이 있어요.</p></div>`;
  }

  $('#cards').innerHTML = found.length
    ? found.map(p => `<article class="card" id="card-${p.id}"><div class="card-top"><span class="badge">${crossArea ? `<b class="area-badge">${escapeText(areaLabel(p.area))}</b> ` : ''}<b class="zone-tag">${escapeText(p.zone)}</b> · ${escapeText(p.category)} · ${escapeText(p.sub)}</span><button class="save" type="button" data-save="${p.id}" aria-label="${escapeText(p.name)} 저장" aria-pressed="${favorites.includes(p.id)}">${favorites.includes(p.id) ? '저장됨' : '저장'}</button></div><h3>${escapeText(p.name)}</h3><p class="jp" lang="ja">${escapeText(p.jp)}</p><p class="card-time"><span class="time-label">⏱ 소요 시간</span><span class="time-value">${escapeText(p.travel)}</span><small class="time-note">편도</small></p><p class="card-meta">${escapeText(metaLine(p, true))}</p><p class="card-point">${escapeText(p.point)}</p>${p.creator ? `<p class="badge">${escapeText(p.creator)} 추천</p>` : ''}<dl class="card-facts"><div class="wide price-fact"><dt>가격대</dt><dd>${escapeText(p.price_range)}</dd></div><div class="wide"><dt>영업시간</dt><dd>${escapeText(p.hours)}</dd></div><div><dt>휴무일</dt><dd>${escapeText(p.closed)}</dd></div><div><dt>결제</dt><dd>${escapeText(p.payment)}</dd></div></dl><div class="actions"><button type="button" data-detail="${p.id}">상세 보기</button></div></article>`).join('')
    : emptyHtml;
}

/* ---------- Detail modal ---------- */
let lastDetailTrigger = null;
let savedScrollY = 0;
let scrollLocked = false;

function lockBodyScroll() {
  if (scrollLocked) return;
  savedScrollY = window.scrollY || window.pageYOffset || 0;
  document.body.style.position = 'fixed';
  document.body.style.top = `-${savedScrollY}px`;
  document.body.style.left = '0';
  document.body.style.right = '0';
  document.body.style.width = '100%';
  document.documentElement.classList.add('modal-open');
  scrollLocked = true;
}

function unlockBodyScroll() {
  if (!scrollLocked) return;
  document.body.style.position = '';
  document.body.style.top = '';
  document.body.style.left = '';
  document.body.style.right = '';
  document.body.style.width = '';
  document.documentElement.classList.remove('modal-open');
  const prevBehavior = document.documentElement.style.scrollBehavior;
  document.documentElement.style.scrollBehavior = 'auto';
  window.scrollTo(0, savedScrollY);
  document.documentElement.style.scrollBehavior = prevBehavior;
  scrollLocked = false;
}

function closeDetail() {
  const modal = $('#place-detail');
  if (modal.hidden) return;
  modal.hidden = true;
  $('#detail-scroll').innerHTML = '';
  document.querySelectorAll('body > header, body > main, body > footer').forEach(el => { el.inert = false; });
  unlockBodyScroll();
  const trigger = lastDetailTrigger;
  lastDetailTrigger = null;
  if (trigger && document.contains(trigger)) trigger.focus({ preventScroll: true });
}

function legacyHtml(p) {
  const l = p.legacy;
  const r = l.review || {};
  const evidence = (r.evidence || []).length
    ? r.evidence.map(e => `<article class="review-item"><p>${escapeText(e[1])}</p><a href="${escapeText(e[2])}" target="_blank" rel="noopener">${escapeText(e[0])} · 원문 보기</a></article>`).join('')
    : '<p>최근 직접 방문 리뷰를 충분히 확보하지 못해 서비스·맛의 우수성은 평가하지 않았어요.</p>';
  return `<details class="legacy"><summary>2026-12-11 이전 조사 메모 보기 — 리뷰 근거·코스 계산</summary><div class="legacy-body"><p>${escapeText(l.desc)}</p><p><b>가이드 판단</b> ${escapeText((r.verdict || '') + ' — ' + (r.judgment || ''))}</p><p><b>근거의 범위</b> ${escapeText(r.limit || '')}</p><h4>당시 확인한 리뷰 요약</h4>${evidence}<p><b>이동·코스 계산</b> ${escapeText(l.route)} 왕복 최대 ${p.walkMax * 2}분 + 체류 ${parseInt(p.stay, 10)}분 + 여유 ${p.buffer}분 = 총 ${p.total}분 코스</p><p><b>당시 메모</b> ${escapeText(l.tip)} ${escapeText(l.fallback)}</p><p><b>공식 안내</b> <a href="${escapeText(l.url)}" target="_blank" rel="noopener">${escapeText(l.url)}</a></p></div></details>`;
}

function detailHtml(p) {
  const info = AREAS[p.area];
  const chips = [
    `<span class="chip chip-zone">${escapeText(p.zone)}</span>`,
    `<span class="chip chip-time">⏱ 소요 시간 ${escapeText(p.travel)} · 편도</span>`,
    `<span class="chip">${escapeText(p.category)} · ${escapeText(p.sub)}</span>`,
    `<span class="chip chip-price">가격대 ${escapeText(p.price_range)}</span>`,
    p.rating ? `<span class="chip chip-rating">Google ★${p.rating} (${p.reviews.toLocaleString('ko-KR')}개)</span>` : '',
    p.tabelog ? `<span class="chip">Tabelog ${p.tabelog}</span>` : '',
    `<span class="chip">${escapeText(p.access)}</span>`
  ].join('');

  return `<div class="detail-heading"><div><p class="eyebrow">PLACE GUIDE · ${escapeText(info.label)}</p><h2 id="detail-title">${escapeText(p.name)}</h2><p class="jp" lang="ja">${escapeText(p.jp)}</p><div class="detail-chips">${chips}</div></div></div>
<div class="detail-columns"><div><h3>한 줄 포인트</h3><p class="detail-point">${escapeText(p.point)}</p><h3>${escapeText(p.menuTitle || '추천 메뉴·볼거리')}</h3><ul class="detail-list">${(p.menu || []).map(t => `<li>${escapeText(t)}</li>`).join('')}</ul></div>
<div class="visit-facts"><h3>가격대 · 영업시간 · 휴무일 · 결제</h3><dl class="detail-facts"><div><dt>가격대</dt><dd>${escapeText(p.price_range)}</dd></div><div><dt>영업시간</dt><dd>${escapeText(p.hours)}</dd></div><div><dt>휴무일</dt><dd>${escapeText(p.closed)}</dd></div><div><dt>결제</dt><dd>${escapeText(p.payment)}</dd></div></dl></div></div>
<div class="detail-columns"><div><h3>이용 팁</h3><ul class="detail-list tips-list">${(p.tips || []).map(t => `<li>${escapeText(t)}</li>`).join('')}</ul></div>
<div>${p.sources ? `<h3>${escapeText(p.creator)} 추천 근거</h3>${p.sources.map(([label, url]) => `<p><a href="${escapeText(url)}" target="_blank" rel="noopener">${escapeText(label)}</a></p>`).join('')}` : ''}<h3>접근 · 위치</h3><p>${escapeText(p.access)}</p><p lang="ja">${escapeText(p.address)}</p><p class="verified">${escapeText(p.verified)}</p><div class="actions detail-actions"><a class="map-open" href="${escapeText(p.mapsUrl)}" target="_blank" rel="noopener">구글 지도 열기</a><button id="show-map" type="button" aria-expanded="false" aria-controls="detail-map">지도 미리보기</button></div></div></div>
<div id="detail-map" hidden></div>
${p.legacy ? legacyHtml(p) : ''}`;
}

function openDetail(id, trigger) {
  const p = PLACES.find(x => x.id === id);
  if (!p) return;
  const modal = $('#place-detail');
  $('#detail-scroll').innerHTML = detailHtml(p);
  lastDetailTrigger = trigger || (document.activeElement instanceof HTMLElement ? document.activeElement : null);
  modal.hidden = false;
  lockBodyScroll();
  document.querySelectorAll('body > header, body > main, body > footer').forEach(el => { el.inert = true; });
  $('#detail-scroll').scrollTop = 0;
  $('#detail-dialog').focus({ preventScroll: true });

  $('#show-map').onclick = () => {
    const box = $('#detail-map');
    const show = box.hidden;
    box.hidden = !show;
    $('#show-map').textContent = show ? '지도 접기' : '지도 미리보기';
    $('#show-map').setAttribute('aria-expanded', String(show));
    if (show && !box.innerHTML) {
      box.innerHTML = `<iframe title="${escapeText(p.name)} 지도" src="https://www.google.com/maps?q=${encodeURIComponent(p.query)}&output=embed&hl=ko" referrerpolicy="no-referrer-when-downgrade" allowfullscreen></iframe><a target="_blank" rel="noopener" href="${escapeText(p.mapsUrl)}">Google 지도에서 크게 보기</a>`;
    }
  };
}

$('#detail-close').onclick = () => closeDetail();
document.querySelector('[data-detail-close]').onclick = () => closeDetail();
$('#place-detail').addEventListener('click', e => { if (e.target === $('#place-detail')) closeDetail(); });

document.addEventListener('keydown', e => {
  const modal = $('#place-detail');
  if (modal.hidden) return;
  if (e.key === 'Escape') {
    e.preventDefault();
    closeDetail();
    return;
  }
  if (e.key !== 'Tab') return;
  const dialog = $('#detail-dialog');
  const focusables = Array.from(dialog.querySelectorAll('a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), summary, [tabindex]:not([tabindex="-1"])'))
    .filter(el => !el.closest('[hidden]') && el.getClientRects().length > 0);
  if (!focusables.length) {
    e.preventDefault();
    dialog.focus();
    return;
  }
  const first = focusables[0];
  const last = focusables[focusables.length - 1];
  const active = document.activeElement;
  if (e.shiftKey) {
    if (active === first || active === dialog || !dialog.contains(active)) {
      e.preventDefault();
      last.focus();
    }
  } else if (active === last || active === dialog || !dialog.contains(active)) {
    e.preventDefault();
    first.focus();
  }
});

/* ---------- Controls ---------- */
let copyTimer = null;

$('#search').addEventListener('input', () => render());
$('#search').addEventListener('keydown', e => {
  if (e.key === 'Enter' && !e.isComposing) {
    e.preventDefault();
    scrollToResults();
  }
});
['category', 'zone', 'sort', 'cash', 'saved', 'all-areas'].forEach(id => {
  $('#' + id).addEventListener('change', () => render());
});

function reset() {
  $('#search').value = '';
  $('#category').value = '';
  $('#zone').value = '';
  $('#sort').value = 'default';
  state.minutes = '';
  $('#cash').checked = false;
  $('#saved').checked = false;
  $('#all-areas').checked = false;
  $('#copy-status').textContent = '';
  const fallback = $('#copy-fallback');
  fallback.hidden = true;
  fallback.value = '';
  clearTimeout(copyTimer);
  closeDetail();
}

$('#reset').onclick = () => { reset(); render(); };

function buildSavedText() {
  const items = PLACES.filter(p => favorites.includes(p.id));
  const lines = [`무사시 포켓 여행 · 저장 목록 (${items.length}곳)`, ''];
  items.forEach((p, i) => {
    lines.push(`${i + 1}. ${p.name} (${areaLabel(p.area)} · ${p.zone})`);
    lines.push(`   ${p.mapsUrl}`);
  });
  return lines.join('\n');
}

async function copySavedList() {
  if (!favorites.length) return;
  const text = buildSavedText();
  const status = $('#copy-status');
  const fallback = $('#copy-fallback');
  let ok = false;
  if (navigator.clipboard && window.isSecureContext) {
    try {
      await navigator.clipboard.writeText(text);
      ok = true;
    } catch {}
  }
  if (!ok) {
    try {
      fallback.hidden = false;
      fallback.value = text;
      fallback.focus();
      fallback.select();
      ok = document.execCommand('copy');
    } catch {}
  }
  if (ok) {
    fallback.hidden = true;
    fallback.value = '';
    status.textContent = '복사됨!';
  } else {
    fallback.hidden = false;
    fallback.value = text;
    fallback.focus();
    fallback.select();
    status.textContent = '자동 복사가 안 돼요. 아래 목록을 직접 복사해 주세요.';
  }
  clearTimeout(copyTimer);
  copyTimer = setTimeout(() => { status.textContent = ''; }, 2000);
}

$('#copy-saved').onclick = copySavedList;

$('#cards').onclick = e => {
  const save = e.target.closest('[data-save]');
  const detail = e.target.closest('[data-detail]');
  if (save) {
    const id = save.dataset.save;
    favorites = favorites.includes(id) ? favorites.filter(x => x !== id) : [...favorites, id];
    try { localStorage.setItem('musashi-nearby-saved', JSON.stringify(favorites)); } catch {}
    render();
    const fresh = document.querySelector(`[data-save="${id}"]`);
    if (fresh) fresh.focus({ preventScroll: true });
  }
  if (detail) openDetail(detail.dataset.detail, detail);
};

document.querySelectorAll('[data-area]').forEach(btn => btn.addEventListener('click', () => {
  if (state.area === btn.dataset.area) return;
  state.area = btn.dataset.area;
  reset();
  render();
}));

document.querySelectorAll('[role=tab]').forEach((tab, i, tabs) => {
  tab.addEventListener('keydown', e => {
    if (!['ArrowLeft', 'ArrowRight', 'Home', 'End'].includes(e.key)) return;
    e.preventDefault();
    let next = i;
    if (e.key === 'ArrowLeft') next = (i - 1 + tabs.length) % tabs.length;
    if (e.key === 'ArrowRight') next = (i + 1) % tabs.length;
    if (e.key === 'Home') next = 0;
    if (e.key === 'End') next = tabs.length - 1;
    tabs[next].focus();
    tabs[next].click();
  });
});

document.querySelectorAll('[data-plan]').forEach(b => b.addEventListener('click', () => {
  const plan = b.dataset.plan;
  const same = state.area === 'musashi' && state.minutes === plan;
  reset();
  state.area = 'musashi';
  state.minutes = same ? '' : plan;
  scrollToResults();
}));

function scrollToResults() {
  render();
  const target = $('#pick').firstElementChild ? $('#pick') : $('#cards');
  target.tabIndex = -1;
  target.focus({ preventScroll: true });
  target.scrollIntoView({ behavior: 'smooth', block: 'start' });
}

render();
