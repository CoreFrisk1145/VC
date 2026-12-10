const html = `<!doctype html>
<html lang="zh-CN"><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>月港 · 月球着陆舱</title>
<style>
*{box-sizing:border-box}body{background:#efede5;color:#20291f;font:16px/1.6 "IBM Plex Mono",system-ui,sans-serif;margin:0}main{max-width:980px;margin:auto;padding:24px clamp(14px,4vw,48px)}header,footer,.row{display:flex;justify-content:space-between;align-items:center;gap:10px;flex-wrap:wrap}header{border-bottom:2px solid;padding-bottom:12px;font-weight:800;letter-spacing:.12em}h1{font-size:clamp(38px,7vw,72px);line-height:1.05;letter-spacing:-.06em;margin:24px 0 10px}p{margin:6px 0 16px}.screen{position:relative;background:#111e22;color:white;border:5px solid #29322f;border-radius:12px;overflow:hidden}canvas{display:block;width:100%;height:auto}.hud{display:flex;justify-content:space-between;color:#caf4d0;font:600 clamp(12px,2vw,16px) monospace;padding:10px 16px;border-bottom:1px solid #374a47}.row{margin:14px 0}button{font:700 16px system-ui;color:inherit;background:#fffdf5;border:1px solid #333f35;border-bottom:3px solid;border-radius:6px;padding:10px 16px;cursor:pointer;touch-action:none;user-select:none}button:active,.held{background:#c4dcac}#start{background:#d6f979}footer{border-top:1px solid #a3aa9d;padding-top:12px;font-size:14px}#msg{font-weight:700} @media(max-width:550px){.row{display:grid;grid-template-columns:repeat(3,1fr)}#start{grid-column:1/-1}button{padding:9px}.hud{padding:8px}}
</style><main><header><span>◒ 月港飞行场</span><span>LUNAR PORT</span></header><h1>月球着陆舱</h1><p>对准绿色平台，轻点推力减速。接地时总速度低于 6 m/s 即可安全着陆。</p>
<div class="screen"><div class="hud"><span id="alt"></span><span id="speed"></span><span id="tank"></span></div><canvas width="800" height="350" aria-label="月面飞行区域，绿色线段标记着陆平台"></canvas></div><div class="row"><button id="start">开始降落</button><button data-key="ArrowLeft">← 左移</button><button data-key="ArrowUp">↑ 推力</button><button data-key="ArrowRight">右移 →</button></div><footer><span id="msg" role="status">准备就绪 · 使用方向键或按住屏幕按钮</span><span id="record">最佳着陆 —</span></footer></main>
<script>
const el=id=>document.getElementById(id);
const ctx=document.querySelector('canvas').getContext('2d');
const buttons=[...document.querySelectorAll('[data-key]')];
const keys=new Set();
let x,y,vx,vy,fuel,pad,state,last=0,best=0;
try{best=Number(localStorage.lunarBest)||0}catch{}
function reset(active){
  pad=active?320+Math.random()*270:465;
  x=pad-80;y=56;vx=6;vy=0;fuel=100;keys.clear();
  state=active?'flight':'ready';
  el('start').textContent=active?'重新开始':'开始降落';
  if(active)el('msg').textContent='下降中 · 留意燃料和着陆速度';
}
function terrain(n){
  const edge=Math.max(0,Math.abs(n-pad)-59);
  return 282-Math.min(edge/42,1)*(23+14*Math.sin(n/41)+8*Math.cos(n/19));
}
function polygon(points,color){
  ctx.fillStyle=color;ctx.beginPath();points.forEach(([a,b],i)=>i?ctx.lineTo(a,b):ctx.moveTo(a,b));ctx.closePath();ctx.fill();
}
function draw(){
  ctx.fillStyle='#112126';ctx.fillRect(0,0,800,350);
  for(let i=1;i<96;i++){ctx.fillStyle=i%3?'#728c87':'#dae4cd';ctx.fillRect((i*269)%797,(i*i*13)%225,i%4===0?2:1,2)}
  ctx.save();ctx.beginPath();ctx.arc(664,79,43,0,Math.PI*2);ctx.clip();ctx.fillStyle='#f3b885';ctx.fillRect(620,32,90,93);
  for(let j=0;j<8;j++){ctx.fillStyle=j%2?'#d68e6f':'#edaa80';ctx.fillRect(618,43+j*10,94,j%3+2)}ctx.restore();
  let ridge=[],ground=[];for(let n=0;n<=800;n+=4){
    ridge.push([n,218+21*Math.sin(n/64)+13*Math.sin(n/26)+5*Math.cos(n/12)]);
    ground.push([n,terrain(n)]);
  }
  polygon([...ridge,[800,350],[0,350]],'#35494a');polygon([...ground,[800,350],[0,350]],'#63716a');
  for(let i=0;i<160;i++){let n=i*271%799;ctx.fillStyle='#475b56';ctx.fillRect(n,terrain(n)+7+(i*i%60),3+i%9,2)}
  ctx.fillStyle='#bdfb80';ctx.fillRect(pad-59,280,118,4);
  for(let side of [-1,1]){let n=pad+side*59;ctx.fillRect(n,266,2,17);ctx.fillRect(n-2,263,6,4)}
  ctx.save();ctx.translate(x,y);ctx.rotate(vx*.002);
  if(state==='flight'&&fuel>0&&keys.has('ArrowUp'))polygon([[-6,8],[0,23+Math.random()*12],[6,8]],'#ffb45c');
  polygon([[-14,0],[-7,-12],[7,-12],[14,0],[10,8],[-10,8]],'#dedac1');
  ctx.fillStyle='#49787e';ctx.fillRect(-6,-8,12,6);ctx.fillStyle='#eaa763';ctx.fillRect(-14,3,28,4);
  for(let s of [-1,1]){ctx.strokeStyle='#e8e4cc';ctx.lineWidth=2;ctx.beginPath();ctx.moveTo(s*8,7);ctx.lineTo(s*16,15);ctx.lineTo(s*21,15);ctx.stroke()}ctx.restore();
  el('alt').textContent='高度 '+Math.max(0,(terrain(x)-y-15)/10).toFixed(1)+' m';
  el('speed').textContent='速度 '+(Math.hypot(vx,vy)/10).toFixed(1)+' m/s';
  el('tank').textContent='燃料 '+Math.ceil(fuel)+'%';
  el('record').textContent='最佳着陆 '+(best?best.toFixed(2)+' m/s':'—');
  buttons.forEach(b=>b.classList.toggle('held',keys.has(b.dataset.key)));
}
function frame(now){
  const dt=Math.min(.04,(now-last)/1000);last=now;
  if(state==='flight'){
    const lift=fuel>0&&keys.has('ArrowUp');
    const steer=fuel>0?(Number(keys.has('ArrowRight'))-Number(keys.has('ArrowLeft'))):0;
    vx=(vx+steer*72*dt)*Math.exp(-.85*dt);vy+=(15-(lift?42:0))*dt;
    fuel=Math.max(0,fuel-dt*((lift?6:0)+Math.abs(steer)*1.6));
    x=Math.max(21,Math.min(779,x+vx*dt));y+=vy*dt;
    if(y<16){y=16;vy=Math.max(0,vy)}
    if(y+15>=terrain(x)){
      y=terrain(x)-15;const speed=Math.hypot(vx,vy)/10;
      const aligned=Math.abs(x-pad)<=40;state=aligned&&speed<6?'landed':'crashed';keys.clear();
      el('msg').textContent=state==='landed'?'着陆成功！接地速度 '+speed.toFixed(2)+' m/s':aligned?'硬着陆 · 下次提前点按推力减速':'偏离平台 · 下次对准两盏绿色信标';
      if(state==='landed'&&(!best||speed<best)){best=speed;try{localStorage.lunarBest=best}catch{}}
      el('start').textContent='再飞一次';
    }
  }
  draw();requestAnimationFrame(frame);
}
el('start').onclick=()=>reset(true);
onkeydown=e=>{if(buttons.some(b=>b.dataset.key===e.key)){e.preventDefault();if(state==='flight')keys.add(e.key)}};
onkeyup=e=>keys.delete(e.key);onblur=()=>keys.clear();
buttons.forEach(b=>{
  b.onpointerdown=e=>{b.setPointerCapture(e.pointerId);if(state==='flight')keys.add(b.dataset.key)};
  b.onlostpointercapture=()=>keys.delete(b.dataset.key);
});
reset(false);requestAnimationFrame(frame);
</script></html>`;

export default {
  fetch(request) {
    if (new URL(request.url).pathname !== "/") return new Response("Not found", { status: 404 });
    return new Response(request.method === "HEAD" ? null : html, { headers: { "content-type": "text/html; charset=utf-8" } });
  }
};
