'use strict';
/* moto-market · 本地社交层：我的打分（看过 / 没看过）· 想要（我的关注）· 本地 localStorage 持久化
   Loaded before app.js (exposes window.MM). Everything is keyed by Xianyu item id, so it survives data re-scrapes.
   Storage: localStorage["moto_market_user_state_v1"] = {version:1, items:{[id]:{rating,wanted,rated_at,wanted_at,updated_at,snap}}} */
var MM=(function(){
var KEY='moto_market_user_state_v1';
var MODELS=['kove','r3','r15','gpr250r'];
var LABEL={kove:'凯越 350RR',r3:'雅马哈 R3',r15:'雅马哈 R15',gpr250r:'阿普利亚 GPR250R'};
var SHORT={kove:'凯越 350RR',r3:'R3',r15:'R15',gpr250r:'GPR250R'};
var memOnly=false,warned=false,lastBrowse='';
function now(){return Date.now();}
function blank(){return {version:1,items:{}};}
function validId(id){return typeof id==='string'&&/^\d{6,20}$/.test(id);}
function ts(v){return (typeof v==='number'&&isFinite(v)&&v>0)?v:null;}
function normItem(raw){
 if(!raw||typeof raw!=='object')return null;
 var r=raw.rating;r=(typeof r==='number'&&isFinite(r))?Math.round(r):null;if(r!=null&&(r<1||r>10))r=null;
 var w=raw.wanted===true;if(r==null&&!w)return null;
 var upd=ts(raw.updated_at)||now();
 var it={rating:r,wanted:w,rated_at:r!=null?(ts(raw.rated_at)||upd):null,wanted_at:w?(ts(raw.wanted_at)||upd):null,updated_at:upd};
 var s=raw.snap;if(s&&typeof s==='object'){it.snap={t:typeof s.t==='string'?s.t.slice(0,120):'',p:(typeof s.p==='number'&&isFinite(s.p))?s.p:null,m:MODELS.indexOf(s.m)>=0?s.m:null};}
 return it;}
function normState(raw){
 if(!raw||typeof raw!=='object'||raw.version!==1||!raw.items||typeof raw.items!=='object'||Array.isArray(raw.items))return null;
 var o=blank();Object.keys(raw.items).forEach(function(id){if(!validId(id))return;var it=normItem(raw.items[id]);if(it)o.items[id]=it;});return o;}
function load(){try{var s=localStorage.getItem(KEY);if(!s)return blank();return normState(JSON.parse(s))||blank();}catch(e){return blank();}}
var U=load();
function save(){try{localStorage.setItem(KEY,JSON.stringify(U));memOnly=false;return true;}
 catch(e){memOnly=true;if(!warned){warned=true;toast('浏览器禁止了本地存储：打分和关注只在本次打开期间有效');}return false;}}
function rating(id){var i=U.items[id];return i&&i.rating!=null?i.rating:null;}
function wanted(id){var i=U.items[id];return !!(i&&i.wanted);}
function wantCount(){var n=0;for(var k in U.items)if(U.items[k].wanted)n++;return n;}

/* ---------- lookup across all three models (cached by app.js fetchModel) ---------- */
var IDX={};
function idxOf(m){var d=MODEL_CACHE[m];if(!d)return null;if(IDX[m]&&IDX[m].d===d)return IDX[m].map;var mp={};d.bikes.forEach(function(b){mp[b.id]=b;});IDX[m]={d:d,map:mp};return mp;}
function lookup(id){var order=[];if(CUR_MODEL)order.push(CUR_MODEL);MODELS.forEach(function(m){if(order.indexOf(m)<0)order.push(m);});
 for(var i=0;i<order.length;i++){var mp=idxOf(order[i]);if(mp&&mp[id])return {b:mp[id],model:order[i],data:MODEL_CACHE[order[i]]};}return null;}

/* ---------- mutations ---------- */
function mutate(id,fn,msg,withUndo){
 var prev=U.items[id]?JSON.parse(JSON.stringify(U.items[id])):null;
 var it=U.items[id]||(U.items[id]={rating:null,wanted:false,rated_at:null,wanted_at:null,updated_at:now()});
 fn(it);it.updated_at=now();
 var h=lookup(id);if(h)it.snap={t:h.b.title.slice(0,120),p:h.b.price==null?null:h.b.price,m:h.model};
 if(it.rating==null&&!it.wanted)delete U.items[id];
 save();changed(id);
 toast(msg(),withUndo?{undo:function(){if(prev)U.items[id]=prev;else delete U.items[id];save();changed(id);toast('已撤销');}}:null);}
function setRating(id,n){mutate(id,function(it){it.rating=n;it.rated_at=now();},function(){return '已打 '+n+' 分 · 已标为「已看」';},false);}
function clearRating(id){mutate(id,function(it){it.rating=null;it.rated_at=null;},function(){return '已清除评分 · 回到「未看」';},true);}
function setWant(id,on){mutate(id,function(it){it.wanted=on;it.wanted_at=on?now():null;},function(){return on?'已加入「我的关注」· 共 '+wantCount()+' 台':'已移出「我的关注」';},!on);}

/* ---------- markup builders ---------- */
function wantBtn(id,title,fresh){var w=wanted(id);var t=String(title||'').slice(0,28);
 return '<button type="button" class="wbtn'+(w?' on':'')+(w&&fresh?' just':'')+'" data-act="want" aria-pressed="'+w+'" aria-label="'+(w?'已想要，点击取消：':'想要：')+esc(t)+'" title="'+(w?'已在「我的关注」，点击移出':'加入「我的关注」')+'">'+IC.heart+'<span>'+(w?'已想要':'想要')+'</span></button>';}
function actHTML(id){var r=rating(id);
 if(r!=null)return '<button type="button" class="rbtn mine" data-act="rate" aria-haspopup="dialog" aria-expanded="false" aria-label="我的评分 '+r+' 分，点击修改" title="修改我的打分">'+IC.star+'<span class="rl">我评</span><b class="num">'+r+'</b><span class="ru">分</span></button><span class="vs seen">'+IC.eye+'已看</span>';
 return '<button type="button" class="rbtn" data-act="rate" aria-haspopup="dialog" aria-expanded="false" aria-label="给这台车打分（1 到 10 分）" title="打分 1–10，打完自动标为已看">'+IC.star+'<span>打分</span></button><span class="vs">'+IC.eyeoff+'未看</span>';}
function patchCards(id,fresh){
 document.querySelectorAll('.card[data-id="'+id+'"],.card[data-oid="'+id+'"]').forEach(function(c){
  var ae=document.activeElement,act=ae&&c.contains(ae)?ae.getAttribute('data-act'):null;
  var title=(c.querySelector('.title')||{}).textContent||'';
  var wb=c.querySelector('.wbtn');if(wb){var d=document.createElement('div');d.innerHTML=wantBtn(id,title,fresh);wb.replaceWith(d.firstChild);}
  var ca=c.querySelector('.cact');if(ca)ca.innerHTML=actHTML(id);
  if(act){var f=c.querySelector('[data-act="'+act+'"]');if(f)f.focus({preventScroll:true});}});}
function mineInner(id){var r=rating(id),w=wanted(id),nums='';
 for(var n=1;n<=10;n++)nums+='<button type="button" class="rn num'+(r===n?' on':'')+'" data-n="'+n+'" aria-pressed="'+(r===n)+'" aria-label="打 '+n+' 分">'+n+'</button>';
 return '<div class="mine-h"><h4>我的打分'+(r!=null?'<span class="vs seen">'+IC.eye+'已看</span>':'<span class="vs">'+IC.eyeoff+'未看</span>')+'</h4>'+wantBtn(id,(G&&G.b?G.b.title:''),false).replace('data-act="want"','data-act="want" data-in="modal"')+'</div>'+
  '<div class="rbar" role="group" aria-label="我的打分，1 到 10 分">'+nums+'</div>'+
  '<div class="mine-f"><span class="fine">'+(r!=null?'我评 <b class="num">'+r+'</b> 分 · 与「性价比评分」(AI) 互不影响':'点数字打分，自动标为「已看」。这是你自己的评分，和系统「AI 性价比分」无关')+'</span>'+(r!=null?'<button type="button" class="linkbtn" data-act="clear">清除评分</button>':'')+'</div>';}
function syncMine(){var el=document.getElementById('mine');if(!el||!G||!G.b)return;var ae=document.activeElement,key=null;
 if(ae&&el.contains(ae))key=ae.getAttribute('data-n')?'[data-n="'+ae.getAttribute('data-n')+'"]':(ae.getAttribute('data-act')?'[data-act="'+ae.getAttribute('data-act')+'"]':null);
 el.innerHTML=mineInner(G.b.id);if(key){var f=el.querySelector(key)||el.querySelector('.wbtn');if(f)f.focus({preventScroll:true});}}

/* ---------- toast ---------- */
var tt;
function toast(msg,o){var t=document.getElementById('toast');if(!t)return;clearTimeout(tt);
 t.innerHTML='<span class="t-msg">'+esc(msg)+'</span>'+(o&&o.undo?'<button type="button" class="t-undo">撤销</button>':'');
 var u=t.querySelector('.t-undo');if(u)u.onclick=function(){clearTimeout(tt);t.classList.remove('on');o.undo();};
 t.classList.add('on');tt=setTimeout(function(){t.classList.remove('on');},o&&o.undo?6500:2800);}

/* ---------- 1–10 quick picker (popover on desktop, bottom sheet on phones) ---------- */
var RP={open:false,id:null,anchor:null};
function isSheet(){return window.matchMedia&&window.matchMedia('(max-width:600px)').matches;}
function openRate(id,anchor){
 if(RP.open&&RP.anchor===anchor){closeRate(true);return;}
 closeRate(false);
 var r=rating(id),pop=document.getElementById('ratepop'),bd=document.getElementById('rpback'),nums='';
 for(var n=1;n<=10;n++)nums+='<button type="button" class="rp-n num'+(r===n?' on':'')+'" data-n="'+n+'" aria-pressed="'+(r===n)+'" aria-label="'+n+' 分">'+n+'</button>';
 pop.innerHTML='<div class="rp-h"><b>我的打分</b><span>打完自动标为「已看」</span></div><div class="rp-grid" role="group" aria-label="选择 1 到 10 分">'+nums+'</div>'+
  '<div class="rp-f"><span class="rp-sc"><i>1 不考虑</i><i>10 就它了</i></span>'+(r!=null?'<button type="button" class="linkbtn" data-clear="1">清除评分</button>':'')+'</div>';
 var sheet=isSheet();pop.classList.toggle('sheet',sheet);bd.hidden=!sheet;pop.hidden=false;
 RP={open:true,id:id,anchor:anchor};place();anchor.setAttribute('aria-expanded','true');
 var f=pop.querySelector('.rp-n.on')||pop.querySelector('.rp-n');if(f)f.focus({preventScroll:true});}
function place(){var pop=document.getElementById('ratepop'),a=RP.anchor;if(!a||!RP.open)return;
 if(isSheet()){pop.style.left='';pop.style.top='';return;}
 var r=a.getBoundingClientRect();if(r.bottom<0||r.top>window.innerHeight){closeRate(false);return;}
 var pw=pop.offsetWidth,ph=pop.offsetHeight,left=Math.min(Math.max(8,r.left),window.innerWidth-pw-8),top=r.bottom+8;
 if(top+ph>window.innerHeight-8)top=Math.max(8,r.top-ph-8);pop.style.left=left+'px';pop.style.top=top+'px';}
function closeRate(restore){if(!RP.open)return;var pop=document.getElementById('ratepop');pop.hidden=true;document.getElementById('rpback').hidden=true;
 var a=RP.anchor;RP={open:false,id:null,anchor:null};if(a){a.setAttribute('aria-expanded','false');if(restore&&document.body.contains(a))a.focus({preventScroll:true});}}
function pick(n){var id=RP.id;closeRate(false);setRating(id,n);focusAct(id,'rate');}
function focusAct(id,act){var c=document.querySelector('.card[data-id="'+id+'"] [data-act="'+act+'"]');if(c)c.focus({preventScroll:true});}

/* ---------- list refresh after a change ---------- */
function userFiltering(){return S.seen!=='all'||S.want!=='all'||S.mine!=='all'||S.sort==='my_d'||S.sort==='my_a';}
function navCount(){var n=wantCount(),c=document.getElementById('wcount'),a=document.getElementById('watchNav');if(c)c.textContent=n;
 if(a){a.classList.toggle('has',n>0);a.setAttribute('aria-label','我的关注，共 '+n+' 台');}}
function changed(id){navCount();
 if(MO&&MO.on&&G&&G.b&&G.b.id===id)syncMine();
 if(VIEW==='watch'){
  if(wanted(id)&&W.rate==='all'&&W.sort!=='my_d'&&W.sort!=='my_a'&&document.querySelector('#wGrid .card[data-id="'+id+'"],#wGrid .card[data-oid="'+id+'"]')){patchCards(id,true);renderWatchHead();}else renderWatch();
 }else if(B){
  if(userFiltering())render();else{patchCards(id,true);renderBar();}
 }}

/* ---------- browse: 「我的」filter bar ---------- */
var SEEN=[['all','全部'],['unseen','未看'],['seen','已看']],WANT=[['all','全部'],['want','想要']],BAND=[['all','全部'],['ge8','≥ 8 分'],['mid','6–7 分'],['lt6','< 6 分']];
function pass(b){if(S.seen==='all'&&S.want==='all'&&S.mine==='all')return true;
 var it=U.items[b.id],r=it&&it.rating!=null?it.rating:null,w=!!(it&&it.wanted);
 if(S.seen==='seen'&&r==null)return false;if(S.seen==='unseen'&&r!=null)return false;if(S.want==='want'&&!w)return false;
 if(S.mine!=='all'){if(r==null)return false;if(S.mine==='ge8'&&r<8)return false;if(S.mine==='mid'&&(r<6||r>7))return false;if(S.mine==='lt6'&&r>=6)return false;}
 return true;}
function cmpMine(a,b,asc){var ra=rating(a.id),rb=rating(b.id);if(ra==null&&rb==null)return 0;if(ra==null)return 1;if(rb==null)return -1;return asc?ra-rb:rb-ra;}
function myNext(key,val){var n={seen:S.seen,want:S.want,mine:S.mine};n[key]=val;
 if(key==='mine'&&val!=='all'&&n.seen==='unseen')n.seen='seen';if(key==='seen'&&val==='unseen')n.mine='all';return n;}
function countFor(n){var sv={seen:S.seen,want:S.want,mine:S.mine};S.seen=n.seen;S.want=n.want;S.mine=n.mine;
 var c=B.filter(function(b){return passBase(b)&&passTier(b,S.tier);}).length;S.seen=sv.seen;S.want=sv.want;S.mine=sv.mine;return c;}
function renderBar(){navCount();var el=document.getElementById('myBar');if(!el||!B)return;
 var grp=function(label,key,opts){return '<div class="mgrp"><span class="mb-l">'+label+'</span><div class="pills" role="group" aria-label="'+label+'">'+opts.map(function(o){var on=S[key]===o[0];
  return '<button type="button" class="pill'+(on?' on':'')+'" data-my="'+key+':'+o[0]+'" aria-pressed="'+on+'">'+o[1]+'<span class="pn num">'+countFor(myNext(key,o[0]))+'</span></button>';}).join('')+'</div></div>';};
 var active=S.seen!=='all'||S.want!=='all'||S.mine!=='all';
 el.innerHTML='<span class="mb-t">'+IC.star+'我的</span>'+grp('看过','seen',SEEN)+grp('关注','want',WANT)+grp('我的打分','mine',BAND)+(active?'<button type="button" class="linkbtn" data-my="clear">清除我的筛选</button>':'');}

/* ---------- 「我的关注」view ---------- */
function GS(b){return window.GEO?GEO.total(b):(b.score_10==null?null:b.score_10);}
function GMC(b){return window.GEO?GEO.modsCond(b):(b.score_10==null?null:b.score_10);}
function GKM(b){return window.GEO?GEO.kmOf(b):null;}
var NEAR_BAND=150;
var W={model:'all',rate:'all',sort:'recent'},wSettled=false,wLoading=false;
function priceOf(x){return x.h?x.h.b.price:(x.it.snap?x.it.snap.p:null);}
function wItems(){var out=[];Object.keys(U.items).forEach(function(id){var it=U.items[id];if(!it.wanted)return;var h=lookup(id);out.push({id:id,it:it,h:h,m:h?h.model:(it.snap&&it.snap.m)||null});});return out;}
function wBand(r){if(W.rate==='all')return true;if(W.rate==='none')return r==null;if(r==null)return false;if(W.rate==='ge8')return r>=8;if(W.rate==='mid')return r>=6&&r<=7;return r<6;}
function wList(all){var l=all.filter(function(x){return (W.model==='all'||x.m===W.model)&&wBand(x.it.rating);});
 var nl=function(a,b){return (a==null)-(b==null);};
 l.sort(function(a,b){var s=W.sort,d;
  if(s==='my_d'||s==='my_a'){d=nl(a.it.rating,b.it.rating);if(d)return d;if(a.it.rating!==b.it.rating)return s==='my_d'?b.it.rating-a.it.rating:a.it.rating-b.it.rating;}
  else if(s==='pa'||s==='pd'){var pa=priceOf(a),pb=priceOf(b);d=nl(pa,pb);if(d)return d;if(pa!==pb)return s==='pa'?pa-pb:pb-pa;}
  else if(s==='sc'){var sa=a.h?GS(a.h.b):null,sb=b.h?GS(b.h.b):null;d=nl(sa,sb);if(d)return d;if(sa!==sb)return sb-sa;}
  else if(s==='mc'){var ma=a.h?GMC(a.h.b):null,mb2=b.h?GMC(b.h.b):null;d=nl(ma,mb2);if(d)return d;if(ma!==mb2)return mb2-ma;var xa=a.h&&a.h.b.score_breakdown?a.h.b.score_breakdown.mods:0,xb=b.h&&b.h.b.score_breakdown?b.h.b.score_breakdown.mods:0;if(xa!==xb)return xb-xa;}
  else if(s==='near'){var ka=a.h?GKM(a.h.b):null,kb=b.h?GKM(b.h.b):null;d=nl(ka,kb);if(d)return d;if(ka!=null){var ba=Math.floor(ka/NEAR_BAND),bb=Math.floor(kb/NEAR_BAND);if(ba!==bb)return ba-bb;}var ta=a.h?GS(a.h.b):null,tb=b.h?GS(b.h.b):null;d=nl(ta,tb);if(d)return d;if(ta!=null&&ta!==tb)return tb-ta;if(ka!=null&&Math.round(ka)!==Math.round(kb))return ka-kb;}
  return (b.it.wanted_at||0)-(a.it.wanted_at||0);});return l;}
function renderWatchHead(){
 var all=wItems(),n=all.length;var el=document.getElementById('wSum');if(!el)return;
 var rated=all.filter(function(x){return x.it.rating!=null;}),avg=rated.length?rated.reduce(function(s,x){return s+x.it.rating;},0)/rated.length:null;
 var pr=all.map(priceOf).filter(function(p){return p!=null;}).sort(function(a,b){return a-b;});
 el.innerHTML='<div><dt>想要</dt><dd><b class="num">'+n+'</b><small>台</small></dd></div>'+
  '<div><dt>我的打分进度</dt><dd><b class="num">'+rated.length+'</b><small>已评</small><span class="sep">/</span><b class="num">'+(n-rated.length)+'</b><small>未评</small></dd></div>'+
  '<div><dt>平均我评</dt><dd>'+(avg==null?'<b class="num na">—</b>':'<b class="num mineN">'+avg.toFixed(1)+'</b><small>/ 10</small>')+'</dd></div>'+
  '<div><dt>价格区间</dt><dd>'+(pr.length?'<b class="num">'+yen(pr[0])+'</b>'+(pr.length>1&&pr[pr.length-1]!==pr[0]?'<span class="sep">–</span><b class="num">'+yen(pr[pr.length-1])+'</b>':''):'<b class="num na">—</b>')+'</dd></div>';
 var inM=all.filter(function(x){return W.model==='all'||x.m===W.model;});
 var mc=[['all','全部',n]].concat(MODELS.map(function(m){return [m,SHORT[m],all.filter(function(x){return x.m===m;}).length];}));
 var rc=[['all','全部',null],['none','未评分',null],['ge8','≥ 8 分',null],['mid','6–7 分',null],['lt6','< 6 分',null]];
 var cnt=function(k){var sv=W.rate;W.rate=k;var c=inM.filter(function(x){return wBand(x.it.rating);}).length;W.rate=sv;return c;};
 var chips=function(label,key,opts,counter){return '<div class="mgrp"><span class="mb-l">'+label+'</span><div class="pills" role="group" aria-label="'+label+'">'+opts.map(function(o){var on=W[key]===o[0];
  return '<button type="button" class="pill'+(on?' on':'')+'" data-w="'+key+':'+o[0]+'" aria-pressed="'+on+'">'+o[1]+'<span class="pn num">'+counter(o)+'</span></button>';}).join('')+'</div></div>';};
 document.getElementById('wChips').innerHTML=chips('车型','model',mc,function(o){return o[2];})+chips('我的打分','rate',rc,function(o){return cnt(o[0]);});
 var ws=document.getElementById('wSort');if(ws&&ws.value!==W.sort)ws.value=W.sort;}
function orphanHTML(x,loading){var s=x.it.snap||{},id=x.id;
 if(loading)return '<div class="card skel" aria-hidden="true"><div class="ph"></div><div class="cb"><i></i><i></i><i></i></div></div>';
 return '<article class="card orphan" tabindex="0" role="group" data-oid="'+id+'" aria-label="'+esc(s.t||('商品 '+id))+'"><div class="ph"><div class="noimg"><b>最新数据里找不到这台车</b><span>可能已下架或未被收录，下面保留了你关注时的记录</span></div>'+wantBtn(id,s.t,false)+'</div>'+
  '<div class="cb"><div class="row1"><span class="price num'+(s.p==null?' na':'')+'">'+(s.p==null?'价格未记录':yen(s.p))+'</span></div><h3 class="title">'+esc(s.t||('商品 ID '+id))+'</h3><div class="cmeta">'+esc((s.m?SHORT[s.m]+' · ':'')+'ID '+id)+'</div>'+
  '<div class="cact">'+actHTML(id)+'</div><div class="cfoot"><a href="https://www.goofish.com/item?id='+id+'" target="_blank" rel="noopener">在闲鱼查看原帖</a><span class="ds">已不在数据中</span></div></div></article>';}
function renderWatch(){
 var all=wItems(),n=all.length,empty=document.getElementById('wEmpty'),body=document.getElementById('wBody');if(!body)return;
 empty.hidden=n>0;body.hidden=n===0;if(!n)return;
 renderWatchHead();var list=wList(all);
 var loaded=MODELS.every(function(m){return !!MODEL_CACHE[m];});
 document.getElementById('wGrid').innerHTML=list.length?list.map(function(x){return x.h?cardHTML(x.h.b,{im:x.h.data.imgs,model:x.m}):orphanHTML(x,!loaded&&!wSettled);}).join(''):
  '<div class="empty"><b>这个组合下没有车</b><span>你关注了 '+n+' 台，但当前车型 / 打分筛选没有匹配的</span><button type="button" class="btn-ghost" data-w="reset">显示全部关注</button></div>';
 document.getElementById('wRes').innerHTML='共 <b class="num">'+list.length+'</b> 台'+(list.length!==n?'<span class="muted">（共关注 '+n+' 台）</span>':'');}
function ensureAll(){return Promise.all(MODELS.map(function(m){return fetchModel(m).catch(function(){return null;});}));}
function setView(v,hash){
 if(v==='browse'){if(hash!=null)lastBrowse=hash;if(VIEW==='browse')return;VIEW='browse';document.body.classList.remove('view-watch');closeRate(false);
  var a=document.getElementById('watchNav');if(a){a.classList.remove('on');a.removeAttribute('aria-current');}
  if(META)applyModelChrome(),document.title=MN()+' · 闲鱼赛道车行情';window.scrollTo(0,0);}}
function showWatch(){
 try{closeLB();}catch(e){}try{closeModal();}catch(e){}closeRate(false);
 var first=VIEW!=='watch';VIEW='watch';document.body.classList.add('view-watch');
 var a=document.getElementById('watchNav');if(a){a.classList.add('on');a.setAttribute('aria-current','page');}
 document.querySelectorAll('.models .model[data-model]').forEach(function(x){x.classList.remove('on');x.removeAttribute('aria-current');});
 document.title='我的关注 · 闲鱼赛道车行情';if(first)window.scrollTo(0,0);
 if(!P&&!CUR_MODEL)loadModel('kove');
 navCount();renderWatch();
 if(!wSettled&&!wLoading){wLoading=true;ensureAll().then(function(){wSettled=true;wLoading=false;if(VIEW==='watch')renderWatch();if(B)applyModelChrome();});}}
function goBrowse(){var h=lastBrowse||'';history.pushState(null,'',h||location.pathname+location.search);route();}

/* ---------- backup / restore ---------- */
function exportJSON(){
 var data={app:'moto-market',kind:'user-state',version:1,exported_at:new Date().toISOString(),items:U.items};
 var blob=new Blob([JSON.stringify(data,null,2)],{type:'application/json'});var a=document.createElement('a');var d=new Date();
 var p=function(x){return String(x).padStart(2,'0');};a.href=URL.createObjectURL(blob);a.download='moto-market-my-state-'+d.getFullYear()+p(d.getMonth()+1)+p(d.getDate())+'.json';
 document.body.appendChild(a);a.click();a.remove();setTimeout(function(){URL.revokeObjectURL(a.href);},3000);
 toast('已导出 '+Object.keys(U.items).length+' 条记录（JSON）');}
function importFile(f){if(!f)return;if(f.size>5*1024*1024){toast('文件太大，不是有效的备份');return;}
 f.text().then(function(txt){var o=normState(JSON.parse(txt));if(!o)throw new Error('schema');var n=0,keep=0;
  Object.keys(o.items).forEach(function(id){var cur=U.items[id];if(!cur||o.items[id].updated_at>cur.updated_at){U.items[id]=o.items[id];n++;}else keep++;});
  save();navCount();if(VIEW==='watch')renderWatch();else if(B)render();
  toast('已导入 '+n+' 条'+(keep?'，保留本机较新的 '+keep+' 条':'')+'（合并，不会覆盖更新的记录）');
 }).catch(function(){toast('导入失败：这不是本站导出的有效 JSON 备份');});}

/* ---------- wiring ---------- */
function init(){
 var $$=function(id){return document.getElementById(id);};
 var onGrid=function(e){var btn=e.target.closest('[data-act]');if(!btn)return;var card=btn.closest('.card');if(!card)return;e.stopPropagation();
  var id=card.getAttribute('data-id')||card.getAttribute('data-oid'),a=btn.getAttribute('data-act');
  if(a==='want')setWant(id,!wanted(id));else if(a==='rate')openRate(id,btn);};
 $$('grid').addEventListener('click',onGrid);$$('wGrid').addEventListener('click',onGrid);
 $$('wGrid').addEventListener('click',function(e){var r=e.target.closest('[data-w="reset"]');if(r){e.stopPropagation();W.model='all';W.rate='all';renderWatch();}});
 $$('ratepop').addEventListener('click',function(e){var n=e.target.closest('.rp-n');if(n){pick(Number(n.getAttribute('data-n')));return;}
  if(e.target.closest('[data-clear]')){var id=RP.id;closeRate(false);clearRating(id);focusAct(id,'rate');}});
 $$('mbox').addEventListener('click',function(e){if(!G||!G.b)return;var id=G.b.id,n=e.target.closest('.rn');
  if(n){setRating(id,Number(n.getAttribute('data-n')));return;}
  var b=e.target.closest('[data-act]');if(!b)return;var a=b.getAttribute('data-act');
  if(a==='want')setWant(id,!wanted(id));else if(a==='clear')clearRating(id);});
 $$('myBar').addEventListener('click',function(e){var b=e.target.closest('[data-my]');if(!b)return;var v=b.getAttribute('data-my');
  if(v==='clear'){S.seen='all';S.want='all';S.mine='all';}else{var p=v.split(':'),n=myNext(p[0],p[1]);S.seen=n.seen;S.want=n.want;S.mine=n.mine;}
  S.shown=PAGE;render();});
 $$('p-watch').addEventListener('click',function(e){var b=e.target.closest('[data-w]');if(!b||b.getAttribute('data-w')==='reset')return;var p=b.getAttribute('data-w').split(':');W[p[0]]=p[1];renderWatch();});
 $$('wSort').onchange=function(){W.sort=this.value;renderWatch();};
 $$('wExport').onclick=exportJSON;$$('wImport').onclick=function(){$$('wFile').click();};
 $$('wFile').onchange=function(){importFile(this.files&&this.files[0]);this.value='';};
 $$('wBack').onclick=goBrowse;
 document.addEventListener('pointerdown',function(e){if(RP.open&&!e.target.closest('#ratepop')&&!(RP.anchor&&RP.anchor.contains(e.target)))closeRate(false);},true);
 window.addEventListener('scroll',function(){if(RP.open)place();},{passive:true});
 window.addEventListener('resize',function(){if(RP.open)closeRate(false);});
 document.addEventListener('keydown',function(e){if(!RP.open)return;
  var pop=$$('ratepop');
  if(e.key==='Escape'){e.preventDefault();e.stopImmediatePropagation();closeRate(true);return;}
  if(/^[0-9]$/.test(e.key)&&!e.metaKey&&!e.ctrlKey&&!e.altKey){e.preventDefault();e.stopImmediatePropagation();pick(e.key==='0'?10:Number(e.key));return;}
  if(e.key==='Tab'){trap(e,pop);return;}
  if(/^Arrow/.test(e.key)){var ns=[].slice.call(pop.querySelectorAll('.rp-n')),i=ns.indexOf(document.activeElement);if(i<0)return;e.preventDefault();
   var d=(e.key==='ArrowRight'||e.key==='ArrowDown')?1:-1;ns[(i+d+ns.length)%ns.length].focus();}},false);
 window.addEventListener('storage',function(e){if(e.key!==KEY)return;U=load();navCount();if(VIEW==='watch')renderWatch();else if(B){render();if(MO&&MO.on)syncMine();}});
 navCount();
 if(!window.localStorage)memOnly=true;
}
document.addEventListener('DOMContentLoaded',init);
return {pass:pass,cmpMine:cmpMine,renderBar:renderBar,wantBtn:wantBtn,actHTML:actHTML,mineInner:mineInner,short:function(m){return SHORT[m]||'';},
 ctx:function(model){if(model&&MODEL_CACHE[model]){var d=MODEL_CACHE[model];XCTX={bikes:d.bikes,imgs:d.imgs,meta:d.meta,model:model};}else XCTX=null;},
 setView:setView,showWatch:showWatch,renderWatch:renderWatch,rating:rating,wanted:wanted,toast:toast,_state:function(){return U;}};
})();
