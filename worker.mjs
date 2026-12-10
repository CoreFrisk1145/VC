const html = `<!doctype html><html lang="zh-CN"><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1,viewport-fit=cover"><meta name="theme-color" content="#08110e"><meta name="apple-mobile-web-app-capable" content="yes"><title>月港 / 下降终端</title>
<style>
*{box-sizing:border-box;-webkit-user-select:none;user-select:none;-webkit-touch-callout:none;-webkit-tap-highlight-color:transparent}
body{margin:0;background:#08110e;color:#b6f6a1;font:14px/1.45 "IBM Plex Mono",ui-monospace,monospace;overflow:hidden;overscroll-behavior:none}
main{position:relative;height:100vh;height:100dvh;overflow:hidden}canvas{position:absolute;inset:0;width:100%;height:100%;touch-action:none}
.ui{position:absolute;inset:max(12px,env(safe-area-inset-top)) max(16px,env(safe-area-inset-right)) max(14px,env(safe-area-inset-bottom)) max(16px,env(safe-area-inset-left));display:flex;flex-direction:column;pointer-events:none}
header,.line,.controls{display:flex;align-items:center;justify-content:space-between}header{border-bottom:1px solid #53764a;padding-bottom:7px;letter-spacing:.14em}h1{font-size:16px;margin:0}button{pointer-events:auto;touch-action:none;color:inherit;background:transparent;border:1px solid #62845a;border-radius:2px;font:inherit;cursor:pointer}
#full{border:0;min-width:44px;height:40px}#hud{padding-top:10px;white-space:pre;font-size:13px;font-variant-numeric:tabular-nums}.bottom{margin-top:auto}.line{align-items:flex-end;gap:8px}#log{pointer-events:auto;overflow-y:auto;max-height:3.1em;touch-action:pan-y;color:#97c78a;font-size:12px}#msg{font-size:14px;margin:5px 0}#start{padding:8px 12px;white-space:nowrap}.controls{margin-top:12px}.pair{display:flex;gap:8px}.pad{width:clamp(52px,16vw,76px);height:clamp(54px,8dvh,76px);font-size:26px}.thrust{width:clamp(86px,26vw,120px);font-size:17px}.held{background:#b6f6a1;color:#08110e}button:focus-visible{outline:2px solid white}
.pad{display:grid;place-items:center}.pad::before{content:"";width:18px;height:18px;border:solid currentColor;border-width:0 0 3px 3px;transform:rotate(45deg);pointer-events:none}.pad[data-key="ArrowRight"]::before{transform:rotate(225deg)}.pad.thrust::before{width:24px;height:28px;border:0;background:currentColor;clip-path:polygon(50% 0,90% 52%,68% 45%,68% 75%,52% 100%,32% 75%,32% 45%,10% 52%)}.controls{pointer-events:auto;touch-action:none}
</style><main><canvas aria-label="月球着陆飞行画面"></canvas><div class="ui"><header><h1>◒ 月港 / 下降终端</h1><button id="full" hidden>全屏 ⛶</button></header><div id="hud"></div><div class="bottom"><div class="line"><div><div id="log" aria-label="着陆速度记录"></div><div id="msg" role="status"></div></div><button id="start">开始下降</button></div><div class="controls"><div class="pair"><button class="pad" data-key="ArrowLeft" aria-label="向左"></button><button class="pad" data-key="ArrowRight" aria-label="向右"></button></div><button class="pad thrust" data-key="ArrowUp" aria-label="推力"></button></div></div></div></main>
<script>
const el=id=>document.getElementById(id);
const canvas=document.querySelector('canvas'), ctx=canvas.getContext('2d');
const controls=[...document.querySelectorAll('[data-key]')], fingers=new Map(), keyboard=new Set();
const held=k=>keyboard.has(k)||[...fingers.values()].includes(k);
let x,y,vx,vy,fuel,pad,state,last=0,history=[];
try{const saved=JSON.parse(localStorage.lunarLog||'[]');if(Array.isArray(saved))history=saved.filter(Number.isFinite);
if(!history.length&&Number(localStorage.lunarBest)>0)history.push(Number(localStorage.lunarBest))}catch{}
function showLog(){
 const rows=history.map((v,i)=>{const row=document.createElement('div');row.textContent='着陆 '+String(i+1).padStart(3,'0')+'   '+v.toFixed(2)+' m/s';return row});
 el('log').replaceChildren(...rows.reverse());el('log').scrollTop=0;
}
function release(){fingers.clear();keyboard.clear()}
function reset(active){
 release();pad=active?155+Math.random()*80:215;x=pad-72;y=0;vx=4;vy=0;fuel=100;
 state=active?'flight':'ready';el('start').textContent=active?'重新下降':'开始下降';
 el('msg').textContent=active?'下降中':'对准信标 · 接地速度 < 6 m/s';
}
function ground(n){return 340-Math.min(1,Math.max(0,Math.abs(n-pad)-39)/30)*(16+12*Math.sin(n/26)+6*Math.cos(n/9))}
function line(points,color,width=1){
 ctx.strokeStyle=color;ctx.lineWidth=width;ctx.beginPath();points.forEach(([a,b],i)=>i?ctx.lineTo(a,b):ctx.moveTo(a,b));ctx.stroke();
}
function render(){
 const w=canvas.clientWidth,h=canvas.clientHeight,d=Math.min(devicePixelRatio||1,2);
 if(canvas.width!==Math.round(w*d)||canvas.height!==Math.round(h*d)){canvas.width=Math.round(w*d);canvas.height=Math.round(h*d)}
 ctx.setTransform(d,0,0,d,0,0);ctx.fillStyle='#08110e';ctx.fillRect(0,0,w,h);
 for(let i=1;i<95;i++){ctx.fillStyle=i%4?'#395448':'#779780';ctx.fillRect((i*.618034%1)*w,(i*i*.41327%1)*h,1.3,1.3)}
 const top=Math.min(h*.26,205),bottom=h-document.querySelector('.bottom').offsetHeight-parseFloat(getComputedStyle(document.querySelector('.ui')).bottom)-24;
 const sy=Math.max(.1,(bottom-top)/340),sx=Math.min(w/320,1.8),ox=(w-320*sx)/2;
 const screenX=n=>ox+n*sx,screenY=n=>top+n*sy;
 for(let layer=0;layer<9;layer++){
  const pts=[];for(let px=-4;px<w+5;px+=4){const n=(px-ox)/sx;
  const ridge=layer===0?ground(n)-29-12*Math.sin(n/32):ground(n)+(layer-1)*9+Math.sin(n/12+layer)*Math.max(0,layer-1);
  pts.push([px,screenY(ridge)])}
  line(pts,layer===1?'#86b693':layer===0?'#355247':'#294837');
 }
 const left=screenX(pad-39),right=screenX(pad+39),base=screenY(340);
 line([[left,base-8],[left,base],[right,base],[right,base-8]],'#c2ff8e',2);
 const a=screenX(x),b=screenY(y);ctx.save();ctx.translate(a,b);ctx.rotate(vx*.003);
 ctx.fillStyle='#0d1c16';ctx.strokeStyle='#cdffac';ctx.lineWidth=2;ctx.beginPath();
 ctx.moveTo(-12,-3);ctx.lineTo(-6,-12);ctx.lineTo(6,-12);ctx.lineTo(12,-3);ctx.lineTo(10,4);ctx.lineTo(-10,4);ctx.closePath();ctx.fill();ctx.stroke();
 line([[-6,-5],[6,-5]],'#75c8ae',3);
 for(const s of [-1,1])line([[s*6,4],[s*13,10],[s*18,10]],'#cdffac',2);
 if(state==='flight'&&fuel>0&&held('ArrowUp'))line([[-4,6],[0,15+Math.random()*12],[4,6]],'#ffc783',2);
 ctx.restore();el('hud').textContent='ALT 高度  '+(Math.max(0,ground(x)-y-10)/10).toFixed(1)+' m\\nVEL 速度  '+(Math.hypot(vx,vy)/10).toFixed(1)+' m/s\\nFUEL 燃料 '+Math.ceil(fuel)+' %';
 controls.forEach(b=>b.classList.toggle('held',held(b.dataset.key)));
}
function frame(t){
 const dt=Math.min(.04,(t-last)/1000);last=t;
 if(state==='flight'){
  const thrust=fuel>0&&held('ArrowUp'),steer=fuel>0?Number(held('ArrowRight'))-Number(held('ArrowLeft')):0;
  vx=(vx+steer*62*dt)*Math.exp(-dt);vy+=(15-(thrust?42:0))*dt;
  fuel=Math.max(0,fuel-dt*((thrust?6:0)+Math.abs(steer)*1.6));
  x=Math.max(17,Math.min(303,x+vx*dt));y+=vy*dt;if(y< -18){y=-18;vy=Math.max(0,vy)}
  if(y+10>=ground(x)){
   y=ground(x)-10;const speed=Math.hypot(vx,vy)/10,aligned=Math.abs(x-pad)<=24;
   state=aligned&&speed<6?'landed':'crashed';release();
   el('msg').textContent=state==='landed'?'着陆成功':aligned?'硬着陆 · 提前减速':'偏离平台';
   if(state==='landed'){history.push(speed);try{localStorage.lunarLog=JSON.stringify(history)}catch{}showLog()}
   el('start').textContent='再飞一次';
  }
 }
 render();requestAnimationFrame(frame)
}
const panel=document.querySelector('.controls');
for(const type of ['touchstart','touchmove','touchend']){
 panel.addEventListener(type,e=>{if(e.cancelable)e.preventDefault()},{passive:false});
}
for(const b of controls){
 b.onpointerdown=e=>{e.preventDefault();b.setPointerCapture(e.pointerId);if(state==='flight')fingers.set(e.pointerId,b.dataset.key)};
 b.onpointerup=b.onpointercancel=b.onlostpointercapture=e=>fingers.delete(e.pointerId);
}
document.oncontextmenu=e=>e.preventDefault();document.onselectstart=e=>e.preventDefault();
onkeydown=e=>{if(controls.some(b=>b.dataset.key===e.key)){e.preventDefault();if(state==='flight')keyboard.add(e.key)}};
onkeyup=e=>keyboard.delete(e.key);onblur=release;document.onvisibilitychange=release;
el('start').onclick=()=>reset(true);
if(document.fullscreenEnabled){el('full').hidden=false;el('full').onclick=async()=>{try{if(document.fullscreenElement)await document.exitFullscreen();else await document.documentElement.requestFullscreen()}catch{}};document.onfullscreenchange=()=>el('full').textContent=document.fullscreenElement?'退出 ⛶':'全屏 ⛶'}
showLog();reset(false);requestAnimationFrame(frame);
</script></html>`;
export default {
  fetch(request) {
    if (new URL(request.url).pathname !== "/") return new Response("Not found", { status: 404 });
    return new Response(request.method === "HEAD" ? null : html, { headers: { "content-type": "text/html; charset=utf-8" } });
  }
};
