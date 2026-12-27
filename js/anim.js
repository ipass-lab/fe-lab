// アローダイアグラムの「動きで見る」解説。外部通信なし。日数はデータから計算し、文章も自動で組み立てる。
// 1問の形式：n=丸[x,y]（左から順）、e=作業[始点,終点,名前,日数,{v:折れ点,s:ラベルの側,t:ラベルの位置}]（名前が空＝ダミー作業）
// z=最後に添える文、x=追加の場面[{d:変更後の日数,c:説明}]
(function(){
'use strict';
const D={
'r06a-013':{h:250,n:[[24,125],[122,125],[232,36],[240,125],[248,214],[358,125],[456,125]],
 e:[[0,1,'A',30],[1,2,'B',5],[1,3,'C',30],[1,4,'D',20,{s:-1}],[2,3,'',0],[3,4,'',0],[2,5,'E',40],[3,5,'F',25],[4,5,'G',30,{s:-1}],[5,6,'H',30]],z:'正解はウの120日です。'},
'r07a-014':{h:290,n:[[24,150],[108,150],[156,232],[210,150],[252,82],[300,150],[384,150],[456,150]],
 e:[[0,1,'A',3],[1,3,'B',6],[1,2,'E',5,{s:-1}],[2,3,'',0],[1,5,'F',14,{v:[[130,26],[282,26]]}],[3,5,'C',8],[3,4,'G',11],[4,5,'',0],[3,6,'H',15,{v:[[232,264],[362,264]]}],[5,6,'D',6],[6,7,'I',5]],z:'正解はエの31日です。'},
'r05a-013':{h:240,n:[[24,120],[130,120],[240,32],[240,208],[350,120],[456,120]],
 e:[[0,1,'A',4],[1,2,'B',6],[1,4,'C',8],[1,3,'D',4,{s:-1}],[2,4,'E',5],[3,4,'F',4,{s:-1}],[4,5,'G',5]],z:'予定は20日です。',
 x:[{d:{A:5},c:'Aが1日遅れると21日になります。縮めて効くのは、色の付いた線の残りの B・E・G だけです。CやDを縮めても全体は変わりません。'},
    {d:{A:5,E:4},c:'1日縮める費用は B 6、E 2.5、G 5。いちばん安いEを1日縮めると、予定どおり20日に戻ります。正解はエのEです。'}]},
'r01a-052':{h:210,n:[[24,105],[130,34],[190,176],[330,176],[370,34],[456,105]],
 e:[[0,1,'A',1],[0,2,'B',5,{s:-1}],[1,2,'C',3],[1,4,'D',3],[2,3,'E',4],[3,4,'',0],[3,5,'F',5,{s:-1}],[4,5,'G',4]],z:'正解はウです。'},
'h31h-053':{h:240,n:[[24,124],[104,124],[190,34],[190,124],[190,214],[276,34],[276,124],[362,124],[456,214]],
 e:[[0,1,'A',2],[1,2,'B',2],[2,5,'E',2],[5,7,'H',2],[1,3,'C',1],[3,6,'F',3],[6,7,'I',1],[1,4,'D',4,{s:-1}],[4,8,'G',3],[7,8,'J',4]],z:'正解はエの12日です。'},
'h30a-052':{h:250,n:[[24,125],[130,125],[238,125],[288,34],[238,222],[354,125],[456,125]],
 e:[[0,1,'A',10],[0,4,'B',5,{s:-1}],[1,3,'C',10],[1,2,'D',15],[1,4,'',0],[2,3,'',0],[2,5,'F',15],[3,5,'E',20],[4,5,'G',25,{s:-1}],[5,6,'H',10]],z:'正解はエの55日です。'},
'h30h-051':{h:200,n:[[60,36],[150,164],[240,36],[330,164],[420,36]],
 e:[[0,2,'A',6],[0,1,'B',3,{s:-1}],[1,2,'C',4,{s:-1}],[1,3,'E',4],[2,4,'D',2],[3,4,'F',1,{s:-1}]],z:'これを2日縮めて7日にします。',
 x:[{d:{B:2,D:1},c:'BとDを1日ずつ縮めると、A→D、B→C→D、B→E→F の3経路が、すべて7日になります。正解はエのB，Dです。'}]},
'h29a-053':{h:250,n:[[24,125],[110,125],[196,125],[196,34],[282,216],[282,125],[368,34],[368,125],[456,125]],
 e:[[0,1,'A',2],[1,3,'B',3],[1,2,'C',3],[2,3,'D',1,{s:-1,t:.38}],[3,5,'E',1],[2,5,'F',3],[2,4,'G',4,{s:-1}],[5,6,'H',3],[5,7,'I',2],[4,7,'J',2,{s:-1}],[6,8,'K',2],[7,8,'L',3]],z:'正解はエです。'}
};
const R=19;
// 最早日数と、いちばん長い経路に乗る作業を求める
function solve(p,over){
  const w=p.e.map(e=>over&&e[2] in over?over[e[2]]:e[3]),N=p.n.length,t=Array(N).fill(0),late=Array(N).fill(Infinity);
  const inn=j=>p.e.map((e,i)=>i).filter(i=>p.e[i][1]===j);
  for(let j=1;j<N;j++)t[j]=Math.max(...inn(j).map(i=>t[p.e[i][0]]+w[i]));
  late[N-1]=t[N-1];
  for(let j=N-2;j>=0;j--)late[j]=Math.min(...p.e.map((e,i)=>e[0]===j?late[e[1]]-w[i]:Infinity));
  return {w,t,inn,crit:p.e.map((e,i)=>i).filter(i=>late[p.e[i][1]]-t[p.e[i][0]]===w[i])};
}
function steps(p){
  const s=solve(p),N=p.n.length,out=[{on:[],win:[],upto:0,cur:-1,r:s,c:'丸の中に、そこへ着くまでの日数を左から入れていきます。点線があれば、0日のダミー作業です。'}];
  for(let j=1;j<N;j++){
    const a=s.inn(j),val=i=>s.t[p.e[i][0]]+s.w[i],win=a.filter(i=>val(i)===s.t[j]);
    const sum=i=>s.t[p.e[i][0]]+'＋'+s.w[i]+'＝'+val(i)+'日',nm=i=>p.e[i][2]?p.e[i][2]+'は '+sum(i):'点線は '+val(i)+'日';
    let c;
    if(a.length===1)c=(p.e[a[0]][2]||'点線')+'の先は '+sum(a[0])+'。';
    else c='ここには'+a.length+'本入ります。'+a.map(nm).join('、')+'。全部がそろうまで進めないので、'+(win.length===a.length?'同じ':a.length===2?'遅い方の':'いちばん遅い')+s.t[j]+'日。';
    out.push({on:a,win,upto:j,cur:j,r:s,c});
  }
  // 経路が1本に決まるときだけ、作業名をつないで示す
  const path=[];let at=0,uniq=true;
  while(at<N-1){const o=s.crit.filter(i=>p.e[i][0]===at);if(o.length!==1){uniq=false;break}if(p.e[o[0]][2])path.push(p.e[o[0]][2]);at=p.e[o[0]][1]}
  out.push({on:s.crit,win:s.crit,upto:N-1,cur:-1,r:s,c:'全体は'+s.t[N-1]+'日。色の付いた線'+(uniq?'（'+path.join('→')+'）':'')+'がクリティカルパスで、ここが遅れると全体も遅れます。'+(p.z||'')});
  (p.x||[]).forEach(x=>{const r=solve(p,x.d);out.push({on:r.crit,win:r.crit,upto:N-1,cur:-1,r,ch:Object.keys(x.d),c:x.c})});
  return out;
}
const NS='http://www.w3.org/2000/svg';
const sv=(p,t,a,x)=>{const e=document.createElementNS(NS,t);for(const k in a)e.setAttribute(k,a[k]);if(x!=null)e.textContent=x;p.appendChild(e);return e};
const el=(p,t,c,x)=>{const e=document.createElement(t);if(c)e.className=c;if(x!=null)e.textContent=x;p.appendChild(e);return e};
const cut=(a,b,r)=>{const l=Math.hypot(b[0]-a[0],b[1]-a[1]);return [a[0]+(b[0]-a[0])/l*r,a[1]+(b[1]-a[1])/l*r]};
function build(box,p){
  const S=steps(p),svg=sv(box,'svg',{viewBox:'0 0 480 '+p.h,class:'an-svg',role:'img','aria-label':'アローダイアグラム。説明は下の文に表示されます。'});
  const L=[],T=[],C=[],V=[];
  p.e.forEach(e=>{
    const o=e[4]||{},pt=[p.n[e[0]],...(o.v||[]),p.n[e[1]]],m=pt.length;
    const q=pt.slice();q[0]=cut(pt[0],pt[1],R+1);q[m-1]=cut(pt[m-1],pt[m-2],R+4);
    const g=sv(svg,'g',{class:'an-e'+(e[2]?'':' an-dm')});
    sv(g,'polyline',{points:q.map(a=>a.join()).join(' '),fill:'none'});
    const z=q[m-1],b=pt[m-2],an=Math.atan2(z[1]-b[1],z[0]-b[0]),h=d=>[z[0]-10*Math.cos(an+d),z[1]-10*Math.sin(an+d)];
    sv(g,'path',{class:'an-h',d:'M'+z.join()+'L'+h(.45).join()+'L'+h(-.45).join()+'Z'});
    L.push(g);
  });
  p.e.forEach((e,i)=>{
    if(!e[2]){T.push(null);return}
    const o=e[4]||{},a=o.v?o.v[0]:p.n[e[0]],b=o.v?o.v[1]:p.n[e[1]],l=Math.hypot(b[0]-a[0],b[1]-a[1]);
    let nx=(b[1]-a[1])/l,ny=-(b[0]-a[0])/l;if(ny>0){nx=-nx;ny=-ny}
    const s=o.s||1,off=7+17*Math.abs(nx)+8*Math.abs(ny),t=o.t||.5;
    T.push(sv(svg,'text',{x:a[0]+(b[0]-a[0])*t+nx*off*s,y:a[1]+(b[1]-a[1])*t+ny*off*s+6,'text-anchor':'middle',class:'an-l'}));
  });
  p.n.forEach(a=>{C.push(sv(svg,'circle',{cx:a[0],cy:a[1],r:R,class:'an-c'}));V.push(sv(svg,'text',{x:a[0],y:a[1]+6,'text-anchor':'middle',class:'an-v'}))});
  const cap=el(box,'p','an-cap');cap.setAttribute('aria-live','polite');
  const bar=el(box,'div','an-bar'),bt=x=>{const b=el(bar,'button','an-b',x);b.type='button';return b};
  const play=bt('再生'),prev=bt('戻る'),next=bt('進む'),cnt=el(bar,'span','an-n'),last=S.length-1;
  let i=0,tm=0;
  const label=()=>{play.textContent=tm?'一時停止':i===last?'もう一度':'再生'};
  const stop=()=>{clearTimeout(tm);tm=0;label()};
  function draw(){
    const s=S[i];
    p.e.forEach((e,k)=>{const on=s.on.includes(k),w=s.win.includes(k);L[k].classList.toggle('on',on&&!w);L[k].classList.toggle('win',w);
      if(T[k]){T[k].textContent=e[2]+' '+s.r.w[k];T[k].classList.toggle('win',w);T[k].classList.toggle('chg',!!(s.ch&&s.ch.includes(e[2])))}});
    C.forEach((c,k)=>{c.classList.toggle('cur',k===s.cur);V[k].textContent=k<=s.upto?s.r.t[k]:''});
    cap.textContent=s.c;cnt.textContent=i+' / '+last;
  }
  const wait=()=>{tm=setTimeout(()=>{if(!box.isConnected){tm=0;return}i++;draw();if(i<last)wait();else stop()},i?1300+S[i].c.length*70:2600)};
  const go=()=>{if(i===last){i=0;draw()}wait();label()};
  play.addEventListener('click',()=>tm?stop():go());
  prev.addEventListener('click',()=>{i=Math.max(0,i-1);stop();draw()});
  next.addEventListener('click',()=>{i=Math.min(last,i+1);stop();draw()});
  draw();label();
  return {go,stop};
}
window.FEAnim={
  ids:Object.keys(D),
  days:id=>solve(D[id]).t.slice(-1)[0],
  steps:id=>steps(D[id]),
  // 解説の下に「動きで見る」ボタンを置く。対象外の問題では何もしない
  mount(after,id){
    if(!after||!Object.prototype.hasOwnProperty.call(D,id))return;
    const w=document.createElement('div');w.className='an';after.insertAdjacentElement('afterend',w);
    const b=el(w,'button','an-open','▶ 動きで見る');b.type='button';b.setAttribute('aria-expanded','false');
    let box=null,ctl=null;
    b.addEventListener('click',()=>{
      if(!box){box=el(w,'div','an-box');ctl=build(box,D[id])}else box.hidden=!box.hidden;
      const open=!box.hidden;b.setAttribute('aria-expanded',String(open));b.textContent=open?'閉じる':'▶ 動きで見る';
      if(open&&!matchMedia('(prefers-reduced-motion: reduce)').matches)ctl.go();else ctl.stop();
    });
  }
};
})();
