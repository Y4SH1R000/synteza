// Rysunek we wstępie : przekrój betonu (zaczyn, kruszywo grube, piasek, pory).
// Ten sam algorytm co w oryginale (losowanie z ziarnem 7 → zawsze ten sam rysunek), ale stały rozmiar 480×300
// (viewBox), więc rysunek skaluje się razem ze stroną. Kolory to kolory prawdziwych materiałów : bez zmian w trybie ciemnym.
document.addEventListener('DOMContentLoaded', function () {
  var sv = document.getElementById('beton');
  if (!sv) return;
  var W = 480, H = 300;
  (function () {let seed=7;const r=()=>(seed=(seed*16807)%2147483647)/2147483647;
 let g=`<defs><clipPath id="cl"><rect x="2" y="2" width="${W-4}" height="${H-4}" rx="18"/></clipPath><radialGradient id="st" cx="35%" cy="30%"><stop offset="0" stop-color="#a08a74"/><stop offset="1" stop-color="#6a5a49"/></radialGradient></defs><g clip-path="url(#cl)"><rect width="${W}" height="${H}" fill="#9aa0a6"/>`;
 const big=Math.round(W*H/5200);for(let i=0;i<big;i++){const x=r()*W,y=r()*H,s=10+r()*Math.min(W,H)*.09,n=7,pts=[];for(let k=0;k<n;k++){const a=k/n*6.283+r()*.5,d=s*(.65+r()*.4);pts.push((x+Math.cos(a)*d).toFixed(1)+','+(y+Math.sin(a)*d*.85).toFixed(1))}g+=`<polygon points="${pts.join(' ')}" fill="url(#st)" stroke="#55483a" stroke-width="1"/>`}
 const sand=Math.round(W*H/180);for(let i=0;i<sand;i++)g+=`<circle cx="${(r()*W).toFixed(1)}" cy="${(r()*H).toFixed(1)}" r="${(1+r()*2.2).toFixed(1)}" fill="${r()<.5?'#d6c7a1':'#c4b28a'}"/>`;
 const por=Math.round(W*H/5000);for(let i=0;i<por;i++)g+=`<circle cx="${(r()*W).toFixed(1)}" cy="${(r()*H).toFixed(1)}" r="${(1.5+r()*3.5).toFixed(1)}" fill="#2b2f35" opacity=".85"/>`;
 g+=`</g><rect x="2" y="2" width="${W-4}" height="${H-4}" rx="18" fill="none" stroke="#5f656c" stroke-width="3"/>`;sv.innerHTML=g;
  })();
});
