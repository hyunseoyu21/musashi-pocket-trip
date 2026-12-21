const $=s=>document.querySelector(s), school='武蔵高等学校中学校 東京都練馬区豊玉上1-26-1';
const maps=q=>'https://www.google.com/maps/search/?api=1&query='+encodeURIComponent(q);
const directions=p=>'https://www.google.com/maps/dir/?api=1&origin='+encodeURIComponent(school)+'&destination='+encodeURIComponent(p.query)+'&travelmode=walking';
let favorites=[];try{favorites=JSON.parse(localStorage.getItem('musashi-nearby-saved')||'[]');if(!Array.isArray(favorites))favorites=[]}catch{}
let selected='';$('#school').href=maps(school);$('#return').href='https://www.google.com/maps/dir/?api=1&destination='+encodeURIComponent(school)+'&travelmode=walking';
const courses={10:['10분 · 패밀리마트에서 과자나 음료 하나','에코다 센카와도리점이 첫 후보예요. 교문에서 편도 3분 이내일 때 왕복 6분 + 구매 2분 + 여유 2분으로 계획하세요. 10분은 줄 없이 바로 결제할 때의 조건부 코스입니다.'],20:['20분 · 편의점 3곳 또는 플라네츠 중 한 곳','빠르게 사려면 패밀리마트, 편의점 간식 비교는 로ー손·세븐일레븐, 동네 디저트는 플라네츠를 추천해요. 한 번에 한 곳만 방문하세요.'],30:['30분 · 플라네츠에서 여유롭게 간식 고르기','20분 후보를 조금 더 여유롭게 즐기세요.'],45:['45분 · 유유로드 또는 센겐 신사','한 곳을 짧게 둘러보는 일정입니다.'],60:['60분 · 유명점 파를러 에코다에서 포장','타베로그 빵 TOKYO 백명점 2026 선정점입니다. 대기 없는 포장 기준이에요.'],90:['90분 · 숲 공원 산책 또는 카페','공원 한 구간을 산책하거나 가까운 카페에서 쉬어 보세요.']};
function updateCourse(){let v=$('#minutes').value;document.querySelectorAll('[data-plan]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.plan===v)));$('#course').innerHTML=v?'<b>'+courses[v][0]+'</b><p>'+courses[v][1]+'</p>':'<b>시간 버튼을 누르면 가능한 장소만 추려드려요.</b><p>각 장소는 한 곳만 다녀오는 코스입니다. 총시간은 학교 출입문 출발·복귀 기준이고, 교실 이동과 출입 절차는 별도예요.</p>'}
function escapeText(value){return String(value).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]))}
function render(){
 updateCourse();const query=$('#search').value.trim().toLowerCase(),minutes=Number($('#minutes').value)||Infinity;
 const found=PLACES.filter(p=>(!query||query.split(/\s+/).every(q=>[p.name,p.jp,p.area,p.category,p.desc,p.review.keywords].join(' ').toLowerCase().includes(q)))&&p.total<=minutes&&(!$('#area').value||p.area===$('#area').value)&&(!$('#category').value||p.category===$('#category').value)&&(!$('#free').checked||p.free)&&(!$('#indoor').checked||p.indoor)&&(!$('#saved').checked||favorites.includes(p.id)));
 const best=found.find(p=>p.id===(minutes<=10?'family':minutes<=30?'planetes':minutes===60?'parlor':''))||found[0];
 $('#pick').innerHTML=best?`<div><small>가장 추천하는 곳</small><h3>${best.name}</h3><b>편도 ${best.time} 예상 · 복귀까지 ${best.total}분</b><p>${best.review.judgment}</p></div><button id="read-pick">추천 장소 자세히 보기</button>`:'';
 if(best)$('#read-pick').onclick=()=>openDetail(best.id);
 $('#count').textContent=found.length+'곳 · 왕복 포함';
 $('#cards').innerHTML=found.length?found.map(p=>`<article class="card" id="card-${p.id}"><div class="card-top"><span class="badge">${p.area} · ${p.category}</span><button class="save" data-save="${p.id}" aria-label="${p.name} 저장" aria-pressed="${favorites.includes(p.id)}">${favorites.includes(p.id)?'저장됨':'저장'}</button></div><h3>${p.name}</h3><p class="jp" lang="ja">${p.jp}</p><div class="timebar"><b>총 ${p.total}분 코스</b><span>편도 ${p.time} · ${p.stay}</span></div><p>${p.desc}</p><div class="verdict"><span>추천 판단</span><strong>${p.review.verdict}</strong></div><div class="actions"><button data-detail="${p.id}">정보·리뷰 보기</button></div></article>`).join(''):`<div class="empty"><h3>${minutes===10?'추천 장소 · 무사시 고등학교 교문 앞':minutes===20?'20분에는 학교 바로 앞만 추천해요.':'조사한 장소 중 일치하는 곳이 없어요.'}</h3><p>${minutes===10?'왕복 도보 4분 + 구경 3분 + 복귀 여유 3분. 가까운 가게나 공원도 다녀오기엔 시간이 빠듯해요.':minutes===20?'학교 앞 5분 거리에서 구경하고 같은 길로 돌아오세요. 장소 목록은 30분부터 보여드려요.':'다른 검색어나 필터를 선택해 보세요. 현재 검색 범위는 직접 조사한 주변 9곳입니다. 공원, 디저트, 신사처럼 장소나 취향으로 찾아보세요.'}</p></div>`;
}
function closeDetail(){selected='';$('#place-detail').hidden=true;$('#place-detail').innerHTML=''}
function openDetail(id){
 const p=PLACES.find(p=>p.id===id);if(!p)return;selected=id;const r=p.review;
 $('#place-detail').innerHTML=`<div class="detail-heading"><div><p class="eyebrow">PLACE GUIDE</p><h2>${p.name}</h2><p lang="ja">${p.jp}</p></div><button id="back-results">검색 결과로</button></div><div class="detail-columns"><div><h3>어떤 곳인가요?</h3><p>${p.desc}</p><h3>이렇게 즐겨보세요</h3><ol>${p.do.map(t=>'<li>'+t+'</li>').join('')}</ol></div><div class="visit-facts"><h3>방문 계획</h3><p><b>총 ${p.total}분</b><br>왕복 최대 ${p.walkMax*2}분 + 체류 ${parseInt(p.stay)}분 + 여유 ${p.buffer}분</p><p>${p.budget}</p><p>${p.hours}</p><p>${p.tip}</p><a href="${p.url}" target="_blank" rel="noopener">공식 안내 확인</a></div></div><section class="review-section"><p class="eyebrow">REVIEW & JUDGMENT</p><h3>리뷰를 읽고 내린 추천 판단</h3><div class="judgment"><b>${r.verdict}</b><p>${r.judgment}</p><span>가이드 판단 · 거리와 자유시간을 함께 고려</span></div><h4>실제 방문자가 남긴 내용</h4><p class="review-method">원문의 짧은 한국어 요약입니다. 전체 리뷰를 분석한 통계가 아니며, 방문자 의견과 위의 가이드 판단을 구분했습니다.</p>${r.evidence.length?r.evidence.map(e=>`<article class="review-item"><p>${e[1]}</p><a href="${e[2]}" target="_blank" rel="noopener">${e[0]} · 원문 보기</a></article>`).join(''):'<p>최근 직접 방문 리뷰를 충분히 확보하지 못했습니다. 이 장소는 공식 안내에 근거한 산책 제안입니다.</p>'}<p class="review-limit"><b>근거의 범위</b><br>${r.limit}<br>조사일 2026.12.11 · 실시간 리뷰·혼잡도 조회가 아닙니다.</p></section><div class="detail-columns"><div><h3>가는 길과 주소</h3><p>${p.route}</p><p lang="ja">${p.address}</p></div><div><h3>휴무·혼잡일에는</h3><p>${p.fallback}</p></div></div><section class="map-step"><h3>마음에 들면, 이제 지도로 확인하세요</h3><p>학교의 실제 출입문에서 이동 시간을 다시 확인해 주세요.</p><div class="actions"><button id="show-map" aria-expanded="false" aria-controls="detail-map">여기서 지도 보기</button><a href="${directions(p)}" target="_blank" rel="noopener">학교에서 도보 길찾기</a></div><div id="detail-map" hidden></div></section>`;
 $('#place-detail').hidden=false;$('#place-detail').focus({preventScroll:true});$('#place-detail').scrollIntoView({behavior:'smooth',block:'start'});
 $('#back-results').onclick=()=>{closeDetail();$('#card-'+id+' [data-detail]')?.focus();$('#explore').scrollIntoView({behavior:'smooth'})};
 $('#show-map').onclick=()=>{const box=$('#detail-map'),show=box.hidden;box.hidden=!show;$('#show-map').textContent=show?'지도 접기':'여기서 지도 보기';$('#show-map').setAttribute('aria-expanded',String(show));if(show&&!box.innerHTML)box.innerHTML=`<iframe title="${p.name} 지도" src="https://www.google.com/maps?q=${encodeURIComponent(p.query)}&output=embed&hl=ko" referrerpolicy="no-referrer-when-downgrade" allowfullscreen></iframe><a target="_blank" rel="noopener" href="${maps(p.query)}">Google 지도에서 크게 보기</a>`};
}
['search','area','category','minutes','free','indoor','saved'].forEach(id=>$('#'+id).addEventListener('input',()=>{closeDetail();render()}));
function reset(){['search','area','category','minutes'].forEach(id=>$('#'+id).value='');['free','indoor','saved'].forEach(id=>$('#'+id).checked=false);closeDetail()}
$('#reset').onclick=()=>{reset();render()};
$('#cards').onclick=e=>{const save=e.target.closest('[data-save]'),detail=e.target.closest('[data-detail]');if(save){let id=save.dataset.save;favorites=favorites.includes(id)?favorites.filter(x=>x!==id):[...favorites,id];try{localStorage.setItem('musashi-nearby-saved',JSON.stringify(favorites))}catch{}render()}if(detail)openDetail(detail.dataset.detail)};
document.querySelectorAll('[data-plan]').forEach(b=>b.onclick=()=>{reset();$('#minutes').value=b.dataset.plan;render();$('#course').scrollIntoView({behavior:'smooth',block:'start'})});render();

function findPlaces(){
 closeDetail();render();
 const target=$('#pick').firstElementChild?$('#pick'):$('#cards');
 target.tabIndex=-1;target.focus({preventScroll:true});target.scrollIntoView({block:'start'});
}
$('#find').onclick=findPlaces;

$('#search').onkeydown=e=>{if(e.key==='Enter'&&!e.isComposing)findPlaces()};
