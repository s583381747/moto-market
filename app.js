'use strict';
var P,B,IM,QA,CONV,META;
function isR3(){return !!(META&&META.model==='r3');}
function boot(data){P=data;B=P.bikes;IM=P.imgs;QA=P.qa;CONV=P.conv;META=P.meta;applyModelChrome();setup();render();renderQA();window.__REPORT_OK__=true;window.__MODEL__=isR3()?'r3':'kove';}
function applyModelChrome(){var r3=isR3();
 document.title=r3?'雅马哈 R3 · v2 三档行情（Phase 1 列表穷举）':'凯越 350RR / 赫雷兹 · v2 试点三档验收报告';
 $('heroEyebrow').textContent=r3?'Yamaha R3 · Xianyu (goofish) · v2 · 3-Tier Market':'Kove 350RR · Xianyu (goofish) · Pilot v2 · 3-Tier Acceptance';
 $('heroH1').innerHTML=r3?'雅马哈 R3 · 三档行情<small>完整赛化 / 半赛化 / 纯素车 + 异常价隔离 · 每台车真实列表封面 · 赛化/半赛化详情页全量抓取进行中</small>':'凯越 350RR / 赫雷兹 · 三档验收报告<small>完整赛化 / 半赛化 / 纯素车 + 异常价隔离 · 每台车真实图片 · 详情页 DOM 原文</small>';
 var hasScore=B.some(function(b){return b.score_10!=null;});var so=document.querySelector('#sortSel option[value="sc"]');if(so){so.hidden=!hasScore;so.disabled=!hasScore;}
 document.querySelectorAll('.models .model[data-model]').forEach(function(a){var on=a.getAttribute('data-model')===(r3?'r3':'kove');a.classList.toggle('on',on);if(on)a.setAttribute('aria-current','page');else a.removeAttribute('aria-current');});
}
function resetFilters(){S={tier:'ALL',pp:'all',min:null,max:null,year:'all',cond:'all',q:'',sort:'default',hide:true,det:false,shown:60};
 $('pmin').value='';$('pmax').value='';$('condSel').value='all';$('q').value='';$('sortSel').value='default';$('hideFlag').checked=true;$('detOnly').checked=false;}
function $(id){return document.getElementById(id);}
function esc(s){return String(s==null?'':s).replace(/[&<>"']/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c];});}
function imgSrc(i){return i==null?'':IM[i];}
var TIERS=[{k:'FULL_TRACK',label:'完整赛化',cls:'t-full',en:'FULL_TRACK'},{k:'SEMI_TRACK',label:'半赛化',cls:'t-semi',en:'SEMI_TRACK'},{k:'STOCK',label:'纯素车',cls:'t-stock',en:'STOCK'},{k:'FLAGGED',label:'待核实/异常价',cls:'t-flag',en:'FLAGGED'}];
var TM={};TIERS.forEach(function(t,i){TM[t.k]=t;t.ord=i;});
function yen(n){return n==null?'—':'¥'+Math.round(n).toLocaleString('en-US');}
function stats(a){var p=a.map(function(b){return b.price;}).filter(function(x){return x!=null;}).sort(function(x,y){return x-y;});var n=p.length;
 if(!n)return {n:a.length,priced:0};var med=n%2?p[(n-1)/2]:(p[n/2-1]+p[n/2])/2;
 return {n:a.length,priced:n,min:p[0],max:p[n-1],avg:p.reduce(function(s,x){return s+x;},0)/n,med:med};}
var S={tier:'ALL',pp:'all',min:null,max:null,year:'all',cond:'all',q:'',sort:'default',hide:true,det:false,shown:60};
var PRESETS=[['all','不限',null,null],['lt1','< 1万',0,9999],['a','1–1.5万',10000,14999],['b','1.5–2万',15000,19999],['c','2–3万',20000,29999],['d','≥ 3万',30000,null]];
var YEARS=[['all','年份不限'],['2026','2026'],['2025','2025'],['na','年份未标明']];
function detChip(b){if(b.detail_captured)return '<span class="chip ok">✔ 完整抓取 · '+b.gal.length+'图</span>';if(b.detail==='dom')return '<span class="chip ok">✔ DOM原文抓取</span>';if(b.detail==='v1')return '<span class="chip warn">⚠ v1详情记录</span>';return '<span class="chip">仅列表标题，未进详情页</span>';}
function passBase(b){ // every filter except tier
 if(S.det&&b.detail==='list')return false;
 if(S.year!=='all'){if(S.year==='na'){if(b.year!=null)return false;}else if(String(b.year)!==S.year)return false;}
 if(S.cond==='new'&&!b.isnew)return false;if(S.cond==='used'&&b.isnew)return false;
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
function scoreCls(v){return v>=9?'hot':(v>=8?'good':'');}
function scoreBadge(b){return b.score_10!=null?'<span class="bdg score '+scoreCls(b.score_10)+'" title="性价比评分 5+3+2">'+(b.score_10>=9?'🔥 ':'⭐ ')+b.score_10.toFixed(1)+'<small>/10</small></span>':'';}
function filtered(){return B.filter(function(b){return passBase(b)&&passTier(b,S.tier);}).sort(cmp);}
function cardHTML(b){var t=TM[b.tier];var ph;
 if(b.card_img!=null)ph='<img loading="lazy" decoding="async" alt="" src="'+imgSrc(b.card_img)+'">';else ph='<div class="noimg"><b>无图</b><span>该车在 v1 记录中无封面 URL，且未进详情页</span></div>';
 var sub=[b.loc||'地区未知',b.year?b.year+'年款/上牌':'年份未标明'].concat(b.chips.slice(0,3));
 var ch=[detChip(b)];
 if(b.title_fid==='condensed')ch.push('<span class="chip warn">标题为采集摘要</span>');
 if(b.good!=null)ch.push('<span class="chip '+(b.good<95?'bad':'ok')+'">好评率 '+b.good+'%</span>');
 else if(b.credit)ch.push('<span class="chip ok">'+esc(b.credit)+'</span>');
 if(b.credit_badge==='卖家信用较差')ch.push('<span class="chip bad">卖家信用较差</span>');
 if(b.isnew)ch.push('<span class="chip">新车/库存</span>');
 if(b.drop)ch.push('<span class="chip">'+esc(b.drop)+'</span>');
 (b.notes||[]).forEach(function(n){if(n.indexOf('误挂')>=0)ch.push('<span class="chip warn">'+esc(n.replace('闲鱼',''))+'</span>');});
 return '<article class="card '+t.cls+'" tabindex="0" data-id="'+b.id+'"><div class="ph">'+ph+'<span class="bdg tier">'+t.label+'</span>'+
  (b.flag?'<span class="bdg flag">'+esc(b.flag)+'</span>':'')+scoreBadge(b)+
  (b.good!=null&&b.good<95?'<span class="bdg warn">好评率 '+b.good+'%</span>':'')+
  '<span class="bdg cnt">'+(b.gal.length?'📷 '+b.gal.length+' 张':'封面')+'</span></div><div class="cb"><div class="pr num'+(b.price==null?' na':'')+'">'+(b.price==null?'价格未抓取':yen(b.price))+'</div><h3>'+esc(b.title)+'</h3><div class="sub">'+esc(sub.join(' · '))+'</div><div class="chips">'+ch.join('')+'</div></div></article>';}
function render(){
 var list=filtered();var n=list.length;
 $('resTxt').innerHTML='共 <b class="num">'+n+'</b> 台'+(S.hide&&S.tier==='ALL'?'（已隐藏异常/事故/引流价 '+B.filter(function(b){return b.tier==='FLAGGED'&&passBase(b);}).length+' 台）':'');
 var onlyFlag=S.tier==='FLAGGED';var clean=onlyFlag?list:list.filter(function(b){return b.tier!=='FLAGGED';});var st=stats(clean);
 $('resStat').textContent=st.priced?((onlyFlag?'异常价车源（仅供参考，不计入干净统计）':'当前列表(不含异常)')+' 有价 '+st.priced+' 台 · 最低 '+yen(st.min)+' · 均价 '+yen(st.avg)+' · 中位 '+yen(st.med)+' · 最高 '+yen(st.max)):'';
 var shown=list.slice(0,S.shown);
 $('grid').innerHTML=shown.length?shown.map(cardHTML).join(''):'<div class="empty" style="grid-column:1/-1">没有符合条件的车源，试试放宽筛选。</div>';
 var mb=$('moreBtn');if(n>shown.length){mb.style.display='block';mb.textContent='加载更多（已显示 '+shown.length+' / '+n+'）';}else mb.style.display='none';
 renderPills();$('cntLib').textContent=B.length;}
function renderPills(){
 var base=B.filter(passBase);
 var html='<button type="button" class="pill '+(S.tier==='ALL'?'on':'')+'" data-tier="ALL">全部<span class="n">'+base.filter(function(b){return passTier(b,'ALL');}).length+'</span></button>';
 TIERS.forEach(function(t){html+=' <button type="button" class="pill tp '+t.cls+' '+(S.tier===t.k?'on':'')+'" data-tier="'+t.k+'">'+t.label+'<span class="n">'+base.filter(function(b){return b.tier===t.k;}).length+'</span></button>';});
 $('tierPills').innerHTML=html;
 $('pricePills').innerHTML=PRESETS.map(function(p){var on=(p[2]===S.min&&p[3]===S.max);return '<button type="button" class="pill '+(on?'on':'')+'" data-pp="'+p[0]+'">'+p[1]+'</button>';}).join(' ');}
var BOUND=false;
function setup(){
 var yrs=YEARS;if(isR3()){var ys={};B.forEach(function(b){if(b.year!=null)ys[b.year]=1;});yrs=[['all','年份不限']].concat(Object.keys(ys).sort().reverse().map(function(y){return [y,y];})).concat([['na','年份未标明']]);}
 $('yearSel').innerHTML=yrs.map(function(y){return '<option value="'+y[0]+'">'+y[1]+'</option>';}).join('');$('yearSel').value='all';
 if(isR3()){
 $('heroMeta').innerHTML='<span>📅 生成 '+esc(META.generated)+'</span><span>🚲 去重整车 <b class="num">'+B.length+'</b> 台</span><span>🖼️ 封面图 '+QA.n_imgs_embedded+' 张（按需加载）</span><span>🔎 v2 Phase 1 赛道关键词列表穷举</span>';
 $('heroNote').innerHTML='<b>状态：</b>'+esc(QA.status_note)+'。'+'<b>数据口径：</b>167 台为 Phase 1 九组赛道类关键词去重后的整车（已剔除 3 条出租、1 条配件）。其中 <b>'+B.filter(function(b){return b.detail_captured;}).length+'</b> 台已<b>完整抓取详情页</b>（全部缩略图 + 卖家原文 + 信用 + 规格 + 性价比评分），其余为<b>列表卡片级</b>信息（真实封面 + 标价 + 链接，档位为列表标题/封面初筛）；纯素车按 V2 规则只保留卡片级。已知异常低价（¥888 / ¥1,500 / ¥2,340）、占位价、疑似重复、一帖多车、疑似非 R3 共 <b>'+B.filter(function(b){return b.tier==='FLAGGED';}).length+'</b> 台已隔离到「待核实/异常价」，<b>不计入</b>三档干净均价/中位数。';
 } else {
 $('heroMeta').innerHTML='<span>📅 生成 '+esc(META.generated)+'</span><span>🚲 去重车源 <b class="num">'+B.length+'</b> 台</span><span>🖼️ 图片 '+QA.n_imgs_embedded+' 张（按需加载）</span><span>🔎 v2 两阶段扫描 + v1 存档合并</span>';
 $('heroNote').innerHTML='<b>数据口径：</b>赛化/半赛化来自 Phase 1 全别名词 + 排序交叉扫描；纯素车来自 Phase 2 裸词 <code>凯越350RR</code> / <code>凯越350 赫雷兹</code> 的<b>抽样扫描（未穷举，详见「验收标准」页）</b>。每张卡片图为真实列表封面；只有 <b>'+B.filter(function(b){return b.detail==='dom';}).length+'</b> 台为本轮 DOM 原文详情、<b>'+B.filter(function(b){return b.detail==='v1';}).length+'</b> 台为 v1 详情记录（未做 DOM 校验），其余仅列表标题，卡片上均有明确标注。均价/中位数<b>已排除</b>异常价/事故/协议户/引流/重复挂牌。';
 }
 var h='';TIERS.forEach(function(t){var a=B.filter(function(b){return b.tier===t.k;});var s=stats(a);
  h+='<div class="kpi '+t.cls+'" data-kpi="'+t.k+'"><div class="k"><span>'+t.label+'</span><span>'+t.en+'</span></div><div class="v num">'+a.length+'<small>台</small></div><div class="d num">'+(s.priced?(yen(s.min)+' – '+yen(s.max)+'<br>均价 '+yen(s.avg)+' · 中位 '+yen(s.med)+(t.k==='FLAGGED'?'（不计入干净统计）':'')):'无有价车源')+'</div></div>';});
 $('kpis').innerHTML=h;
 if(BOUND)return;BOUND=true;
 $('themeBtn').onclick=function(){var d=document.documentElement;var dark=d.getAttribute('data-theme')==='dark';d.setAttribute('data-theme',dark?'light':'dark');$('themeBtn').textContent=dark?'🌙 深色模式':'☀️ 浅色模式';try{localStorage.setItem('k350v2theme',dark?'light':'dark');}catch(e){}};
 try{if(localStorage.getItem('k350v2theme')==='dark'){document.documentElement.setAttribute('data-theme','dark');$('themeBtn').textContent='☀️ 浅色模式';}}catch(e){}
 document.addEventListener('click',function(e){
  var t=e.target.closest('[data-tier]');if(t){S.tier=t.getAttribute('data-tier');S.shown=60;render();return;}
  var k=e.target.closest('[data-kpi]');if(k){S.tier=k.getAttribute('data-kpi');S.shown=60;switchTab('lib');render();return;}
  var p=e.target.closest('[data-pp]');if(p){var id=p.getAttribute('data-pp');PRESETS.forEach(function(x){if(x[0]===id){S.min=x[2];S.max=x[3];$('pmin').value=x[2]==null?'':x[2];$('pmax').value=x[3]==null?'':x[3];}});S.shown=60;render();return;}
  var c=e.target.closest('.card');if(c){openModal(c.getAttribute('data-id'));return;}
  var tb=e.target.closest('.tab');if(tb){switchTab(tb.getAttribute('data-tab'));return;}
 });
 document.addEventListener('keydown',function(e){
  if(e.key==='Enter'&&e.target.classList&&e.target.classList.contains('card'))openModal(e.target.getAttribute('data-id'));
  if(LB.on){if(e.key==='Escape')closeLB();if(e.key==='ArrowLeft')lbStep(-1);if(e.key==='ArrowRight')lbStep(1);return;}
  if($('modal').classList.contains('on')){if(e.key==='Escape')closeModal();if(e.key==='ArrowLeft')gStep(-1);if(e.key==='ArrowRight')gStep(1);}});
 function num(v){return v===''||v==null?null:Number(v);}
 $('pmin').oninput=function(){S.min=num(this.value);S.shown=60;render();};$('pmax').oninput=function(){S.max=num(this.value);S.shown=60;render();};
 $('yearSel').onchange=function(){S.year=this.value;S.shown=60;render();};$('condSel').onchange=function(){S.cond=this.value;S.shown=60;render();};
 $('q').oninput=function(){S.q=this.value.trim();S.shown=60;render();};$('sortSel').onchange=function(){S.sort=this.value;render();};
 $('hideFlag').onchange=function(){S.hide=this.checked;S.shown=60;render();};$('detOnly').onchange=function(){S.det=this.checked;S.shown=60;render();};
 $('moreBtn').onclick=function(){S.shown+=60;render();};
 $('resetBtn').onclick=function(){resetFilters();$('yearSel').value='all';render();};
 $('modal').addEventListener('click',function(e){if(e.target===$('modal'))closeModal();});
 $('lb').addEventListener('click',function(e){if(e.target===$('lb'))closeLB();});
 $('lbx').onclick=closeLB;$('lbp').onclick=function(e){e.stopPropagation();lbStep(-1);};$('lbn').onclick=function(e){e.stopPropagation();lbStep(1);};
}
function switchTab(t){document.querySelectorAll('.tab').forEach(function(x){x.classList.toggle('on',x.getAttribute('data-tab')===t);});$('p-lib').classList.toggle('on',t==='lib');$('p-qa').classList.toggle('on',t==='qa');window.scrollTo({top:0});}
/* ---------- modal ---------- */
var G={b:null,list:[],i:0};var LB={on:false};
function bikeById(id){for(var i=0;i<B.length;i++)if(B[i].id===id)return B[i];return null;}
function kv(rows){return '<table class="spec">'+rows.map(function(r){return '<tr><td>'+esc(r[0])+'</td><td>'+r[1]+'</td></tr>';}).join('')+'</table>';}
function scoreBlock(b){if(b.score_10==null)return '';var d=b.score_breakdown;function bar(l,v,m){return '<div class="sbar"><span class="sl">'+l+'</span><span class="sv num">'+v.toFixed(1)+' / '+m+'</span><span class="sbt"><i style="width:'+Math.round(100*v/m)+'%"></i></span></div>';}
 return '<div class="blk score-blk"><h4>性价比评分（5 + 3 + 2）'+(b.score_10>=9?'<span class="chip bad">🔥 ≥ 9 分高性价比</span>':'')+'</h4><div class="sbig '+scoreCls(b.score_10)+' num">'+b.score_10.toFixed(1)+'<small> / 10</small></div>'+
 bar('改装件性价比',d.mods,d.mods_max)+bar('车况与成色',d.cond,d.cond_max)+bar('距苏州距离',d.dist,d.dist_max)+(d.suspension?'<div class="sub" style="margin-top:6px"><b>避震：</b><span class="chip '+(d.suspension==='none'?'bad':(d.suspension==='partial'?'warn':'ok'))+'">'+esc(d.suspension_note||'')+'</span>'+(d.mods_capped?' 改装分已按 R3 避震规则封顶（原始 '+d.mods_raw.toFixed(1)+' → '+d.mods.toFixed(1)+'）':'')+'</div>':'')+
 '<div class="sub" style="margin-top:6px">'+esc(d.reason)+'</div><div class="sub">估算：改件新价约 '+(d.est_mod_value!=null?yen(d.est_mod_value):'—')+' ÷ 超出素车参考价（'+yen(d.base_price)+'）部分 '+yen(Math.max(d.premium,1000))+' = '+d.ratio+' 倍。评分为人工估算，仅供参考。</div></div>';}
function openModal(id){var b=bikeById(id);if(!b)return;G.b=b;G.list=b.gal.length?b.gal:(b.card_img!=null?[b.card_img]:[]);G.i=0;
 var t=TM[b.tier];var al=[];
 if(b.flag)al.push('<div class="alert flag">🚩 已隔离（'+esc(b.flag)+'）：'+esc(b.flag_reason)+'　· 原始归类: '+TM[b.tier0].label+'；不计入干净均价/中位数。</div>');
 if(b.good!=null&&b.good<95)al.push('<div class="alert bad">⚠ 卖家好评率仅 '+b.good+'%（&lt; 95%），下单前请重点核实实物与卖家。</div>');
 if(/电动车/.test(b.title)||(b.notes||[]).some(function(n){return /电动车|电瓶|沙滩|玩具|轮胎/.test(n);}))al.push('<div class="alert warn">⚠ 该帖被卖家挂在非摩托车分类（如「电动车」类目），闲鱼默认摩托分类搜索可能搜不到；需核实确为'+(isR3()?'雅马哈 R3':'凯越 350RR')+' 实车。</div>');
 if(b.detail==='v1')al.push('<div class="alert warn">⚠ <b>v1详情记录</b>：本车详情来自 v1 采集，图数（'+b.captured+' 张）未与页面左侧缩略图数核对，正文/规格未经 DOM innerText 校验，可能缺图或有改写；建议用新流程重抓。</div>');
 if(b.detail==='list')al.push('<div class="alert warn">ℹ <b>仅列表标题，未进详情页</b>：下方只有列表卡片信息'+(b.card_img!=null?'与封面图':'（该车无任何图片）')+'，没有卖家描述原文、完整图集与规格表。</div>');
 if(b.title_fid==='condensed')al.push('<div class="alert warn">ℹ 本车标题取自采集日志的摘要版，非列表卡片原文，可能有缩写。</div>');
 if(b.credit_badge==='卖家信用较差')al.push('<div class="alert bad">⚠ 详情页「卖家信用较差」徽章'+(b.good!=null?'（好评率 '+b.good+'%）':'')+'，下单前请重点核实实物与卖家。</div>');
 if(b.tier_note&&b.detail_captured&&/降为/.test(b.tier_note))al.push('<div class="alert warn">ℹ 档位复核：'+esc(b.tier_note)+'（列表初筛原为 '+TM[b.tier0].label+'）。</div>');
 if(b.detail_captured&&b.credit_badge!=null)al.push('<div class="alert ok">✔ 详情页完整采集：缩略图 '+b.thumb_count+' 张 = 已抓 '+b.captured+' 张；卖家信用徽章：'+esc(b.credit_badge)+'。</div>');
 if(b.detail==='dom'&&!b.detail_captured&&b.credit_badge==null)al.push('<div class="alert ok">✔ 详情页完整采集：缩略图 '+b.thumb_count+' 张 = 已抓 '+b.captured+' 张；「卖家信用」徽章：详情页未渲染（'+(b.good!=null?'已记录好评率 '+b.good+'%':'该卖家无好评率展示（成交少）')+'）。</div>');
 var scoreBlk=scoreBlock(b);var desc='';
 if(b.detail==='dom')desc='<div class="blk"><h4>卖家描述<span class="chip ok">DOM原文抓取（innerText，原文未改写）</span></h4><pre class="desc">'+esc(b.desc)+'</pre></div>';
 else if(b.detail==='v1')desc='<div class="blk"><h4>卖家描述<span class="chip warn">v1详情记录（非本轮 DOM 校验）</span></h4><pre class="desc">'+esc(b.desc)+'</pre></div>';
 else desc='<div class="blk"><h4>卖家描述<span class="chip">仅列表标题，未进详情页</span></h4><div class="sub">无描述原文。列表标题：'+esc(b.title)+'</div></div>';
 var sel='';
 if(b.detail==='dom'||b.detail==='v1'){var g=b.good;
  var chips=(b.seller_meta||'').split(' | ').filter(Boolean).map(function(x){return '<span class="chip">'+esc(x)+'</span>';}).join(' ');
  sel='<div class="blk"><h4>卖家 / 信用</h4><div>'+esc(b.seller)+'</div><div class="chips" style="padding-top:6px">'+chips+(g!=null?' <span class="good '+(g<95?'bad':'ok')+'">好评率 '+g+'%</span>':'<span class="chip">未展示好评率</span>')+(b.credit?' <span class="chip ok">列表标签：'+esc(b.credit)+'</span>':'')+(b.credit_badge_img?' <img class="cbadge" alt="'+esc(b.credit_badge)+'" src="'+b.credit_badge_img+'">':'')+'</div>'+
   '<div class="sub" style="margin-top:4px">'+(b.views!=null?'想要 '+b.wanted+' · 浏览 '+b.views:(b.wanted_views?esc(b.wanted_views):''))+'</div></div>';}
 else sel='<div class="blk"><h4>卖家 / 信用</h4><div>'+(b.credit?'<span class="chip ok">列表标签：'+esc(b.credit)+'</span>':'<span class="chip">列表未显示信用标签</span>')+' <span class="sub">未进详情页，无好评率 / 卖家资料</span></div></div>';
 var rows=[];
 if(b.detail==='dom'){Object.keys(b.specs).forEach(function(k){rows.push([k,esc(b.specs[k])]);});}
 else if(b.detail==='v1'){Object.keys(b.specs).forEach(function(k){rows.push([k,esc(b.specs[k])]);});}
 else{rows.push(['地区（列表）',esc(b.loc||'未知')]);if(b.chips.length)rows.push(['列表标签（排量/类型/里程）',esc(b.chips.join(' / '))]);else if(b.cpv)rows.push(['列表标签',esc(b.cpv)]);if(b.wanted!=null)rows.push(['想要人数（列表）',b.wanted]);if(b.drop)rows.push(['降价（列表）',esc(b.drop)]);}
 rows.push(['推断年份',b.year?b.year+'（据标题/规格推断）':'未标明']);
 rows.push(['档位判定依据',esc(b.flag?'异常隔离：'+b.flag_reason:b.why)]);
 rows.push(['来源关键词',esc(b.queries.join(' / ')||'v1 存档')]);rows.push(['来源阶段',esc(b.src.join(' + '))]);
 if((b.notes||[]).length)rows.push(['采集备注',esc(b.notes.join('；'))]);
 var h='<button class="mclose" id="mclose" type="button" aria-label="关闭">✕</button><div class="mleft"><div class="mainimg" id="mainimg"><img id="mimg" alt="">'+(G.list.length>1?'<button class="nav l" id="gprev" type="button">‹</button><button class="nav r" id="gnext" type="button">›</button>':'')+'<span class="cnt2" id="mcnt"></span></div><div class="thumbs" id="thumbs"></div><div class="sub">'+(b.gal.length?(b.detail==='dom'?'完整图集 '+b.gal.length+' 张（= 页面缩略图 '+b.thumb_count+' 张）':'v1 图集 '+b.gal.length+' 张（未与页面缩略图数核对）')+' · 点击大图全屏':'仅列表封面（未进详情页，非完整图集）· 点击大图全屏')+'</div></div>'+
  '<div class="mright"><div class="chips" style="padding:0"><span class="chip" style="background:var(--c);color:#fff;border:0">'+t.label+'</span>'+detChip(b)+'<span class="chip">ID '+b.id+'</span></div>'+
  '<div class="mpr num">'+(b.price==null?'价格未抓取':yen(b.price))+(b.detail==='dom'&&b.price_text?' <span class="sub">'+esc(b.price_text)+'</span>':'')+'</div><h2>'+esc(b.title)+'</h2>'+al.join('')+scoreBlk+desc+sel+
  '<div class="blk"><h4>规格 / 字段</h4>'+kv(rows)+'</div><div class="linkrow"><a class="btn" href="'+b.url+'" target="_blank" rel="noopener">在闲鱼打开原帖 ↗</a> <span class="sub">'+b.url+'</span></div></div>';
 var mb=$('mbox');mb.className='mbox '+t.cls;mb.innerHTML=h;$('modal').classList.add('on');document.body.style.overflow='hidden';$('modal').scrollTop=0;
 $('mclose').onclick=closeModal;$('mainimg').onclick=function(e){if(e.target.classList.contains('nav'))return;openLB();};
 if($('gprev')){$('gprev').onclick=function(e){e.stopPropagation();gStep(-1);};$('gnext').onclick=function(e){e.stopPropagation();gStep(1);};}
 $('thumbs').innerHTML=G.list.map(function(ix,k){return '<img data-k="'+k+'" alt="" src="'+imgSrc(ix)+'">';}).join('');
 $('thumbs').onclick=function(e){var k=e.target.getAttribute&&e.target.getAttribute('data-k');if(k!=null){G.i=Number(k);gShow();}};
 gShow();}
function gShow(){var n=G.list.length;if(!n){$('mimg').removeAttribute('src');$('mcnt').textContent='0 / 0 · 无图';return;}
 $('mimg').src=imgSrc(G.list[G.i]);$('mcnt').textContent=(G.i+1)+' / '+n;
 document.querySelectorAll('#thumbs img').forEach(function(im,k){im.classList.toggle('on',k===G.i);});
 var on=document.querySelector('#thumbs img.on');if(on&&on.scrollIntoView)on.scrollIntoView({block:'nearest',inline:'center'});}
function gStep(d){var n=G.list.length;if(n<2)return;G.i=(G.i+d+n)%n;gShow();if(LB.on)lbShow();}
function closeModal(){$('modal').classList.remove('on');document.body.style.overflow='';}
function openLB(){if(!G.list.length)return;LB.on=true;$('lb').classList.add('on');lbShow();}
function lbShow(){$('lbimg').src=imgSrc(G.list[G.i]);$('lbc').textContent=(G.i+1)+' / '+G.list.length;}
function lbStep(d){gStep(d);lbShow();}
function closeLB(){LB.on=false;$('lb').classList.remove('on');}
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
 G.push('<div class="alert warn" style="grid-column:1/-1;margin:0 0 4px"><b>状态：</b>'+esc(QA.status_note)+'。其余车源为列表卡片级（真实封面 + 标价 + 链接）；BFS 新商品 ID 尚未入库，不在 167 台内。</div>');
 G.push(gate('Phase 1 列表穷举（去重整车）',B.length+' 台','Phase 1 共记录 '+((META.phase1_categories&&Object.keys(META.phase1_categories).reduce(function(s,k){return s+META.phase1_categories[k];},0))||171)+' 个去重卡片，其中整车 R3 '+B.length+' 台；剔除出租 '+QA.excluded_non_whole.rental.length+' 条、配件 '+QA.excluded_non_whole.excluded.length+' 条。','pass'));
 G.push(gate('列表封面图覆盖率',coverOk+' / '+B.length,(100*coverOk/B.length).toFixed(1)+'% 的整车已下载真实列表封面并转为 JPEG（HTTP 200、非空、Pillow 可打开）。',coverOk===B.length?'pass':'fail'));
 G.push(gate('去重校验（按商品 ID）',uniq+' / '+B.length,'新旧车判定以商品 ID 为唯一真源；本页无重复 ID。',uniq===B.length?'pass':'fail'));
 var dc=B.filter(function(b){return b.detail_captured;});var okg=dc.filter(function(b){return b.gal.length===b.thumb_count&&b.captured===b.thumb_count&&b.desc&&b.desc.length>0;}).length;var nGal=dc.reduce(function(s,b){return s+b.gal.length;},0);var dn=dc.length;
 var scored=B.filter(function(b){return b.score_10!=null;});
 G.push(gate('赛化/半赛化详情页全量抓取',dn+' / '+need.length+' 台','需进详情页的车（完整赛化 + 半赛化，含其中被隔离到异常价的）共 '+need.length+' 台。<b>正在分批进行中</b>：Batch 1–2（59 台初筛完整赛化）已入库，其余 '+(need.length-dn)+' 台待抓；每台须 100% 抓齐左侧全部缩略图、卖家描述 DOM 原文与卖家信用标签。',dn===need.length?'pass':'warn'));
 G.push(gate('Batch 1–2 详情完整性（缩略图数 = 已抓 = 本地图集）',okg+' / '+dn,'共 '+nGal+' 张图集图片全部下载为本地 JPEG（HTTP 200 + 可打开）；卖家描述为 DOM innerText 原文、规格键值对与卖家信用标签/资料一并入库。',okg===dn?'pass':'fail'));
 G.push(gate('BFS 推荐区收割（详情页「为你推荐」）',QA.bfs_new_ids+' 个新 ID','从已抓详情页同页 DOM 解析邻居节点共 '+QA.bfs_total_ids+' 个，其中不在 Phase 1 的 167+4 个卡片内的新商品 ID '+QA.bfs_new_ids+' 个；尚未分类，不计入本页台数。','info'));
 G.push(gate('性价比评分（5 + 3 + 2 人工估算）',scored.length+' 台已评分','<b>R3 避震必改规则</b>：原厂避震未改的车改装分封顶 2.5/5、仅单端升级封顶 4/5（无避震 '+scored.filter(function(b){return b.score_breakdown&&b.score_breakdown.suspension==='none';}).length+' 台、单端 '+scored.filter(function(b){return b.score_breakdown&&b.score_breakdown.suspension==='partial';}).length+' 台、前后齐全 '+scored.filter(function(b){return b.score_breakdown&&b.score_breakdown.suspension==='full';}).length+' 台）。改装件性价比 5 分（新价÷超出素车参考价）+ 车况成色 3 分（描述/照片/卖家信用）+ 距苏州距离 2 分；≥9 分高亮推送。当前已评分最高 '+Math.max.apply(null,scored.map(function(b){return b.score_10;})).toFixed(1)+' 分，≥9 分 '+scored.filter(function(b){return b.score_10>=9;}).length+' 台。','info'));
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
 var gaps='<ul class="gaps"><li><b>'+esc(QA.status_note)+'</b>：每批详情页抓完后补齐图集、卖家原文与信用标签，并复核档位；Batch 1–2 复核时有 '+B.filter(function(b){return b.detail_captured&&/降为/.test(b.tier_note||'');}).length+' 台因描述仅写「基础改」/无清单从完整赛化降为半赛化/素车，另有 '+B.filter(function(b){return b.detail_captured&&b.tier==='FLAGGED'&&/详情页复核/.test(b.tier_note||'');}).length+' 台因无清单高价/重复/多台合帖隔离到待核实。</li><li><b>素车来自赛道类关键词结果中的顺带卡片</b>，不是裸词穷举；按 V2 规则素车不追收敛。</li>'+(CONV.notes||[]).map(function(n){return '<li>'+esc(n)+'</li>';}).join('')+'<li><b>年份</b>：'+B.filter(function(b){return b.year==null;}).length+' 台标题未标明年份（年份据标题推断）。</li></ul>';
 $('p-qa').innerHTML='<h2 class="h2">雅马哈 R3 · 验收状态 <span class="sub">（页面加载时由数据实时计算）</span></h2><p class="lead">PASS=达标 · WARN=有已知缺口 / 进行中 · INFO=仅陈述事实。</p><div class="gates">'+G.join('')+'</div>'+
  '<h2 class="h2">三档价格汇总 <span class="sub">台数 / 最低 / 最高 / 均价 / 中位数</span></h2><p class="lead">均价与中位数只统计有标价的车，异常价单独列出且不计入干净合计。</p>'+tb+
  '<h2 class="h2">待核实/异常价 隔离清单</h2>'+flt+
  '<h2 class="h2">Phase 1 · 列表穷举日志 <span class="sub">（V2，'+rows.length+' 页）</span></h2><p class="lead">「新增去重卡片」为该页相对此前已见卡片的新增去重数（含随后判定为整车的卡片）。</p>'+ct+
  '<h2 class="h2">已知缺口与下一步</h2>'+gaps;}
var MODEL_FILES={kove:'data/kove350-v2.json',r3:'data/yamaha-r3-v2.json'};var MODEL_CACHE={};var CUR_MODEL=null;var LOAD_SEQ=0;
function modelFromHash(){return /^#r3\b/.test(location.hash)?'r3':'kove';}
function loadModel(m){if(m===CUR_MODEL&&P)return;var seq=++LOAD_SEQ;
 function done(data){if(seq!==LOAD_SEQ)return;var first=CUR_MODEL===null;CUR_MODEL=m;if(!first){try{closeModal();}catch(e){}try{closeLB();}catch(e){}resetFilters();}
  boot(data);if(!first)switchTab('lib');}
 if(MODEL_CACHE[m]){done(MODEL_CACHE[m]);return;}
 fetch(MODEL_FILES[m],{cache:'no-cache'}).then(function(r){if(!r.ok)throw new Error('HTTP '+r.status);return r.json();}).then(function(d){MODEL_CACHE[m]=d;done(d);}).catch(function(e){
 if(seq!==LOAD_SEQ)return;
 var old=document.querySelector('.boot-msg');if(old)old.remove();
 var el=document.createElement('div');el.className='wrap boot-msg';el.textContent='数据加载失败：'+e.message+'（请通过 http(s) 在线地址打开，而不是本地 file:// 文件）';
 document.querySelector('main').appendChild(el);window.__REPORT_ERR__=String(e);});}
document.querySelector('.models').addEventListener('click',function(e){var a=e.target.closest('a.model[data-model]');if(!a)return;e.preventDefault();
 var m=a.getAttribute('data-model');var h=m==='r3'?'#r3':'';
 if(location.hash!==h){history.pushState(null,'',h||location.pathname+location.search);}loadModel(m);});
window.addEventListener('hashchange',function(){loadModel(modelFromHash());});
window.addEventListener('popstate',function(){loadModel(modelFromHash());});
loadModel(modelFromHash());
