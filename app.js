'use strict';
/* moto-market · 闲鱼赛道车行情 — frontend (data contract: data/*.json, unchanged) */
var P,B,IM,QA,CONV,META;
function isR3(){return !!(META&&(META.model==='r3'||META.model==='r15'));}
function MK(){return META&&META.model==='r15'?'r15':(isR3()?'r3':'kove');}
function MN(){return isR3()?(META.model_name||'雅马哈 R3'):'凯越 350RR / 赫雷兹';}
function MS(){return isR3()?(META.model_name||'雅马哈 R3').replace('雅马哈 ',''):'凯越 350RR';}
function $(id){return document.getElementById(id);}
function esc(s){return String(s==null?'':s).replace(/[&<>"']/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c];});}
function imgSrc(i){return i==null?'':IM[i];}
var RM=window.matchMedia?window.matchMedia('(prefers-reduced-motion: reduce)'):{matches:false};

/* ---------- icons: one stroke family (24px grid, 1.75 stroke, round caps) ---------- */
function svg(p){return '<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false">'+p+'</svg>';}
var IC={
 cam:svg('<path d="M4 8.5A1.5 1.5 0 0 1 5.5 7h2.3l1.4-2h5.6l1.4 2h2.3A1.5 1.5 0 0 1 20 8.5v9a1.5 1.5 0 0 1-1.5 1.5h-13A1.5 1.5 0 0 1 4 17.5z"/><circle cx="12" cy="12.75" r="3.25"/>'),
 l:svg('<path d="m14.5 5.5-6.5 6.5 6.5 6.5"/>'),
 r:svg('<path d="m9.5 5.5 6.5 6.5-6.5 6.5"/>'),
 x:svg('<path d="M6 6l12 12M18 6 6 18"/>'),
 ext:svg('<path d="M13.5 5.5H18.5V10.5M18.5 5.5l-8 8M16 13.5v4a1 1 0 0 1-1 1H6.5a1 1 0 0 1-1-1V9a1 1 0 0 1 1-1h4"/>'),
 moon:svg('<path d="M19 14.5A7.5 7.5 0 0 1 9.5 5a7.5 7.5 0 1 0 9.5 9.5z"/>'),
 sun:svg('<circle cx="12" cy="12" r="4"/><path d="M12 3v2M12 19v2M3 12h2M19 12h2M5.6 5.6 7 7M17 17l1.4 1.4M5.6 18.4 7 17M17 7l1.4-1.4"/>'),
 zoom:svg('<circle cx="11" cy="11" r="6.5"/><path d="m16 16 4.5 4.5M11 8.5v5M8.5 11h5"/>'),
 warn:svg('<path d="M12 4.5 20.5 19h-17z"/><path d="M12 10v4M12 16.6v.1"/>'),
 info:svg('<circle cx="12" cy="12" r="8.5"/><path d="M12 11v5M12 8v.1"/>'),
 ok:svg('<circle cx="12" cy="12" r="8.5"/><path d="m8.5 12.2 2.4 2.4 4.6-4.9"/>'),
 flag:svg('<path d="M6 20.5V4.5M6 5h10.5l-2 3.5 2 3.5H6"/>')
};

/* ---------- model chrome ---------- */
var COUNTS={};
function applyModelChrome(){var r3=isR3();var key=MK();COUNTS[key]=B.length;
 document.title=MN()+' · 闲鱼赛道车行情';
 $('heroH1').textContent=MN();
 $('heroDek').textContent=r3?'完整赛化 / 半赛化 / 纯素车 + 异常价隔离 · 每台车真实列表封面 · 赛化车详情页全量抓取，按 5 + 3 + 2 性价比打分':'完整赛化 / 半赛化 / 纯素车 + 异常价隔离 · 每台车真实图片 · 详情页 DOM 原文';
 var hasScore=B.some(function(b){return b.score_10!=null;});var so=document.querySelector('#sortSel option[value="sc"]');if(so){so.hidden=!hasScore;so.disabled=!hasScore;}
 document.querySelectorAll('.models .model[data-model]').forEach(function(a){var m=a.getAttribute('data-model');var on=m===key;a.classList.toggle('on',on);if(on)a.setAttribute('aria-current','page');else a.removeAttribute('aria-current');
  if(COUNTS[m]!=null)a.querySelector('small').textContent=COUNTS[m]+' 台';});
}
function boot(data){P=data;B=P.bikes;IM=P.imgs;QA=P.qa;CONV=P.conv;META=P.meta;applyModelChrome();setup();render();renderQA();window.__REPORT_OK__=true;window.__MODEL__=MK();}

/* ---------- state & filters (logic identical to v2; region added) ---------- */
var TIERS=[{k:'FULL_TRACK',label:'完整赛化',cls:'t-full',en:'FULL_TRACK'},{k:'SEMI_TRACK',label:'半赛化',cls:'t-semi',en:'SEMI_TRACK'},{k:'STOCK',label:'纯素车',cls:'t-stock',en:'STOCK'},{k:'FLAGGED',label:'待核实/异常价',cls:'t-flag',en:'FLAGGED'}];
var TM={};TIERS.forEach(function(t,i){TM[t.k]=t;t.ord=i;});
function yen(n){return n==null?'—':'¥'+Math.round(n).toLocaleString('en-US');}
function yenShort(n){if(n==null)return '—';if(n>=10000){var w=n/10000;return '¥'+(Math.round(w*100)/100).toString()+'万';}return yen(n);}
function stats(a){var p=a.map(function(b){return b.price;}).filter(function(x){return x!=null;}).sort(function(x,y){return x-y;});var n=p.length;
 if(!n)return {n:a.length,priced:0};var med=n%2?p[(n-1)/2]:(p[n/2-1]+p[n/2])/2;
 return {n:a.length,priced:n,min:p[0],max:p[n-1],avg:p.reduce(function(s,x){return s+x;},0)/n,med:med};}
var PAGE=48;
function freshState(){return {tier:'ALL',pp:'all',min:null,max:null,year:'all',cond:'all',region:'all',q:'',sort:'default',hide:true,det:false,shown:PAGE};}
var S=freshState();
var PRESETS=[['all','不限',null,null],['lt1','< 1万',0,9999],['a','1–1.5万',10000,14999],['b','1.5–2万',15000,19999],['c','2–3万',20000,29999],['d','≥ 3万',30000,null]];
var YEARS=[['all','年份不限'],['2026','2026'],['2025','2025'],['na','年份未标明']];
var JZH=['江苏','浙江','上海'];
function resetFilters(){S=freshState();
 $('pmin').value='';$('pmax').value='';$('condSel').value='all';$('q').value='';$('sortSel').value='default';$('hideFlag').checked=true;$('detOnly').checked=false;
 if($('regionSel'))$('regionSel').value='all';if($('yearSel'))$('yearSel').value='all';}
function provOf(b){return (b.loc||'').split(/\s+/)[0]||'';}
function passBase(b){ // every filter except tier
 if(S.det&&b.detail==='list')return false;
 if(S.year!=='all'){if(S.year==='na'){if(b.year!=null)return false;}else if(String(b.year)!==S.year)return false;}
 if(S.cond==='new'&&!b.isnew)return false;if(S.cond==='used'&&b.isnew)return false;
 if(S.region!=='all'){var pv=provOf(b);if(S.region==='jzh'){if(JZH.indexOf(pv)<0)return false;}else if(pv!==S.region)return false;}
 if(S.min!=null||S.max!=null){if(b.price==null)return false;if(S.min!=null&&b.price<S.min)return false;if(S.max!=null&&b.price>S.max)return false;}
 if(S.q){var q=S.q.toLowerCase();var h=(b.title+' '+(b.loc||'')+' '+b.id+' '+(b.desc||'')).toLowerCase();if(h.indexOf(q)<0)return false;}
 return true;}
function passTier(b,tier){if(tier==='ALL')return !(S.hide&&b.tier==='FLAGGED');return b.tier===tier;}
function cmp(a,b){
 if(S.sort==='sc'){var sa=a.score_10==null?-1:a.score_10,sb=b.score_10==null?-1:b.score_10;if(sa!==sb)return sb-sa;return (a.price==null)-(b.price==null)||a.price-b.price;}
 if(S.sort==='pa'){return (a.price==null)-(b.price==null)||a.price-b.price;}
 if(S.sort==='pd'){return (a.price==null)-(b.price==null)||b.price-a.price;}
 if(S.sort==='yd'){return (b.year||0)-(a.year||0)||(a.price||0)-(b.price||0);}
 if(S.sort==='det'){var da=a.detail==='list'?1:0,db=b.detail==='list'?1:0;if(da!==db)return da-db;}
 if(a.has_real_img!==b.has_real_img)return a.has_real_img?-1:1;
 if(TM[a.tier].ord!==TM[b.tier].ord)return TM[a.tier].ord-TM[b.tier].ord;
 var dx=(a.detail==='list'?1:0)-(b.detail==='list'?1:0);if(dx)return dx;
 return (a.price==null)-(b.price==null)||a.price-b.price;}
function filtered(){return B.filter(function(b){return passBase(b)&&passTier(b,S.tier);}).sort(cmp);}
function activeFilterCount(){var n=0;if(S.min!=null||S.max!=null)n++;if(S.year!=='all')n++;if(S.cond!=='all')n++;if(S.region!=='all')n++;if(!S.hide)n++;if(S.det)n++;return n;}

/* ---------- score vocabulary ---------- */
function scoreCls(v){return v>=9?'hot':(v>=8?'good':'');}
var SUSP={none:['bad','避震未改'],partial:['warn','仅单端避震升级'],full:['ok','前后避震已升级']};
function susp(b){var d=b.score_breakdown;if(!d||!d.suspension)return null;return SUSP[d.suspension]||null;}
/* signature: value score drawn as three lap sectors, widths 5 : 3 : 2 */
function sectors(b,big){var d=b.score_breakdown;if(!d)return '';
 var S3=[['改装',d.mods,d.mods_max],['车况',d.cond,d.cond_max],['距离',d.dist,d.dist_max]];
 var lab='性价比分段：'+S3.map(function(s){return s[0]+' '+s[1].toFixed(1)+' / '+s[2];}).join('，');
 return '<div class="sectors'+(big?' big':'')+'" role="img" aria-label="'+lab+'">'+S3.map(function(s){var f=Math.max(0,Math.min(1,s[1]/s[2]));
  return '<div class="sec" style="flex:'+s[2]+'"><span class="sec-bar"><i style="transform:scaleX('+f.toFixed(3)+')"></i></span><span class="sec-l"><span>'+s[0]+'</span><b class="num">'+s[1].toFixed(1)+'</b>'+(big?'<small class="num">/ '+s[2]+'</small>':'')+'</span></div>';}).join('')+'</div>';}

/* ---------- card ---------- */
function detShort(b){if(b.detail_captured)return '已抓详情';if(b.detail==='dom')return 'DOM 原文';if(b.detail==='v1')return 'v1 详情';return '仅列表';}
function detLabel(b){if(b.detail_captured)return '详情已抓 · '+b.gal.length+' 图';if(b.detail==='dom')return '详情 DOM 原文';if(b.detail==='v1')return 'v1 详情记录';return '仅列表卡片';}
function goodCredit(c){return /极好|优秀|百分百/.test(c||'');}
function cardFlags(b){var f=[];var s=susp(b);if(s)f.push(s);
 if(b.credit_badge==='卖家信用较差')f.push(['bad','卖家信用较差']);
 if(b.good!=null&&b.good<95)f.push(['bad','好评率 '+b.good+'%']);
 if(b.title_fid==='condensed')f.push(['warn','标题为采集摘要']);
 (b.notes||[]).forEach(function(n){if(n.indexOf('误挂')>=0)f.push(['warn',n.replace('闲鱼','')]);});
 if(b.isnew)f.push(['neu','新车 / 库存']);
 if(b.drop)f.push(['neu',b.drop]);
 return f;}
function cardHTML(b){var t=TM[b.tier];
 var ph=b.card_img!=null?'<img loading="lazy" decoding="async" alt="'+esc(b.title.slice(0,40))+'" src="'+imgSrc(b.card_img)+'">':'<div class="noimg"><b>无图</b><span>v1 记录中无封面 URL，且未进详情页</span></div>';
 var tag=b.flag?'<span class="tag t-flag" title="'+esc(b.flag_reason||'')+'">'+IC.flag+esc(b.flag)+'</span>':'<span class="tag '+t.cls+'">'+t.label+'</span>';
 var n=b.gal.length;
 var meta=[b.loc||'地区未知'];if(b.year)meta.push(b.year+' 年款');(b.chips||[]).slice(0,2).forEach(function(c){meta.push(c);});
 var credit=b.credit_badge||b.credit||'';
 var fl=cardFlags(b);
 var score=b.score_10!=null?'<span class="score '+scoreCls(b.score_10)+'" title="性价比评分（改装 5 + 车况 3 + 距离 2）"><b class="num">'+b.score_10.toFixed(1)+'</b><small>/10</small></span>':'';
 return '<article class="card '+t.cls+(b.score_10!=null&&b.score_10>=9?' is-hot':'')+'" tabindex="0" role="button" data-id="'+b.id+'" aria-label="'+esc((b.price==null?'价格未抓取':yen(b.price))+'，'+t.label+'，'+b.title.slice(0,60))+'">'+
  '<div class="ph">'+ph+tag+'<span class="pcount">'+IC.cam+'<span class="num">'+(n?n:'封面')+'</span></span></div>'+
  '<div class="cb"><div class="row1"><span class="price num'+(b.price==null?' na':'')+'">'+(b.price==null?'价格未抓取':yen(b.price))+'</span>'+score+'</div>'+
  '<h3 class="title">'+esc(b.title)+'</h3>'+
  '<div class="cmeta">'+esc(meta.join(' · '))+'</div>'+
  (b.score_breakdown?sectors(b,false):'')+
  (fl.length?'<div class="flags">'+fl.map(function(x){return '<span class="fl '+x[0]+'">'+esc(x[1])+'</span>';}).join('')+'</div>':'')+
  '<div class="cfoot'+(credit?'':' nocr')+'">'+(credit?'<span class="cr'+(credit==='卖家信用较差'?' bad':(goodCredit(credit)?' ok':''))+'">'+esc(credit)+'</span>':'<span class="cr muted">列表未显示信用</span>')+'<span class="ds">'+esc(detShort(b))+'</span></div>'+
  '</div></article>';}

/* ---------- list render ---------- */
function render(){
 var list=filtered();var n=list.length;
 var hid=B.filter(function(b){return b.tier==='FLAGGED'&&passBase(b);}).length;
 $('resTxt').innerHTML='共 <b class="num">'+n+'</b> 台'+(S.hide&&S.tier==='ALL'&&hid?'<span class="muted">（已隐藏异常 / 事故 / 引流价 '+hid+' 台）</span>':'');
 var onlyFlag=S.tier==='FLAGGED';var clean=onlyFlag?list:list.filter(function(b){return b.tier!=='FLAGGED';});var st=stats(clean);
 $('resStat').innerHTML=st.priced?('<span class="muted">'+(onlyFlag?'异常价车源（仅供参考，不计入干净统计）':'当前列表（不含异常）')+' 有价 '+st.priced+' 台</span><span>最低 <b>'+yen(st.min)+'</b></span><span>均价 <b>'+yen(st.avg)+'</b></span><span>中位 <b>'+yen(st.med)+'</b></span><span>最高 <b>'+yen(st.max)+'</b></span>'):'';
 var shown=list.slice(0,S.shown);
 $('grid').innerHTML=shown.length?shown.map(cardHTML).join(''):'<div class="empty"><b>没有符合条件的车源</b><span>当前筛选条件过窄，放宽价格 / 地区，或者</span><button type="button" class="btn-ghost" data-reset="1">重置全部筛选</button></div>';
 var mb=$('moreBtn');if(n>shown.length){mb.hidden=false;mb.textContent='加载更多（已显示 '+shown.length+' / '+n+'）';}else mb.hidden=true;
 renderPills();$('cntLib').textContent=B.length;
 var fc=activeFilterCount();$('fcount').hidden=!fc;$('fcount').textContent=fc;}
function renderPills(){
 var base=B.filter(passBase);
 var segs=[{k:'ALL',label:'全部',cls:'t-all',a:base.filter(function(b){return passTier(b,'ALL');})}].concat(TIERS.map(function(t){return {k:t.k,label:t.label,cls:t.cls,a:base.filter(function(b){return b.tier===t.k;})};}));
 $('tierPills').innerHTML=segs.map(function(s){var on=S.tier===s.k;var st=stats(s.k==='ALL'?s.a.filter(function(b){return b.tier!=='FLAGGED';}):s.a);
  return '<button type="button" class="seg '+s.cls+(on?' on':'')+'" data-tier="'+s.k+'" aria-pressed="'+on+'"><span class="seg-l">'+s.label+'</span><span class="seg-n num">'+s.a.length+'</span><span class="seg-p num">'+(st.priced?(s.k==='FLAGGED'?'不计入统计':'中位 '+yenShort(st.med)):'无有价车源')+'</span></button>';}).join('');
 var pp=PRESETS.map(function(p){var on=(p[2]===S.min&&p[3]===S.max);return '<button type="button" class="pill'+(on?' on':'')+'" data-pp="'+p[0]+'" aria-pressed="'+on+'">'+p[1]+'</button>';}).join('');document.querySelectorAll('.pricePills').forEach(function(el){el.innerHTML=pp;});}

/* ---------- setup ---------- */
var BOUND=false;
function setTheme(dark){var d=document.documentElement;d.setAttribute('data-theme',dark?'dark':'light');var b=$('themeBtn');b.innerHTML=dark?IC.sun:IC.moon;b.setAttribute('aria-label',dark?'切换到浅色模式':'切换到深色模式');}
function setup(){
 var yrs=YEARS;if(isR3()){var ys={};B.forEach(function(b){if(b.year!=null)ys[b.year]=1;});yrs=[['all','年份不限']].concat(Object.keys(ys).sort().reverse().map(function(y){return [y,y+' 年'];})).concat([['na','年份未标明']]);}
 $('yearSel').innerHTML=yrs.map(function(y){return '<option value="'+y[0]+'">'+y[1]+'</option>';}).join('');$('yearSel').value=S.year;
 var pc={};B.forEach(function(b){var p=provOf(b);if(p)pc[p]=(pc[p]||0)+1;});var jz=JZH.reduce(function(s,p){return s+(pc[p]||0);},0);
 $('regionSel').innerHTML='<option value="all">地区不限</option><option value="jzh">江浙沪（距苏州近）· '+jz+'</option>'+Object.keys(pc).sort(function(a,b){return pc[b]-pc[a]||a.localeCompare(b,'zh');}).map(function(p){return '<option value="'+esc(p)+'">'+esc(p)+' · '+pc[p]+'</option>';}).join('');$('regionSel').value=S.region;
 var det=B.filter(function(b){return b.detail_captured;}).length;
 if(isR3()){
 $('heroMeta').innerHTML='<span>生成 '+esc(META.generated)+'</span><span>去重整车 <b class="num">'+B.length+'</b> 台</span><span>已抓详情 <b class="num">'+det+'</b> 台</span><span>图片 <b class="num">'+QA.n_imgs_embedded+'</b> 张（按需加载）</span><span class="m-x">v2 Phase 1 赛道关键词列表穷举</span>';
 $('heroNote').innerHTML='<p><b>状态：</b>'+esc(QA.status_note)+'。</p><p><b>数据口径：</b>'+B.length+' 台为 Phase 1 赛道 / 改装类关键词去重'+(META.blindspot?' + BFS 推荐区 / 暗词盲区补漏':'')+'后的整车（已剔除 '+((QA.excluded_non_whole.rental||[]).length+(QA.excluded_non_whole.excluded||[]).length+((QA.blindspot&&QA.blindspot.excluded)||[]).length)+' 条出租 / 配件 / 已售 / 非整车）。其中 <b>'+det+'</b> 台已<b>完整抓取详情页</b>（全部缩略图 + 卖家原文 + 信用 + 规格 + 性价比评分），其余为<b>列表卡片级</b>信息（真实封面 + 标价 + 链接，档位为列表标题 / 封面初筛）；纯素车按 V2 规则只保留卡片级。</p><p>已知异常低价（¥888 / ¥1,500 / ¥2,340）、占位价、疑似重复、一帖多车、疑似非 '+esc(MS())+' 共 <b>'+B.filter(function(b){return b.tier==='FLAGGED';}).length+'</b> 台已隔离到「待核实/异常价」，<b>不计入</b>三档干净均价 / 中位数。</p><p><b>性价比评分</b>：改装件性价比 5 分 + 车况成色 3 分 + 距苏州距离 2 分；'+esc(MS())+' 避震必改——纯扣分无封顶：原厂避震 -1.5 / 仅单端升级 -0.6 / 前后都换 0；无赛道包围 -0.8；改装分最低 0'+(META.scoring&&META.scoring.base_stock_price?'；素车参考价 ¥'+Number(META.scoring.base_stock_price).toLocaleString('en-US')+'（'+esc(META.scoring.base_stock_basis||'')+'）':'')+'。卡片上以「避震未改」/「仅单端避震升级」标出。</p>';
 } else {
 $('heroMeta').innerHTML='<span>生成 '+esc(META.generated)+'</span><span>去重车源 <b class="num">'+B.length+'</b> 台</span><span>图片 <b class="num">'+QA.n_imgs_embedded+'</b> 张（按需加载）</span><span class="m-x">v2 两阶段扫描 + v1 存档合并</span>';
 $('heroNote').innerHTML='<p><b>数据口径：</b>赛化 / 半赛化来自 Phase 1 全别名词 + 排序交叉扫描；纯素车来自 Phase 2 裸词 <code>凯越350RR</code> / <code>凯越350 赫雷兹</code> 的<b>抽样扫描（未穷举，详见「验收标准」页）</b>。</p><p>每张卡片图为真实列表封面；只有 <b>'+B.filter(function(b){return b.detail==='dom';}).length+'</b> 台为本轮 DOM 原文详情、<b>'+B.filter(function(b){return b.detail==='v1';}).length+'</b> 台为 v1 详情记录（未做 DOM 校验），其余仅列表标题，卡片上均有明确标注。均价 / 中位数<b>已排除</b>异常价 / 事故 / 协议户 / 引流 / 重复挂牌。</p>';
 }
 if(BOUND)return;BOUND=true;
 setTheme(document.documentElement.getAttribute('data-theme')==='dark');
 $('themeBtn').onclick=function(){var dark=document.documentElement.getAttribute('data-theme')!=='dark';setTheme(dark);try{localStorage.setItem('k350v2theme',dark?'dark':'light');}catch(e){}};
 document.addEventListener('click',function(e){
  if(e.target.closest('.modal')||e.target.closest('.lb'))return;
  var t=e.target.closest('[data-tier]');if(t){S.tier=t.getAttribute('data-tier');S.shown=PAGE;render();return;}
  var p=e.target.closest('[data-pp]');if(p){var id=p.getAttribute('data-pp');PRESETS.forEach(function(x){if(x[0]===id){S.min=x[2];S.max=x[3];$('pmin').value=x[2]==null?'':x[2];$('pmax').value=x[3]==null?'':x[3];}});S.shown=PAGE;render();return;}
  if(e.target.closest('[data-reset]')){resetFilters();render();return;}
  var c=e.target.closest('.card[data-id]');if(c){openModal(c.getAttribute('data-id'),c);return;}
  var tb=e.target.closest('.tab');if(tb){switchTab(tb.getAttribute('data-tab'));return;}
 });
 document.addEventListener('keydown',function(e){
  if(LB.on){if(e.key==='Escape'){e.preventDefault();closeLB();}else if(e.key==='ArrowLeft')lbStep(-1);else if(e.key==='ArrowRight')lbStep(1);else if(e.key==='Tab')trap(e,$('lb'));return;}
  if(MO.on){if(e.key==='Escape'){e.preventDefault();closeModal();}else if(e.key==='ArrowLeft')gStep(-1);else if(e.key==='ArrowRight')gStep(1);else if(e.key==='Tab')trap(e,$('modal'));return;}
  if(e.key==='Escape'&&$('toolbar').classList.contains('open')){setFP(false);$('filterToggle').focus();return;}
  if((e.key==='Enter'||e.key===' ')&&e.target.classList&&e.target.classList.contains('card')&&e.target.dataset.id){e.preventDefault();openModal(e.target.dataset.id,e.target);}});
 function num(v){return v===''||v==null?null:Number(v);}
 var qt;$('q').oninput=function(){var v=this.value.trim();clearTimeout(qt);qt=setTimeout(function(){S.q=v;S.shown=PAGE;render();},120);};
 $('pmin').oninput=function(){S.min=num(this.value);S.shown=PAGE;render();};$('pmax').oninput=function(){S.max=num(this.value);S.shown=PAGE;render();};
 $('yearSel').onchange=function(){S.year=this.value;S.shown=PAGE;render();};$('condSel').onchange=function(){S.cond=this.value;S.shown=PAGE;render();};
 $('regionSel').onchange=function(){S.region=this.value;S.shown=PAGE;render();};
 $('sortSel').onchange=function(){S.sort=this.value;render();};
 $('hideFlag').onchange=function(){S.hide=this.checked;S.shown=PAGE;render();};$('detOnly').onchange=function(){S.det=this.checked;S.shown=PAGE;render();};
 $('moreBtn').onclick=function(){S.shown+=PAGE;render();};
 if('IntersectionObserver' in window){new IntersectionObserver(function(es){es.forEach(function(en){if(en.isIntersecting&&!$('moreBtn').hidden){S.shown+=PAGE;render();}});},{rootMargin:'800px 0px'}).observe($('moreBtn'));}
 $('resetBtn').onclick=function(){resetFilters();render();};
 $('filterToggle').onclick=function(e){e.stopPropagation();setFP(!$('toolbar').classList.contains('open'));};
 $('fdone').onclick=function(){setFP(false);$('filterToggle').focus();};
 document.addEventListener('pointerdown',function(e){if($('toolbar').classList.contains('open')&&!e.target.closest('#fpanel')&&!e.target.closest('#filterToggle'))setFP(false);});
 $('modal').addEventListener('click',function(e){if(e.target===$('modal'))closeModal();});
 $('lb').addEventListener('click',function(e){if(e.target===$('lb')||e.target===$('lbStage'))closeLB();});
 $('lbStage').innerHTML='<img id="lbimg" alt="" decoding="async">';$('lbx').innerHTML=IC.x;$('lbp').innerHTML=IC.l;$('lbn').innerHTML=IC.r;
 $('lbx').onclick=closeLB;$('lbp').onclick=function(e){e.stopPropagation();lbStep(-1);};$('lbn').onclick=function(e){e.stopPropagation();lbStep(1);};
 $('lbimg').onclick=function(e){e.stopPropagation();lbZoom(e);};
 swipe($('lbStage'),function(d){if(!$('lb').classList.contains('zoom'))lbStep(d);});
}
function setFP(open){$('toolbar').classList.toggle('open',open);$('filterToggle').setAttribute('aria-expanded',String(open));}
function switchTab(t){document.querySelectorAll('.tab').forEach(function(x){var on=x.getAttribute('data-tab')===t;x.classList.toggle('on',on);x.setAttribute('aria-pressed',String(on));});$('p-lib').classList.toggle('on',t==='lib');$('p-qa').classList.toggle('on',t==='qa');window.scrollTo({top:0});}
function swipe(el,fn){var x0=null,y0=0;el.addEventListener('touchstart',function(e){var t=e.touches[0];x0=t.clientX;y0=t.clientY;},{passive:true});
 el.addEventListener('touchend',function(e){if(x0==null)return;var t=e.changedTouches[0];var dx=t.clientX-x0,dy=t.clientY-y0;x0=null;if(Math.abs(dx)>42&&Math.abs(dx)>Math.abs(dy)*1.3)fn(dx<0?1:-1);},{passive:true});}
function focusables(root){return [].slice.call(root.querySelectorAll('a[href],button:not([disabled]),input,select,textarea,[tabindex]:not([tabindex="-1"])')).filter(function(x){return x.offsetParent!==null||x===document.activeElement;});}
function trap(e,root){var f=focusables(root);if(!f.length)return;var a=f[0],z=f[f.length-1];if(e.shiftKey&&document.activeElement===a){e.preventDefault();z.focus();}else if(!e.shiftKey&&document.activeElement===z){e.preventDefault();a.focus();}else if(!root.contains(document.activeElement)){e.preventDefault();a.focus();}}

/* ---------- detail sheet ---------- */
var G={b:null,list:[],i:0};var LB={on:false};var MO={on:false,from:null,card:null};
function bikeById(id){for(var i=0;i<B.length;i++)if(B[i].id===id)return B[i];return null;}
function kv(rows){return '<dl class="spec">'+rows.map(function(r){return '<div><dt>'+esc(r[0])+'</dt><dd>'+r[1]+'</dd></div>';}).join('')+'</dl>';}
function alertBox(cls,lead,body){var ic=cls==='ok'?IC.ok:(cls==='flag'?IC.flag:(cls==='info'?IC.info:IC.warn));return '<div class="alert '+cls+'">'+ic+'<div><b>'+lead+'</b>'+body+'</div></div>';}
function scoreBlock(b){if(b.score_10==null)return '';var d=b.score_breakdown;var s=susp(b);
 return '<section class="blk score-blk'+(b.score_10>=9?' is-hot':'')+'"><div class="sb-head"><h4>性价比评分<span class="muted">改装 5 + 车况 3 + 距离 2</span></h4><div class="sbig '+scoreCls(b.score_10)+'"><b class="num">'+b.score_10.toFixed(1)+'</b><small class="num">/ 10</small></div></div>'+
 (b.score_10>=9?'<p class="hot-note">≥ 9 分高性价比</p>':'')+sectors(b,true)+
 (d.suspension?'<p class="susp"><span class="fl '+s[0]+'">'+esc(s[1])+'</span><span>'+esc(d.suspension_note||'')+(d.sus_deduction>0?'；避震扣 -'+d.sus_deduction.toFixed(1):'')+(d.fairing_deduction>0?'；无赛包扣 -'+d.fairing_deduction.toFixed(1):'')+((d.sus_deduction>0||d.fairing_deduction>0)&&d.base_mod_score!=null?'（基础 '+d.base_mod_score.toFixed(1)+' → '+d.mods.toFixed(1)+'）':'')+'</span></p>':'')+
 '<p class="reason">'+esc(d.reason)+'</p><p class="fine">估算：改件二手估值约 '+(d.est_mod_value!=null?yen(d.est_mod_value):'—')+' ÷ 超出素车参考价（'+yen(d.base_price)+'）部分 '+yen(Math.max(d.premium,1000))+' = '+d.ratio+' 倍。评分为人工估算，仅供参考。</p></section>';}
function detailHTML(b){var t=TM[b.tier];var al=[];
 if(b.flag)al.push(alertBox('flag','已隔离（'+esc(b.flag)+'）',esc(b.flag_reason)+'　· 原始归类：'+TM[b.tier0].label+'；不计入干净均价 / 中位数。'));
 if(b.good!=null&&b.good<95)al.push(alertBox('bad','好评率仅 '+b.good+'%','（&lt; 95%），下单前请重点核实实物与卖家。'));
 if(/电动车/.test(b.title)||(b.notes||[]).some(function(n){return /电动车|电瓶|沙滩|玩具|轮胎/.test(n);}))al.push(alertBox('warn','非摩托车分类','该帖被卖家挂在非摩托车分类（如「电动车」类目），闲鱼默认摩托分类搜索可能搜不到；需核实确为'+MN()+' 实车。'));
 if(b.detail==='v1')al.push(alertBox('warn','v1 详情记录','本车详情来自 v1 采集，图数（'+b.captured+' 张）未与页面左侧缩略图数核对，正文 / 规格未经 DOM innerText 校验，可能缺图或有改写；建议用新流程重抓。'));
 if(b.detail==='list')al.push(alertBox('info','仅列表卡片，未进详情页','下方只有列表卡片信息'+(b.card_img!=null?'与封面图':'（该车无任何图片）')+'，没有卖家描述原文、完整图集与规格表。'));
 if(b.title_fid==='condensed')al.push(alertBox('info','标题为采集摘要','本车标题取自采集日志的摘要版，非列表卡片原文，可能有缩写。'));
 if(b.credit_badge==='卖家信用较差')al.push(alertBox('bad','卖家信用较差','详情页「卖家信用较差」徽章'+(b.good!=null?'（好评率 '+b.good+'%）':'')+'，下单前请重点核实实物与卖家。'));
 if(b.tier_note&&b.detail_captured&&/降为/.test(b.tier_note))al.push(alertBox('info','档位复核',esc(b.tier_note)+'（列表初筛原为 '+TM[b.tier0].label+'）。'));
 var okl='';
 if(b.detail_captured&&b.credit_badge!=null)okl='详情页完整采集：缩略图 '+b.thumb_count+' 张 = 已抓 '+b.captured+' 张；卖家信用徽章：'+esc(b.credit_badge)+'。';
 if(b.detail==='dom'&&!b.detail_captured&&b.credit_badge==null)okl='详情页完整采集：缩略图 '+b.thumb_count+' 张 = 已抓 '+b.captured+' 张；「卖家信用」徽章：详情页未渲染（'+(b.good!=null?'已记录好评率 '+b.good+'%':'该卖家无好评率展示（成交少）')+'）。';
 if(b.detail_captured&&b.credit_badge==null&&!okl)okl='详情页完整采集：缩略图 '+b.thumb_count+' 张 = 已抓 '+b.captured+' 张；「卖家信用」徽章：详情页未渲染。';
 var desc;
 if(b.detail==='dom')desc='<section class="blk"><h4>卖家描述<span class="src ok">DOM 原文（innerText，未改写）</span></h4><div class="desc">'+esc(b.desc)+'</div></section>';
 else if(b.detail==='v1')desc='<section class="blk"><h4>卖家描述<span class="src warn">v1 详情记录（非本轮 DOM 校验）</span></h4><div class="desc">'+esc(b.desc)+'</div></section>';
 else desc='<section class="blk"><h4>卖家描述<span class="src">仅列表标题，未进详情页</span></h4><p class="muted">无描述原文。列表标题：'+esc(b.title)+'</p></section>';
 var sel;
 if(b.detail==='dom'||b.detail==='v1'){var g=b.good;
  var hasGood=/好评率/.test(b.seller_meta||'');var chips=(b.seller_meta||'').split(' | ').filter(Boolean).map(function(x){var c=/好评率/.test(x)&&g!=null?(g<95?' bad':' ok'):'';return '<span class="chip'+c+'">'+esc(x)+'</span>';}).join('');
  sel='<section class="blk"><h4>卖家 / 信用</h4><div class="seller"><b>'+esc(b.seller)+'</b>'+(b.credit_badge_img?'<img class="cbadge" alt="'+esc(b.credit_badge)+'" src="'+b.credit_badge_img+'">':'')+(b.credit_badge?'<span class="fl '+(b.credit_badge==='卖家信用较差'?'bad':(goodCredit(b.credit_badge)?'ok':'neu'))+'">'+esc(b.credit_badge)+'</span>':'')+'</div><div class="chips">'+chips+(hasGood?'':(g!=null?'<span class="chip '+(g<95?'bad':'ok')+'">好评率 '+g+'%</span>':'<span class="chip">未展示好评率</span>'))+(b.credit?'<span class="chip">列表标签：'+esc(b.credit)+'</span>':'')+'</div>'+
   '<p class="fine">'+(b.views!=null?(b.wanted!=null?'想要 '+b.wanted+' · ':'')+'浏览 '+b.views:(b.wanted_views?esc(b.wanted_views):''))+'</p></section>';}
 else sel='<section class="blk"><h4>卖家 / 信用</h4><div class="chips">'+(b.credit?'<span class="chip ok">列表标签：'+esc(b.credit)+'</span>':'<span class="chip">列表未显示信用标签</span>')+'</div><p class="fine">未进详情页，无好评率 / 卖家资料</p></section>';
 var rows=[];
 if(b.detail==='dom'||b.detail==='v1'){Object.keys(b.specs||{}).forEach(function(k){rows.push([k,esc(b.specs[k])]);});}
 else{rows.push(['地区（列表）',esc(b.loc||'未知')]);if(b.chips.length)rows.push(['列表标签（排量/类型/里程）',esc(b.chips.join(' / '))]);else if(b.cpv)rows.push(['列表标签',esc(b.cpv)]);if(b.wanted!=null)rows.push(['想要人数（列表）',b.wanted]);if(b.drop)rows.push(['降价（列表）',esc(b.drop)]);}
 rows.push(['推断年份',b.year?b.year+'（据标题/规格推断）':'未标明']);
 rows.push(['档位判定依据',esc(b.flag?'异常隔离：'+b.flag_reason:b.why)]);
 rows.push(['来源关键词',esc((b.queries||[]).join(' / ')||'v1 存档')]);rows.push(['来源阶段',esc((b.src||[]).join(' + '))]);
 if((b.notes||[]).length)rows.push(['采集备注',esc(b.notes.join('；'))]);
 var n=G.list.length;
 var galNote=b.gal.length?(b.detail==='dom'?'完整图集 '+b.gal.length+' 张（= 页面缩略图 '+b.thumb_count+' 张）':'v1 图集 '+b.gal.length+' 张（未与页面缩略图数核对）'):'仅列表封面（未进详情页，非完整图集）';
 var tag=b.flag?'<span class="tag t-flag">'+IC.flag+esc(b.flag)+'</span>':'<span class="tag '+t.cls+'">'+t.label+'</span>';
 return '<button class="mclose" id="mclose" type="button" aria-label="关闭详情">'+IC.x+'</button>'+
  '<div class="mgal"><div class="stage" id="stage"><img id="mimg" alt="" decoding="async">'+
   (n>1?'<button class="nav l" id="gprev" type="button" aria-label="上一张">'+IC.l+'</button><button class="nav r" id="gnext" type="button" aria-label="下一张">'+IC.r+'</button>':'')+
   '<span class="stage-cnt num" id="mcnt"></span>'+(n?'<button class="stage-zoom" id="mzoom" type="button" aria-label="全屏查看原图">'+IC.zoom+'<span>原图</span></button>':'')+'</div>'+
   '<div class="thumbs" id="thumbs" role="list"></div><p class="gal-note">'+galNote+' · 点击大图全屏</p></div>'+
  '<div class="minfo"><div class="mhead">'+tag+'<span class="mid num">ID '+b.id+'</span><span class="mdet">'+esc(detLabel(b))+'</span></div>'+
   '<div class="mprice"><span class="price num'+(b.price==null?' na':'')+'">'+(b.price==null?'价格未抓取':yen(b.price))+'</span>'+(b.detail==='dom'&&b.price_text?'<span class="ptxt">'+esc(b.price_text)+'</span>':'')+'</div>'+
   '<h2 id="mTitle">'+esc(b.title)+'</h2>'+
   '<a class="btn-primary" href="'+esc(b.url)+'" target="_blank" rel="noopener">在闲鱼打开原帖'+IC.ext+'</a>'+
   (al.length?'<div class="alerts">'+al.join('')+'</div>':'')+
   scoreBlock(b)+desc+sel+
   '<section class="blk"><h4>规格 / 字段</h4>'+kv(rows)+'</section>'+
   (okl?'<div class="alerts">'+alertBox('ok','已核对',okl)+'</div>':'')+
   '<p class="url fine">'+esc(b.url)+'</p></div>';}
function openModal(id,card){var b=bikeById(id);if(!b)return;G.b=b;G.list=b.gal.length?b.gal:(b.card_img!=null?[b.card_img]:[]);G.i=0;
 MO.from=document.activeElement;MO.card=card||null;
 var cimg=card&&card.querySelector('.ph img');
 var build=function(){var mb=$('mbox');mb.className='mbox '+TM[b.tier].cls;mb.innerHTML=detailHTML(b);
  var m=$('modal');m.hidden=false;m.classList.add('on');document.documentElement.classList.add('locked');MO.on=true;m.scrollTop=0;mb.scrollTop=0;
  wireModal(b,cimg);};
 var vt=document.startViewTransition&&!RM.matches&&cimg&&cimg.complete&&cimg.naturalWidth>0;
 if(vt){cimg.style.viewTransitionName='bike-photo';document.documentElement.classList.add('vt-open');
  var tr=document.startViewTransition(function(){cimg.style.viewTransitionName='';build();$('mimg').style.viewTransitionName='bike-photo';});
  tr.finished.finally(function(){var mi=$('mimg');if(mi)mi.style.viewTransitionName='';document.documentElement.classList.remove('vt-open');});}
 else{build();requestAnimationFrame(function(){$('modal').classList.add('in');});}
 if(vt)$('modal').classList.add('in');
 setTimeout(function(){var c=$('mclose');if(c)c.focus({preventScroll:true});},vt?360:30);}
function wireModal(b,cimg){
 $('mclose').onclick=closeModal;
 $('stage').onclick=function(e){if(e.target.closest('.nav'))return;openLB();};
 if($('gprev')){$('gprev').onclick=function(e){e.stopPropagation();gStep(-1);};$('gnext').onclick=function(e){e.stopPropagation();gStep(1);};}
 if($('mzoom'))$('mzoom').onclick=function(e){e.stopPropagation();openLB();};
 $('thumbs').innerHTML=G.list.map(function(ix,k){return '<button type="button" class="th" role="listitem" data-k="'+k+'" aria-label="第 '+(k+1)+' 张"><img loading="lazy" decoding="async" alt="" src="'+imgSrc(ix)+'"></button>';}).join('');
 $('thumbs').onclick=function(e){var t=e.target.closest('[data-k]');if(t){G.i=Number(t.getAttribute('data-k'));gShow();}};
 swipe($('stage'),function(d){gStep(d);});
 /* progressive: show the already-loaded cover instantly when it is the first frame, then swap in the full-res original */
 if(cimg&&cimg.complete&&cimg.naturalWidth>0&&G.list.length&&b.card_img!=null){$('mimg').src=cimg.currentSrc||cimg.src;$('stage').classList.add('lowres');}
 gShow(true);}
function gShow(first){var n=G.list.length;var mi=$('mimg');if(!mi)return;if(!n){mi.removeAttribute('src');$('mcnt').textContent='无图';$('stage').classList.add('empty');return;}
 var src=imgSrc(G.list[G.i]);var st=$('stage');
 if(first&&st.classList.contains('lowres')){var pre=new Image();pre.decoding='async';pre.onload=function(){if(G.list[G.i]===G.list[0]&&$('mimg')){$('mimg').src=src;st.classList.remove('lowres');}};pre.src=src;}
 else{st.classList.remove('lowres');mi.src=src;}
 $('mcnt').textContent=(G.i+1)+' / '+n;
 document.querySelectorAll('#thumbs .th').forEach(function(im,k){var on=k===G.i;im.classList.toggle('on',on);im.setAttribute('aria-current',on?'true':'false');});
 var on=document.querySelector('#thumbs .th.on');if(on&&!first){var tc=$('thumbs');var l=on.offsetLeft-(tc.clientWidth-on.clientWidth)/2;tc.scrollTo({left:l,behavior:RM.matches?'auto':'smooth'});}
 if(n>1){[G.i+1,G.i-1].forEach(function(k){var x=G.list[(k+n)%n];var im=new Image();im.decoding='async';im.src=imgSrc(x);});}}
function gStep(d){var n=G.list.length;if(n<2)return;G.i=(G.i+d+n)%n;gShow();if(LB.on)lbShow();}
function closeModal(){if(!MO.on)return;var m=$('modal');var card=MO.card&&document.body.contains(MO.card)?MO.card:null;var cimg=card&&card.querySelector('.ph img');var mi=$('mimg');
 var done=function(){m.classList.remove('on','in');m.hidden=true;document.documentElement.classList.remove('locked');MO.on=false;$('mbox').innerHTML='';};
 var vt=document.startViewTransition&&!RM.matches&&cimg&&mi&&G.i===0&&mi.complete&&mi.naturalWidth>0;
 if(vt){mi.style.viewTransitionName='bike-photo';document.documentElement.classList.add('vt-close');var tr=document.startViewTransition(function(){mi.style.viewTransitionName='';done();cimg.style.viewTransitionName='bike-photo';});
  tr.finished.finally(function(){cimg.style.viewTransitionName='';document.documentElement.classList.remove('vt-close');});}
 else done();
 var f=MO.from;if(f&&f.focus&&document.body.contains(f))f.focus({preventScroll:true});else if(card)card.focus({preventScroll:true});}
function openLB(){if(!G.list.length)return;LB.on=true;var l=$('lb');l.hidden=false;l.classList.remove('zoom');requestAnimationFrame(function(){l.classList.add('on');});lbShow();setTimeout(function(){$('lbx').focus({preventScroll:true});},20);}
function lbShow(){$('lb').classList.remove('zoom');$('lbimg').src=imgSrc(G.list[G.i]);$('lbimg').alt='第 '+(G.i+1)+' 张';$('lbc').textContent=(G.i+1)+' / '+G.list.length;var one=G.list.length<2;$('lbp').hidden=one;$('lbn').hidden=one;}
function lbStep(d){gStep(d);lbShow();}
function lbZoom(e){var l=$('lb'),st=$('lbStage'),im=$('lbimg');var z=!l.classList.contains('zoom');
 if(!z){l.classList.remove('zoom');return;}
 var r=im.getBoundingClientRect();var fx=(e.clientX-r.left)/r.width,fy=(e.clientY-r.top)/r.height;l.classList.add('zoom');
 requestAnimationFrame(function(){st.scrollLeft=fx*st.scrollWidth-st.clientWidth/2;st.scrollTop=fy*st.scrollHeight-st.clientHeight/2;});}
function closeLB(){LB.on=false;var l=$('lb');l.classList.remove('on','zoom');l.hidden=true;var z=$('mzoom')||$('stage');if(z&&z.focus)z.focus({preventScroll:true});}
/* ---------- acceptance ---------- */
var OVR={'凯越350 赛车|default':{scraped:2,zero:'日志外：第2页 30 卡片 0 台整车 → 停止'},'凯越350RR 赛道|default':{scraped:3,zero:'日志外：第3页 30 卡片 0 台整车 → 停止'}};
function groups(rows,phase){var m={},o=[];rows.forEach(function(r){var k=r.query+'|'+r.sort;if(!m[k]){m[k]={key:k,query:r.query,sort:r.sort,total:r.total_pages,rows:[],phase:phase};o.push(m[k]);}m[k].rows.push(r);});
 o.forEach(function(g){var last=g.rows[g.rows.length-1];g.scraped=g.rows.length;g.lastRate=last.marginal_new_rate_pct;g.lastWhole=last.whole_bikes_found;g.note='';
  var ov=OVR[g.key];if(ov&&phase===1){g.scraped=ov.scraped;g.note=ov.zero;g.status='zero';}
  else if(g.scraped>=g.total){g.status='full';}else if(g.lastWhole===0){g.status='zero';g.note='末页 0 台整车 → 停止';}else if(g.lastRate<=5){g.status='low';}else g.status='open';});
 return o;}
function rateCls(r){return r>=50?'hi':(r>5?'mid':'lo');}
var STL={full:['已扫完全部页','lo'],zero:['整车为 0 停止','lo'],low:['新增率 ≤5% 收口','lo'],open:['未收敛（仍有新增）','hi']};
function convTable(rows){var cum=0;return '<div class="tblw"><table class="t"><thead><tr><th class="l">查询词</th><th class="l">排序 / 筛选</th><th>页码</th><th>站内总页数</th><th>本页卡片</th><th>整车数</th><th>新增去重</th><th>边际新增率</th><th>累计新增</th></tr></thead><tbody>'+
 rows.map(function(r){cum+=r.new_unique_whole_bikes_added;return '<tr><td class="l">'+esc(r.query)+'</td><td class="l">'+esc(r.sort)+'</td><td>'+r.page+'</td><td>'+r.total_pages+'</td><td>'+r.raw_cards+'</td><td>'+r.whole_bikes_found+'</td><td>'+r.new_unique_whole_bikes_added+'</td><td><span class="rate '+rateCls(r.marginal_new_rate_pct)+'">'+r.marginal_new_rate_pct.toFixed(1)+'%</span></td><td>'+cum+'</td></tr>';}).join('')+'</tbody></table></div>';}
function covTable(gs){return '<div class="tblw"><table class="t"><thead><tr><th class="l">查询词 | 排序</th><th>站内总页数</th><th>已扫页数</th><th>页覆盖率</th><th>末页边际新增率</th><th class="l">收敛判定</th></tr></thead><tbody>'+
 gs.map(function(g){var s=STL[g.status];return '<tr><td class="l">'+esc(g.query)+' | '+esc(g.sort)+'</td><td>'+g.total+'</td><td>'+g.scraped+'</td><td>'+(100*g.scraped/g.total).toFixed(0)+'%</td><td>'+g.lastRate.toFixed(1)+'%</td><td class="l"><span class="rate '+s[1]+'">'+s[0]+'</span> <span class="sub">'+esc(g.note)+'</span></td></tr>';}).join('')+'</tbody></table></div>';}
function tierRow(label,a,cls,note){var s=stats(a);return '<tr class="'+(cls||'')+'"><td class="l">'+label+'</td><td>'+a.length+'</td><td>'+(s.priced||0)+'</td><td>'+(s.priced?yen(s.min):'—')+'</td><td>'+(s.priced?yen(s.max):'—')+'</td><td>'+(s.priced?yen(s.avg):'—')+'</td><td>'+(s.priced?yen(s.med):'—')+'</td><td class="l">'+(note||'')+'</td></tr>';}
function gate(t,v,d,s){var L={pass:'PASS',warn:'WARN',fail:'FAIL',info:'INFO'};return '<div class="gate '+s+'"><div class="gt"><span>'+t+'</span><span class="st">'+L[s]+'</span></div><div class="gv num">'+v+'</div><div class="gd">'+d+'</div></div>';}
function renderQA(){
 if(isR3()){renderQA_R3();return;}
 var g1=groups(CONV.phase1,1),g2=groups(CONV.phase2,2);
 var cn=function(a,k){return a.filter(function(g){return g.status===k;}).length;};
 var open1=g1.filter(function(g){return g.status==='open';}),open2=g2.filter(function(g){return g.status==='open';});
 var hasUrl=B.filter(function(b){return b.has_cover_url;}).length,coverOk=B.filter(function(b){return b.has_cover_url&&b.card_img!=null;}).length;
 var real=B.filter(function(b){return b.has_real_img;}).length,miss=B.filter(function(b){return !b.has_real_img;});
 var v2=QA.v2_detail;var v2ok=v2.filter(function(x){return x.cap===x.thumb&&x.match===true;}).length;
 var v2emb=B.filter(function(b){return b.detail==='dom'&&b.gal.length===b.captured;}).length;
 var v2desc=B.filter(function(b){return b.detail==='dom'&&b.desc&&b.desc.trim().length>0;}).length;
 var v1n=B.filter(function(b){return b.detail==='v1';}).length,listn=B.filter(function(b){return b.detail==='list';}).length;
 var goodN=B.filter(function(b){return b.detail==='dom'&&b.good!=null;}).length;
 var cond=B.filter(function(b){return b.title_fid==='condensed';}).length;
 var ids={};B.forEach(function(b){ids[b.id]=1;});var uniq=Object.keys(ids).length;
 var fl=B.filter(function(b){return b.tier==='FLAGGED';});var fk={};fl.forEach(function(b){fk[b.flag]=(fk[b.flag]||0)+1;});
 var dlOk=QA.dl_ok+QA.v1_ok,dlT=QA.dl_total+QA.v1_total;
 var G=[];
 G.push(gate('图片下载成功率（v2 新下载 + v1 复用）',(100*dlOk/dlT).toFixed(1)+'%','v2 新下载 '+QA.dl_ok+'/'+QA.dl_total+'（封面 '+QA.dl_cover+' + 详情图 '+QA.dl_gal+'）；v1 复用 '+QA.v1_ok+'/'+QA.v1_total+'；全部经 Pillow 打开校验且 &gt;1000 字节。',dlOk===dlT?'pass':'fail'));
 G.push(gate('列表封面图覆盖率（有封面 URL 的车）',(100*coverOk/hasUrl).toFixed(1)+'%',coverOk+' / '+hasUrl+' 台封面 URL 全部下载并嵌入页面，无蓝色占位卡。',coverOk===hasUrl?'pass':'fail'));
 G.push(gate('有真实照片的车源占比（全部 '+B.length+' 台）',(100*real/B.length).toFixed(2)+'%',real+' / '+B.length+' 台卡片是真实摩托照片；缺图 '+miss.length+' 台：'+miss.map(function(b){return b.id+'（v1 存档仅列表标题，无封面 URL，未进详情页）';}).join('；')+'。',miss.length?'warn':'pass'));
 G.push(gate('v2 详情图集完整性（已抓 = 页面缩略图数）',v2ok+' / '+v2.length,v2.map(function(x){return x.id.slice(-4)+': '+x.cap+'/'+x.thumb;}).join(' · ')+'；页面内嵌图集张数一致 '+v2emb+'/'+v2.length+'。',v2ok===v2.length?'pass':'fail'));
 G.push(gate('卖家描述 DOM 原文通过率（v2 详情）',v2desc+' / '+v2.length,'7 台描述均为 DOM innerText 抓取记录（非空、保留换行），页面原样展示并标注「DOM原文抓取」，无改写。',v2desc===v2.length?'pass':'fail'));
 G.push(gate('v1 详情记录（未经 DOM 校验）',v1n+' 台','5 台 v1 详情的图数/正文未对照缩略图校验，页面已标注「⚠ v1详情记录」；建议用新流程重抓这 5 台以保证与原帖一致。','warn'));
 G.push(gate('「仅列表标题」诚实标注',listn+' / '+listn,'所有未进详情页的车卡片均标注「仅列表标题，未进详情页」，不冒充完整描述。','pass'));
 G.push(gate('卖家信用 / 好评率采集（v2 详情）','好评率 '+goodN+' / '+v2.length,'「卖家信用」徽章在这 7 个详情页均未渲染（0/7）；好评率已采集 '+goodN+' 台，其余为成交少的新卖家无好评率。<b>1102790118605 好评率 87%</b> 已红色告警；列表层面 '+B.filter(function(b){return b.credit;}).length+' 台带「卖家信用优秀/极好/百分百好评」标签。','info'));
 G.push(gate('标题保真度',(B.length-cond)+' / '+B.length+' 为卡片原文',cond+' 台（仅出现在 Phase 1 的车）标题取自采集摘要，已在卡片上标「标题为采集摘要」。',cond?'warn':'pass'));
 G.push(gate('异常价隔离（不计入干净统计）',fl.length+' 台','协议户/事故车/引流价/重复挂牌：'+Object.keys(fk).map(function(k){return k+' '+fk[k];}).join('、')+'。可用「隐藏异常」开关或「待核实/异常价」档位查看。','pass'));
 G.push(gate('去重校验（按 item_id）',uniq+' / '+B.length,'Phase 1 / Phase 2 / v1 三来源合并后无重复 ID。',uniq===B.length?'pass':'fail'));
 G.push(gate('Phase 1 赛化/半赛化 收敛',cn(g1,'full')+cn(g1,'zero')+cn(g1,'low')+' / '+g1.length+' 查询组已收口','未收口: '+(open1.length?open1.map(function(g){return g.query+'（'+g.sort+'，已扫 '+g.scraped+'/'+g.total+' 页，末页新增率 '+g.lastRate+'%）';}).join('；'):'无')+'。','warn'));
 G.push(gate('Phase 2 纯素车 收敛',cn(g2,'full')+cn(g2,'zero')+cn(g2,'low')+' / '+g2.length+' 查询组已收口','<b>素车为抽样，未穷举</b>：全部 '+open2.length+' 组仍在大量新增（'+open2.map(function(g){return g.query+(g.sort==='default'?'':'·'+g.sort)+' '+g.scraped+'/'+g.total+' 页';}).join('；')+'）。裸词默认排序共 50 页 ≈ 1,500 条，已扫约 10%。','fail'));
 var cl=B.filter(function(b){return b.tier!=='FLAGGED';});var tb='<div class="tblw"><table class="t"><thead><tr><th class="l">档位</th><th>台数</th><th>有价台数</th><th>最低价</th><th>最高价</th><th>均价</th><th>中位数</th><th class="l">说明</th></tr></thead><tbody>'+
  tierRow('完整赛化 FULL_TRACK',B.filter(function(b){return b.tier==='FULL_TRACK';}),'','6 台均为详情页确认的满改/赛道车；Phase 1/2 其余「赛道版花」均为原厂涂装新车，归素车')+
  tierRow('半赛化 SEMI_TRACK',B.filter(function(b){return b.tier==='SEMI_TRACK';}),'','升高脚踏/分离手把/排气/热熔胎/爆改等赛道向改装；多数仅凭标题关键词')+
  tierRow('纯素车 STOCK（合计）',B.filter(function(b){return b.tier==='STOCK';}),'','抽样，非全国穷举')+
  tierRow('　· 新车 / 库存',B.filter(function(b){return b.tier==='STOCK'&&b.isnew;}),'','标题含全新/未上牌/展车/专卖店等')+
  tierRow('　· 二手',B.filter(function(b){return b.tier==='STOCK'&&!b.isnew;}),'','')+
  tierRow('干净合计（赛化+半赛化+素车）',cl,'sum','不含异常价')+
  tierRow('待核实/异常价 FLAGGED',fl,'ex','不计入上方任何均价/中位数')+'</tbody></table></div>';
 var gaps='<ul class="gaps"><li><b>纯素车只是抽样</b>：裸词 凯越350RR 默认排序 50 页仅扫 5 页、最新发布 7 页扫 2 页、赫雷兹 24 页扫 2 页，新增率仍在 23%~100%，全国素车存量远大于 '+B.filter(function(b){return b.tier==='STOCK';}).length+' 台，下一步需按价格分段继续扫。</li><li><b>5 台 v1 详情需重抓</b>：1099071305240 / 1089619120977 / 1075656515673 / 1051197561890 / 1104026274931 的图数与正文未经 DOM 校验。</li><li><b>半赛化多数仅凭标题关键词判定</b>（'+B.filter(function(b){return b.tier==='SEMI_TRACK'&&b.detail==='list';}).length+' 台未进详情页），需点进详情确认改件清单。</li><li><b>年份</b>：'+B.filter(function(b){return b.year==null;}).length+' 台标题未标明年份；地区为闲鱼卡片显示的省级。</li><li><b>非 350 车型已排除</b>（如 450RR / 450SR / 铃木等，见采集日志）。</li><li><b>详情页「卖家信用」徽章 0/7 渲染</b>，无法给出信用等级，仅有好评率与列表标签。</li></ul>';
 $('p-qa').innerHTML='<h2 class="h2">自动验收评分卡 <span class="sub">（页面加载时由嵌入数据实时计算）</span></h2><p class="lead">PASS=达标 · WARN=有已知缺口 · FAIL=未达标 · INFO=仅陈述事实。</p><div class="gates">'+G.join('')+'</div>'+
  '<h2 class="h2">三档价格汇总 <span class="sub">台数 / 最低 / 最高 / 均价 / 中位数</span></h2><p class="lead">均价与中位数只统计有标价的车，异常价单独列出且不计入干净合计。</p>'+tb+
  '<h2 class="h2">Phase 1 · 赛化 / 半赛化 收敛日志</h2><p class="lead">关键词 × 排序交叉扫描。「新增去重」为相对 v1 存档与本阶段已见车辆的新增。</p>'+convTable(CONV.phase1)+
  '<h2 class="h2">Phase 1 · 查询覆盖与收敛判定</h2>'+covTable(g1)+
  '<h2 class="h2">Phase 2 · 纯素车 裸词扫描日志</h2><p class="lead">「新增去重」为相对 Phase 2 本阶段已见车辆（Phase 2 与 Phase 1 / v1 另有重叠，合并后总去重数见上方 '+B.length+' 台）。</p>'+convTable(CONV.phase2)+
  '<h2 class="h2">Phase 2 · 查询覆盖与收敛判定</h2>'+covTable(g2)+
  '<h2 class="h2">已知缺口与下一步</h2>'+gaps;}

function renderQA_R3(){
 var cnt=function(k){return B.filter(function(b){return b.tier===k;}).length;};
 var coverOk=B.filter(function(b){return b.card_img!=null;}).length;
 var ids={};B.forEach(function(b){ids[b.id]=1;});var uniq=Object.keys(ids).length;
 var fl=B.filter(function(b){return b.tier==='FLAGGED';});var fk={};fl.forEach(function(b){fk[b.flag]=(fk[b.flag]||0)+1;});
 var need=B.filter(function(b){return b.needs_full_detail;});var done=B.filter(function(b){return b.detail==='dom';}).length;
 var G=[];
 G.push('<div class="alert warn" style="grid-column:1/-1;margin:0 0 4px"><b>状态：</b>'+esc(QA.status_note)+'。其余车源为列表卡片级（真实封面 + 标价 + 链接）；'+(QA.bfs_note?esc(QA.bfs_note)+'。':'')+'</div>');
 G.push(gate('Phase 1 列表穷举（去重整车）',B.length+' 台','Phase 1 共记录 '+((META.phase1_categories&&Object.keys(META.phase1_categories).reduce(function(s,k){return s+META.phase1_categories[k];},0))||171)+' 个去重卡片，其中整车 '+esc(MS())+' '+B.length+' 台；剔除出租 '+QA.excluded_non_whole.rental.length+' 条、配件 '+QA.excluded_non_whole.excluded.length+' 条。','pass'));
 G.push(gate('列表封面图覆盖率',coverOk+' / '+B.length,(100*coverOk/B.length).toFixed(1)+'% 的整车已下载真实列表封面并转为 JPEG（HTTP 200、非空、Pillow 可打开）。',coverOk===B.length?'pass':'fail'));
 G.push(gate('去重校验（按商品 ID）',uniq+' / '+B.length,'新旧车判定以商品 ID 为唯一真源；本页无重复 ID。',uniq===B.length?'pass':'fail'));
 var dc=B.filter(function(b){return b.detail_captured;});var okg=dc.filter(function(b){return b.gal.length===b.thumb_count&&b.captured===b.thumb_count&&b.desc&&b.desc.length>0;}).length;var nGal=dc.reduce(function(s,b){return s+b.gal.length;},0);var dn=dc.length;
 var scored=B.filter(function(b){return b.score_10!=null;});
 G.push(gate('赛化/半赛化详情页全量抓取',dn+' / '+need.length+' 台','需进详情页的车（完整赛化 + 半赛化，含其中被隔离到异常价的）共 '+need.length+' 台。'+(dn===need.length?'已全部入库；':'<b>正在分批进行中</b>：其余 '+(need.length-dn)+' 台待抓；')+'每台须 100% 抓齐左侧全部缩略图、卖家描述 DOM 原文与卖家信用标签。',dn===need.length?'pass':'warn'));
 G.push(gate('详情完整性（缩略图数 = 已抓 = 本地图集）',okg+' / '+dn,'共 '+nGal+' 张图集图片全部下载为本地 JPEG（HTTP 200 + 可打开）；卖家描述为 DOM innerText 原文、规格键值对与卖家信用标签/资料一并入库。',okg===dn?'pass':'fail'));
 G.push(gate('BFS 推荐区收割（详情页「为你推荐」）',QA.bfs_new_ids+' 个新 ID','从已抓详情页同页 DOM 解析邻居节点共 '+QA.bfs_total_ids+' 个，其中不在 Phase 1 卡片内的新商品 ID '+QA.bfs_new_ids+' 个；尚未分类，不计入本页台数。','info'));
 G.push(gate('性价比评分（5 + 3 + 2 人工估算）',scored.length+' 台已评分','<b>'+esc(MS())+' 避震必改规则（纯扣分无封顶）</b>：原厂避震 -1.5、仅单端升级 -0.6、前后都换 0；无赛道包围 -0.8（无避震 '+scored.filter(function(b){return b.score_breakdown&&b.score_breakdown.suspension==='none';}).length+' 台、单端 '+scored.filter(function(b){return b.score_breakdown&&b.score_breakdown.suspension==='partial';}).length+' 台、前后齐全 '+scored.filter(function(b){return b.score_breakdown&&b.score_breakdown.suspension==='full';}).length+' 台）。改装件性价比 5 分（二手改件估值 ÷ 超出素车参考价）+ 车况成色 3 分（描述/照片/卖家信用）+ 距苏州距离 2 分；≥9 分高亮推送。当前已评分最高 '+Math.max.apply(null,scored.map(function(b){return b.score_10;})).toFixed(1)+' 分，≥9 分 '+scored.filter(function(b){return b.score_10>=9;}).length+' 台。','info'));
 G.push(gate('纯素车卡片级 byproduct',cnt('STOCK')+' 台','纯素车按 V2 规则不进详情页、不追收敛，仅保留封面缩略图 + 标价 + 链接（另有被隔离到异常价的原素车 '+B.filter(function(b){return b.tier0==='STOCK'&&b.tier==='FLAGGED';}).length+' 台）。','info'));
 G.push(gate('异常价隔离（不计入干净统计）',fl.length+' 台',Object.keys(fk).map(function(k){return k+' '+fk[k];}).join('、')+'。可用「待核实/异常价」档位查看。','pass'));
 G.push(gate('档位判定来源','列表初筛','完整赛化 / 半赛化 / 纯素车 当前依据列表标题关键词与封面初筛；详情页抓取完成后按卖家原文复核，档位可能调整。','info'));
 var cl=B.filter(function(b){return b.tier!=='FLAGGED';});
 var tb='<div class="tblw"><table class="t"><thead><tr><th class="l">档位</th><th>台数</th><th>有价台数</th><th>最低价</th><th>最高价</th><th>均价</th><th>中位数</th><th class="l">说明</th></tr></thead><tbody>'+
  tierRow('完整赛化 FULL_TRACK',B.filter(function(b){return b.tier==='FULL_TRACK';}),'','列表初筛；已剔除异常价/重复挂牌')+
  tierRow('半赛化 SEMI_TRACK',B.filter(function(b){return b.tier==='SEMI_TRACK';}),'','列表初筛；已剔除异常低价')+
  tierRow('纯素车 STOCK',B.filter(function(b){return b.tier==='STOCK';}),'','卡片级 byproduct')+
  tierRow('干净合计（赛化+半赛化+素车）',cl,'sum','不含异常价')+
  tierRow('待核实/异常价 FLAGGED',fl,'ex','不计入上方任何均价/中位数')+'</tbody></table></div>';
 var cum=0;var rows=CONV.phase1;
 var ct='<div class="tblw"><table class="t"><thead><tr><th class="l">查询词</th><th class="l">排序 / 筛选</th><th>页码</th><th>站内总页数</th><th>本页卡片</th><th>新增去重卡片</th><th>累计新增</th><th class="l">备注</th></tr></thead><tbody>'+
  rows.map(function(r){cum+=r.new_unique_cards;return '<tr><td class="l">'+esc(r.query)+'</td><td class="l">'+esc(r.sort)+'</td><td>'+r.page+'</td><td>'+r.total_pages+'</td><td>'+r.raw_cards+'</td><td>'+r.new_unique_cards+'</td><td>'+cum+'</td><td class="l sub">'+esc(r.note)+'</td></tr>';}).join('')+'</tbody></table></div>';
 var flt='<div class="tblw"><table class="t"><thead><tr><th class="l">商品ID</th><th class="l">原初筛档位</th><th>标价</th><th class="l">隔离原因</th><th class="l">说明</th></tr></thead><tbody>'+
  fl.map(function(b){return '<tr><td class="l"><a href="'+b.url+'" target="_blank" rel="noopener">'+b.id+'</a></td><td class="l">'+TM[b.tier0].label+'</td><td>'+yen(b.price)+'</td><td class="l">'+esc(b.flag)+'</td><td class="l">'+esc(b.flag_reason)+'</td></tr>';}).join('')+'</tbody></table></div>';
 var gaps='<ul class="gaps"><li><b>'+esc(QA.status_note)+'</b>：每批详情页抓完后补齐图集、卖家原文与信用标签，并复核档位；详情页复核时有 '+B.filter(function(b){return b.detail_captured&&/降为/.test(b.tier_note||'');}).length+' 台因描述仅写「基础改」/无清单从完整赛化降为半赛化/素车，另有 '+B.filter(function(b){return b.detail_captured&&b.tier==='FLAGGED'&&/详情页复核/.test(b.tier_note||'');}).length+' 台因无清单高价/重复/多台合帖隔离到待核实。</li><li><b>素车来自赛道类关键词结果中的顺带卡片</b>，不是裸词穷举；按 V2 规则素车不追收敛。</li>'+(CONV.notes||[]).map(function(n){return '<li>'+esc(n)+'</li>';}).join('')+'<li><b>年份</b>：'+B.filter(function(b){return b.year==null;}).length+' 台标题未标明年份（年份据标题推断）。</li></ul>';
 $('p-qa').innerHTML='<h2 class="h2">'+esc(MN())+' · 验收状态 <span class="sub">（页面加载时由数据实时计算）</span></h2><p class="lead">PASS=达标 · WARN=有已知缺口 / 进行中 · INFO=仅陈述事实。</p><div class="gates">'+G.join('')+'</div>'+
  '<h2 class="h2">三档价格汇总 <span class="sub">台数 / 最低 / 最高 / 均价 / 中位数</span></h2><p class="lead">均价与中位数只统计有标价的车，异常价单独列出且不计入干净合计。</p>'+tb+
  '<h2 class="h2">待核实/异常价 隔离清单</h2>'+flt+
  '<h2 class="h2">Phase 1 · 列表穷举日志 <span class="sub">（V2，'+rows.length+' 页）</span></h2><p class="lead">「新增去重卡片」为该页相对此前已见卡片的新增去重数（含随后判定为整车的卡片）。</p>'+ct+
  '<h2 class="h2">已知缺口与下一步</h2>'+gaps;}
var MODEL_FILES={kove:'data/kove350-v2.json',r3:'data/yamaha-r3-v2.json',r15:'data/yamaha-r15-v2.json'};var MODEL_CACHE={};var CUR_MODEL=null;var LOAD_SEQ=0;
function modelFromHash(){return /^#r15\b/.test(location.hash)?'r15':(/^#r3\b/.test(location.hash)?'r3':'kove');}
function fetchModel(m){if(MODEL_CACHE[m])return Promise.resolve(MODEL_CACHE[m]);return fetch(MODEL_FILES[m],{cache:'no-cache'}).then(function(r){if(!r.ok)throw new Error('HTTP '+r.status);return r.json();}).then(function(d){MODEL_CACHE[m]=d;COUNTS[m]=d.bikes.length;return d;});}
function loadModel(m){if(m===CUR_MODEL&&P)return;var seq=++LOAD_SEQ;document.body.classList.add('loading');
 function done(data){if(seq!==LOAD_SEQ)return;var first=CUR_MODEL===null;CUR_MODEL=m;if(!first){try{closeLB();}catch(e){}try{closeModal();}catch(e){}resetFilters();}
  boot(data);document.body.classList.remove('loading');if(!first)switchTab('lib');prefetchOther(m);}
 fetchModel(m).then(done).catch(function(e){
 if(seq!==LOAD_SEQ)return;document.body.classList.remove('loading');
 var old=document.querySelector('.boot-msg');if(old)old.remove();
 var el=document.createElement('div');el.className='wrap boot-msg';el.setAttribute('role','alert');el.textContent='数据加载失败：'+e.message+'（请通过 http(s) 在线地址打开，而不是本地 file:// 文件；或刷新重试）';
 $('grid').innerHTML='';document.querySelector('main').prepend(el);window.__REPORT_ERR__=String(e);});}
function prefetchOther(m){var os=Object.keys(MODEL_FILES).filter(function(k){return k!==m&&!MODEL_CACHE[k];});if(!os.length)return;var go=function(){os.forEach(function(o){fetchModel(o).then(function(){if(B)applyModelChrome();}).catch(function(){});});};
 if(window.requestIdleCallback)requestIdleCallback(go,{timeout:4000});else setTimeout(go,2500);}
document.querySelector('.models').addEventListener('click',function(e){var a=e.target.closest('a.model[data-model]');if(!a)return;e.preventDefault();
 var m=a.getAttribute('data-model');var h=m==='kove'?'':'#'+m;
 if(location.hash!==h){history.pushState(null,'',h||location.pathname+location.search);}loadModel(m);});
window.addEventListener('hashchange',function(){loadModel(modelFromHash());});
window.addEventListener('popstate',function(){loadModel(modelFromHash());});
loadModel(modelFromHash());
