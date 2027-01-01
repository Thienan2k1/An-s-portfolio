import { writeFileSync } from 'node:fs';
const C=['#FFC23D','#FF8A3D','#C8F04A','#5FE0F0','#DDE2FF','#FFDDEB','#4A1590','#2418A8'];
const D=['#C4247A','#B84A00','#006647','#7A1FD0','#3A2BE0','#007C91','#9A6A00','#FF5FA8'];
const svg=(c)=>`url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='90' height='40'%3E%3Crect width='90' height='40' fill='${c.replace('#','%23')}'/%3E%3C/svg%3E")`;
const T='<b class="i">Ab</b><b class="p">Ab</b>';
const row=(n,f,cs=C)=>`<div class="r"><u>${n}</u>${cs.map(f).join('')}</div>`;
const rows=[
 row('1 flat',c=>`<s style="background:${c}">${T}</s>`),
 row('2 grad',c=>`<s style="background:linear-gradient(${c},${c})">${T}</s>`),
 row('3 svgbg',c=>`<s style="background:${svg(c).replaceAll(`"`,"&quot;")} 0 0/cover">${T}</s>`),
 row('4 png',c=>`<s><img data-c="${c}">${T}</s>`),
 row('5 canvas',c=>`<s><canvas width="90" height="40" data-c="${c}"></canvas>${T}</s>`),
 row('6 shadow',c=>`<s style="box-shadow:inset 0 0 0 40px ${c}">${T}</s>`),
 row('7 border',c=>`<s style="border:solid ${c};border-width:15px 0;height:30px"></s>`),
 row('8 svg',c=>`<s><svg viewBox="0 0 90 40" preserveAspectRatio="none"><rect width="90" height="40" fill="${c}"/><text x="8" y="28" font-size="24" fill="#1F1552">Ab</text><text x="50" y="28" font-size="24" fill="#FFF7F2">Ab</text></svg></s>`),
 row('9 filter',c=>`<s style="background:${c};filter:brightness(1)">${T}</s>`),
 row('10 blend',c=>`<s style="background:${c};mix-blend-mode:screen">${T}</s>`),
 row('11 text',c=>`<s style="color:${c}"><b>Abc</b></s>`),
 row('12 clip',c=>`<s><b style="background:linear-gradient(${c},${c});-webkit-background-clip:text;color:transparent">Abc</b></s>`),
 `<div class="r" style="height:54px"><u>0 menu</u><s style="height:48px;width:58px;background:#DDE2FF">${[13,22,31].map(t=>`<i style="position:absolute;left:15px;right:15px;top:${t}px;height:4px;border-radius:2px;overflow:hidden;color:#1F1552"><em style="position:absolute;left:50%;top:50%;translate:-50% -50%;font:400 260px/1 Anton">I</em></i>`).join('')}</s></div>`,
 row('13 mid',c=>`<s style="background:${c}">${T}</s>`,D)];
const base=`@font-face{font-family:Anton;src:url(fonts/anton-latin-400-normal.woff2)}*{box-sizing:border-box;margin:0}body{font:12px/1.2 sans-serif;color:#FFF7F2;background:#2418A8}.r{display:grid;grid-template-columns:46px repeat(8,1fr);height:30px;align-items:center}.r u{text-decoration:none;font-size:10px;padding-left:2px}s{position:relative;display:block;height:30px;text-decoration:none;overflow:hidden;white-space:nowrap}s>*{position:relative}s img,s canvas,s svg{position:absolute;inset:0;width:100%;height:100%}b{padding-left:3px;font-size:13px;line-height:30px}.i{color:#1F1552}.p{color:#FFF7F2}.v{display:grid;grid-template-columns:repeat(4,1fr);gap:4px;padding:6px 2px}iframe{border:0;width:100%;height:64px}a{color:#FFC23D;padding:10px 6px;display:inline-block}`;
const js=`document.querySelectorAll('canvas[data-c]').forEach(c=>{const x=c.getContext('2d');x.fillStyle=c.dataset.c;x.fillRect(0,0,90,40)});document.querySelectorAll('img[data-c]').forEach(i=>{const c=document.createElement('canvas');c.width=90;c.height=40;const x=c.getContext('2d');x.fillStyle=i.dataset.c;x.fillRect(0,0,90,40);i.src=c.toDataURL()});document.getElementById('ua').textContent=(navigator.userAgent.match(/SamsungBrowser\\S+/)||['not Samsung'])[0]+' | dark query: '+matchMedia('(prefers-color-scheme: dark)').matches+' | '+getComputedStyle(document.documentElement).colorScheme`;
const head=(t,x)=>`<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex">${x}<title>${t}</title>`;
const V={a:['meta light dark','<meta name="color-scheme" content="light dark">',''],b:['meta + CSS light dark','<meta name="color-scheme" content="light dark">',':root{color-scheme:light dark}@media(prefers-color-scheme:dark){:root{color-scheme:dark}body{background:#2418A8;color:#FFF7F2}}'],c:['dark only','<meta name="color-scheme" content="dark">',':root{color-scheme:dark}'],d:['only dark','<meta name="color-scheme" content="only dark">',':root{color-scheme:only dark}']};
for(const [k,[n,m,css]] of Object.entries(V)) writeFileSync(`dist/samsung-${k}.html`,head('Test '+k,m)+`<style>${base}body{background:#FFC23D!important;color:#1F1552;padding:4px}${css.replace(/body\{[^}]*\}/,'body{background:#FFC23D;color:#1F1552}')}</style></head><body><p>${k.toUpperCase()}: ${n}</p><p id="ua"></p><script>${js}</script></body></html>`);
writeFileSync('dist/samsung.html',head('Samsung test','')+`<style>${base}</style></head><body><p id="ua" style="padding:6px"></p>${rows.join('')}<div class="v">${Object.keys(V).map(k=>`<iframe src="samsung-${k}.html"></iframe>`).join('')}</div><p>${Object.keys(V).map(k=>`<a href="samsung-${k}.html">Open ${k.toUpperCase()}</a>`).join('')}</p><script>${js}</script></body></html>`);
