(function(){
  var RM=!!(window.matchMedia&&matchMedia("(prefers-reduced-motion: reduce)").matches);
  window.__RM=RM;

  /* a highlight that slides to the active item instead of jumping */
  window.slidePill=function(box,el){
    var pill=box._pill;
    if(!pill){
      pill=box._pill=document.createElement("span");
      pill.className="pill";pill.setAttribute("aria-hidden","true");
      box.insertBefore(pill,box.firstChild);
      box.classList.add("has-pill");
    }
    box._pillEl=el;
    if(!el){pill.classList.remove("on");return;}
    var fresh=!pill.classList.contains("on");
    if(fresh)pill.style.transition="opacity .25s ease";
    pill.style.width=el.offsetWidth+"px";pill.style.height=el.offsetHeight+"px";
    pill.style.transform="translate("+el.offsetLeft+"px,"+el.offsetTop+"px)";
    pill.classList.add("on");
    if(fresh){pill.getBoundingClientRect();pill.style.transition="";}
  };
  function refreshPills(){
    document.querySelectorAll(".has-pill").forEach(function(b){if(b._pillEl)slidePill(b,b._pillEl);});
  }
  window.addEventListener("resize",refreshPills);
  if(document.fonts&&document.fonts.ready){
    document.fonts.ready.then(refreshPills);
    /* the web font can arrive late because it no longer holds up the page */
    if(document.fonts.addEventListener)document.fonts.addEventListener("loadingdone",refreshPills);
  }

  /* hero chart: time moves left to right and the fee gap opens */
  (function(){
    var box=document.querySelector(".hero-chart"),clip=document.querySelector("#hero-clip rect");
    if(RM||!box||!clip||!("IntersectionObserver" in window))return;
    var paths=[box.querySelector(".hero-line-main"),box.querySelector(".hero-line-fee")],dots=box.querySelectorAll(".hero-dot");
    var pts;
    try{pts=paths.map(function(p){
      var L=p.getTotalLength(),a=[];
      for(var i=0;i<=160;i++){var q=p.getPointAtLength(L*i/160);a.push([q.x,q.y]);}
      return a;
    });}catch(e){return;}
    function yAt(a,x){
      for(var i=1;i<a.length;i++)if(a[i][0]>=x){
        var u=(x-a[i-1][0])/((a[i][0]-a[i-1][0])||1);return a[i-1][1]+u*(a[i][1]-a[i-1][1]);
      }
      return a[a.length-1][1];
    }
    function place(x){
      clip.setAttribute("width",x>=452?480:x);
      [].forEach.call(dots,function(d,i){d.setAttribute("cx",Math.max(6,x));d.setAttribute("cy",yAt(pts[i],x));});
    }
    box.classList.add("hero-ride");place(0);
    new IntersectionObserver(function(en,ob){
      if(!en[0].isIntersecting)return;
      ob.disconnect();
      setTimeout(function(){
        var t0=null;
        requestAnimationFrame(function f(t){
          if(t0===null)t0=t;
          var p=Math.min(1,(t-t0)/2200),e=p<.5?2*p*p:1-Math.pow(-2*p+2,2)/2;
          place(452*e);
          if(p<1)requestAnimationFrame(f);else box.classList.add("done");
        });
      },500);
    },{threshold:.35}).observe(box);
  })();

  /* menu button on small screens */
  var navEl=document.querySelector("nav"),navToggle=document.querySelector(".nav-toggle");
  if(navEl&&navToggle){
    function setMenu(open){
      navEl.classList.toggle("open",open);
      navToggle.setAttribute("aria-expanded",open?"true":"false");
      navToggle.setAttribute("aria-label",open?"Close menu":"Open menu");
    }
    navToggle.addEventListener("click",function(){setMenu(!navEl.classList.contains("open"));});
    navEl.querySelectorAll("a").forEach(function(a){
      a.addEventListener("click",function(){setMenu(false);});
    });
    document.addEventListener("keydown",function(e){
      if(e.key==="Escape"&&navEl.classList.contains("open")){setMenu(false);navToggle.focus();}
    });
  }
  })();

var inr=function(n){return "₹"+Math.round(n).toLocaleString("en-IN")};
var inrShort=function(n){
  if(n>=1e7)return "₹"+(n/1e7).toFixed(2)+" cr";
  if(n>=1e5)return "₹"+(n/1e5).toFixed(1)+" lakh";
  return inr(n);
};

/* SPIVA bars */
var spiva={
  in:{rows:[["Large-cap, 5 years",84.85],["Large-cap, 10 years",74.03],["ELSS, 10 years",80.49],["Mid/small-cap, 5 years",54.90],["Mid/small-cap, 10 years",81.67]],
      src:"SPIVA India Mid-Year 2026 (S&P Dow Jones Indices), to 30 June 2026. Benchmarks are S&P indices, which differ from some funds' own stated benchmarks."},
  us:{rows:[["Large-cap, 5 years",89.32],["Large-cap, 10 years",83.33],["Large-cap, 15 years",90.49],["Large-cap, 20 years",92.61]],
      src:"SPIVA U.S. Mid-Year 2026 (S&P Dow Jones Indices), to 30 June 2026, vs the S&P 500. Closed funds are counted — no survivorship bias."}
};
function setSpiva(k){
  document.getElementById("spiva-in").setAttribute("aria-pressed",k==="in");
  document.getElementById("spiva-us").setAttribute("aria-pressed",k==="us");
  slidePill(document.getElementById("spiva-in").parentNode,document.getElementById("spiva-"+k));
  var html="";
  spiva[k].rows.forEach(function(r){
    html+='<div class="bar-row"><div class="lbl"><span>'+r[0]+'</span><span>'+r[1].toFixed(1)+'% trailed</span></div>'+
          '<div class="track"><div class="fill" style="width:'+r[1]+'%"></div></div></div>';
  });
  document.getElementById("spiva-bars").innerHTML=html;
  document.getElementById("spiva-src").textContent=spiva[k].src;
}
if(document.getElementById("spiva-in"))setSpiva("in");

/* Cost calculator + chart */
function series(monthly,years,annualPct){
  var r=Math.pow(1+annualPct/100,1/12)-1, bal=0, out=[0];
  for(var m=1;m<=years*12;m++){bal=(bal+monthly)*(1+r); if(m%12===0)out.push(bal);}
  return out;
}
function drawChart(idxS,actS,invS,years){
  var W=520,H=240,L=8,R=8,T=14,B=30;
  var max=Math.max(idxS[idxS.length-1],actS[actS.length-1],invS[invS.length-1])*1.06;
  function pt(s,i){return [L+i/(s.length-1)*(W-L-R), H-B-(s[i]/max)*(H-T-B)];}
  function path(s){return s.map(function(v,i){var p=pt(s,i);return (i?"L":"M")+p[0].toFixed(1)+","+p[1].toFixed(1);}).join(" ");}
  var area=path(idxS)+" L"+(W-R)+","+(H-B)+" L"+L+","+(H-B)+" Z";
  var grid="";
  [0.25,0.5,0.75,1].forEach(function(f){
    var y=H-B-f*(H-T-B);
    grid+='<line x1="'+L+'" y1="'+y+'" x2="'+(W-R)+'" y2="'+y+'" stroke="rgba(255,255,255,.13)"/>';
  });
  var endI=pt(idxS,idxS.length-1), endA=pt(actS,actS.length-1);
  document.getElementById("cost-chart").innerHTML=
    grid+
    '<path class="cc-area" d="'+area+'" fill="rgba(139,139,245,.18)"/>'+
    '<path d="'+path(invS)+'" fill="none" stroke="#7d8a99" stroke-width="2" stroke-dasharray="5 5" stroke-linecap="round"/>'+
    '<path class="cc-line" d="'+path(actS)+'" fill="none" stroke="#f0b49c" stroke-width="3" stroke-linecap="round"/>'+
    '<path class="cc-line" d="'+path(idxS)+'" fill="none" stroke="#8b8bf5" stroke-width="3.5" stroke-linecap="round"/>'+
    '<circle cx="'+endI[0]+'" cy="'+endI[1]+'" r="5" fill="#8b8bf5"/>'+
    '<circle cx="'+endA[0]+'" cy="'+endA[1]+'" r="5" fill="#f0b49c"/>'+
    '<text x="'+L+'" y="'+(H-8)+'" fill="#9aa7b4" font-size="13" font-family="Inter">Year 0</text>'+
    '<text x="'+(W-R)+'" y="'+(H-8)+'" fill="#9aa7b4" font-size="13" text-anchor="end" font-family="Inter">Year '+years+'</text>';
}
function calcCost(){
  var sip=+document.getElementById("i-sip").value,
      yrs=+document.getElementById("i-yrs").value,
      ret=+document.getElementById("i-ret").value,
      idx=+document.getElementById("i-idx").value,
      act=+document.getElementById("i-act").value;
  document.getElementById("o-sip").textContent=inr(sip);
  document.getElementById("o-yrs").textContent=yrs+" years";
  document.getElementById("o-ret").textContent=ret+"% / yr";
  document.getElementById("o-idx").textContent=idx.toFixed(2)+"%";
  document.getElementById("o-act").textContent=act.toFixed(2)+"%";
  var sI=series(sip,yrs,ret-idx), sA=series(sip,yrs,ret-act);
  var sInv=sI.map(function(_,i){return sip*12*i;});
  var fvI=sI[sI.length-1], fvA=sA[sA.length-1];
  document.getElementById("r-inv").textContent=inrShort(sip*yrs*12);
  document.getElementById("r-idx").textContent=inrShort(fvI);
  document.getElementById("r-act").textContent=inrShort(fvA);
  document.getElementById("r-loss").textContent=inrShort(Math.max(0,fvI-fvA));
  document.getElementById("r-loss-pct").textContent=fvI>0?((fvI-fvA)/fvI*100).toFixed(1)+"%":"—";
  drawChart(sI,sA,sInv,yrs);
}
if(document.getElementById("i-sip")){
["i-sip","i-yrs","i-ret","i-idx","i-act"].forEach(function(id){
  document.getElementById(id).addEventListener("input",calcCost);
});
calcCost();
}

/* SIP calculator */
function sipRun(amt,years,retPct,stepPct){
  var r=Math.pow(1+retPct/100,1/12)-1, bal=0, invested=0, val=[0], inv=[0], lastAmt=amt;
  for(var y=0;y<years;y++){
    var amtY=amt*Math.pow(1+stepPct/100,y);
    lastAmt=amtY;
    for(var m=0;m<12;m++){bal=(bal+amtY)*(1+r); invested+=amtY;}
    val.push(bal); inv.push(invested);
  }
  return {val:val,inv:inv,total:bal,invested:invested,lastAmt:lastAmt};
}
function drawSipChart(valS,invS,years){
  var W=520,H=220,L=8,R=8,T=14,B=30;
  var max=Math.max(valS[valS.length-1],invS[invS.length-1])*1.06||1;
  function pt(s,i){return [L+i/(s.length-1)*(W-L-R), H-B-(s[i]/max)*(H-T-B)];}
  function path(s){return s.map(function(v,i){var p=pt(s,i);return (i?"L":"M")+p[0].toFixed(1)+","+p[1].toFixed(1);}).join(" ");}
  var area=path(valS)+" L"+(W-R)+","+(H-B)+" L"+L+","+(H-B)+" Z";
  var grid="";
  [0.25,0.5,0.75,1].forEach(function(f){
    var y=H-B-f*(H-T-B);
    grid+='<line x1="'+L+'" y1="'+y+'" x2="'+(W-R)+'" y2="'+y+'" stroke="rgba(255,255,255,.13)"/>';
  });
  var endV=pt(valS,valS.length-1), endI=pt(invS,invS.length-1);
  document.getElementById("sip-chart").innerHTML=
    grid+
    '<path class="cc-area" d="'+area+'" fill="rgba(139,139,245,.18)"/>'+
    '<path d="'+path(invS)+'" fill="none" stroke="#7d8a99" stroke-width="2" stroke-dasharray="5 5" stroke-linecap="round"/>'+
    '<path class="cc-line" d="'+path(valS)+'" fill="none" stroke="#8b8bf5" stroke-width="3.5" stroke-linecap="round"/>'+
    '<circle cx="'+endV[0]+'" cy="'+endV[1]+'" r="5" fill="#8b8bf5"/>'+
    '<circle cx="'+endI[0]+'" cy="'+endI[1]+'" r="5" fill="#7d8a99"/>'+
    '<text x="'+L+'" y="'+(H-8)+'" fill="#9aa7b4" font-size="13" font-family="Inter">Year 0</text>'+
    '<text x="'+(W-R)+'" y="'+(H-8)+'" fill="#9aa7b4" font-size="13" text-anchor="end" font-family="Inter">Year '+years+'</text>';
}
var sipTween=0;
function calcSip(){
  var amt=+document.getElementById("s-amt").value,
      yrs=+document.getElementById("s-yrs").value,
      ret=+document.getElementById("s-ret").value,
      step=+document.getElementById("s-step").value;
  document.getElementById("o-s-amt").textContent=inr(amt);
  document.getElementById("o-s-yrs").textContent=yrs+(yrs===1?" year":" years");
  document.getElementById("o-s-ret").textContent=ret+"% / yr";
  document.getElementById("o-s-step").textContent=step+"%"+(step?" / yr":"");
  document.querySelectorAll(".presets button").forEach(function(b){
    b.setAttribute("aria-pressed",+b.dataset.amt===amt);
  });
  var res=sipRun(amt,yrs,ret,step);
  var gain=Math.max(0,res.total-res.invested);
  document.getElementById("s-total").textContent=inrShort(res.total);
  document.getElementById("s-inv").textContent=inrShort(res.invested);
  document.getElementById("s-gain").textContent=inrShort(gain);
  document.getElementById("s-last-lbl").textContent=step?"Monthly SIP in the final year":"Monthly SIP (unchanged)";
  document.getElementById("s-last").textContent=inr(res.lastAmt);
  var pctInv=res.total>0?(res.invested/res.total*100):100;
  var splitInv=document.getElementById("s-split-inv"), splitGain=document.getElementById("s-split-gain");
  splitInv.style.width=pctInv+"%"; splitGain.style.width=(100-pctInv)+"%";
  splitInv.textContent=pctInv>=18?"Invested "+Math.round(pctInv)+"%":"";
  splitGain.textContent=(100-pctInv)>=18?"Gains "+Math.round(100-pctInv)+"%":"";
  document.getElementById("s-split").setAttribute("aria-label",
    "Of the estimated "+inrShort(res.total)+", you invest "+inrShort(res.invested)+" and estimated gains are "+inrShort(gain));
  var low=Math.max(0,ret-2), high=ret+2;
  document.getElementById("s-low-lbl").textContent="If return is "+low+"%";
  document.getElementById("s-mid-lbl").textContent="At "+ret+"%";
  document.getElementById("s-high-lbl").textContent="If return is "+high+"%";
  document.getElementById("s-low").textContent=inrShort(sipRun(amt,yrs,low,step).total);
  document.getElementById("s-mid").textContent=inrShort(res.total);
  document.getElementById("s-high").textContent=inrShort(sipRun(amt,yrs,high,step).total);
  drawSipChart(res.val,res.inv,yrs);
}
if(document.getElementById("s-amt")){
["s-amt","s-yrs","s-ret","s-step"].forEach(function(id){
  document.getElementById(id).addEventListener("input",function(){cancelAnimationFrame(sipTween);calcSip();});
});
document.querySelectorAll(".presets button").forEach(function(b){
  b.addEventListener("click",function(){
    /* glide to the new amount so the total, bar and chart visibly grow or shrink */
    var input=document.getElementById("s-amt"),from=+input.value,to=+b.dataset.amt,t0=null;
    cancelAnimationFrame(sipTween);
    if(window.__RM||from===to){input.value=to;calcSip();return;}
    sipTween=requestAnimationFrame(function f(t){
      if(t0===null)t0=t;
      var p=Math.min(1,(t-t0)/600),e=1-Math.pow(1-p,3);
      input.value=p<1?from+(to-from)*e:to;
      calcSip();
      document.querySelectorAll(".presets button").forEach(function(x){x.setAttribute("aria-pressed",x===b);});
      if(p<1)sipTween=requestAnimationFrame(f);
    });
  });
});
calcSip();
}

/* Direct vs Regular calculator */
function calcDirect(){
  var lump=+document.getElementById("d-lump").value,
      sip=+document.getElementById("d-sip").value,
      yrs=+document.getElementById("d-yrs").value,
      ret=+document.getElementById("d-ret").value,
      dir=+document.getElementById("d-direct").value,
      reg=Math.max(dir,+document.getElementById("d-regular").value);
  document.getElementById("o-d-lump").textContent=inr(lump);
  document.getElementById("o-d-sip").textContent=inr(sip);
  document.getElementById("o-d-yrs").textContent=yrs+(yrs===1?" year":" years");
  document.getElementById("o-d-ret").textContent=ret+"% / yr";
  document.getElementById("o-d-direct").textContent=dir.toFixed(2)+"%";
  document.getElementById("o-d-regular").textContent=(+document.getElementById("d-regular").value).toFixed(2)+"%";
  var gap=reg-dir;
  document.getElementById("d-gap-lbl").textContent=
    "Fee gap "+gap.toFixed(2)+"% a year — you save about "+inr(gap*1000)+" a year on every ₹1 lakh invested, and the saving grows as your corpus grows.";
  var yrWord=yrs+(yrs===1?" year":" years");
  /* lumpsum */
  var lumpD=lump*Math.pow(1+(ret-dir)/100,yrs),
      lumpR=lump*Math.pow(1+(ret-reg)/100,yrs),
      lumpYr1=lump*(Math.pow(1+(ret-dir)/100,1)-Math.pow(1+(ret-reg)/100,1)),
      lumpStartFinal=yrs>1?lump*Math.pow(1+(ret-dir)/100,yrs-1):lump;
  document.getElementById("d-lump-save").textContent=inrShort(lumpD-lumpR);
  document.getElementById("d-lump-save-lbl").textContent="extra you keep in Direct over "+yrWord;
  document.getElementById("d-lump-direct").textContent=inrShort(lumpD);
  document.getElementById("d-lump-regular").textContent=inrShort(lumpR);
  document.getElementById("d-lump-yr1").textContent=inr(lumpYr1);
  document.getElementById("d-lump-final-lbl").textContent="Saving in year "+yrs+" alone (approx.)";
  document.getElementById("d-lump-final").textContent=inr(yrs>1?lumpStartFinal*gap/100:lumpYr1);
  /* SIP (reuses the monthly series helper) */
  var sD=series(sip,yrs,ret-dir), sR=series(sip,yrs,ret-reg);
  var sipD=sD[sD.length-1], sipR=sR[sR.length-1];
  var sD1=series(sip,1,ret-dir), sR1=series(sip,1,ret-reg);
  var sipYr1=sD1[1]-sR1[1];
  var sipStartFinal=yrs>1?sD[yrs-1]:0;
  document.getElementById("d-sip-save").textContent=inrShort(sipD-sipR);
  document.getElementById("d-sip-save-lbl").textContent="extra you keep in Direct over "+yrWord+" (you invest "+inrShort(sip*yrs*12)+")";
  document.getElementById("d-sip-direct").textContent=inrShort(sipD);
  document.getElementById("d-sip-regular").textContent=inrShort(sipR);
  document.getElementById("d-sip-yr1").textContent=inr(sipYr1);
  document.getElementById("d-sip-final-lbl").textContent="Saving in year "+yrs+" alone (approx.)";
  document.getElementById("d-sip-final").textContent=inr(yrs>1?sipStartFinal*gap/100:sipYr1);
}
if(document.getElementById("d-lump")){
["d-lump","d-sip","d-yrs","d-ret","d-direct","d-regular"].forEach(function(id){
  document.getElementById(id).addEventListener("input",calcDirect);
});
calcDirect();
}

/* Tax calculator + split bar */
function calcTax(){
  var gain=Math.max(0,+document.getElementById("t-gain").value||0),
      hold=document.getElementById("t-hold").value,
      used=Math.min(125000,Math.max(0,+document.getElementById("t-used").value||0));
  var exempt=0,taxable=gain,rate,note;
  if(hold==="lt"){
    exempt=Math.min(gain,125000-used); taxable=gain-exempt; rate=0.125;
    note="12.5% + 4% cess = 13% effective on the taxable part. Using the ₹1.25 lakh exemption each year can cut this further — mind exit loads.";
  }else{
    rate=0.20;
    note="20% + 4% cess = 20.8% effective, no exemption. Crossing 12 months usually cuts the rate sharply.";
  }
  var tax=taxable*rate*1.04;
  document.getElementById("t-exempt-lbl").textContent=hold==="lt"?"Tax-free under ₹1.25L exemption":"Exemption (none for STCG)";
  document.getElementById("t-exempt").textContent=inr(exempt);
  document.getElementById("t-taxable").textContent=inr(taxable);
  document.getElementById("t-tax").textContent=inr(tax);
  document.getElementById("t-note").textContent=note;
  var keep=gain-tax;
  var pctTax=gain>0?(tax/gain*100):0, pctKeep=100-pctTax;
  document.getElementById("t-bar").innerHTML=
    '<div style="display:flex;height:34px;border-radius:10px;overflow:hidden;margin-top:12px" role="img" aria-label="Of your gain, you keep '+inr(keep)+' and pay '+inr(tax)+' in tax">'+
    '<div style="width:'+pctKeep+'%;background:#7c7cf4;display:grid;place-items:center;color:#0b0d18;font-size:13px;font-weight:600;min-width:0;overflow:hidden;white-space:nowrap">'+(pctKeep>=34?"You keep "+inrShort(keep):pctKeep>=16?"You keep":"")+'</div>'+
    (tax>0?'<div style="width:'+pctTax+'%;background:#d97a5c;display:grid;place-items:center;color:#0b0d18;font-size:13px;font-weight:600;min-width:0;overflow:hidden;white-space:nowrap">'+(pctTax>=24?"Tax "+inrShort(tax):pctTax>=11?"Tax":"")+'</div>':'')+
    '</div>';
}
if(document.getElementById("t-gain")){
["t-gain","t-hold","t-used"].forEach(function(id){
  document.getElementById(id).addEventListener("input",calcTax);
  document.getElementById(id).addEventListener("change",calcTax);
});
calcTax();
}

/* After Back, or reopening a tab, the browser puts old values back into the fields
   without firing "input". Work everything out again so results match the fields. */
function syncFields(){
  if(document.getElementById("i-sip"))calcCost();
  if(document.getElementById("s-amt"))calcSip();
  if(document.getElementById("d-lump"))calcDirect();
  if(document.getElementById("t-gain"))calcTax();
}
document.addEventListener("DOMContentLoaded",syncFields);
window.addEventListener("pageshow",syncFields);
