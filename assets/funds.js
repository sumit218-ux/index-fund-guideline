/* All major index funds + compare across AMCs (fees: AMFI 18-21 Dec 2026; other figures: 30 Nov-17 Dec 2026) */
(function(){
  var CATS={
    n50:{label:"Nifty 50",stocks:"50",unit:"giants",risk:3,role:"Broad, large-cap",desc:"India's 50 largest, most liquid companies — about 53% of the market. Usually the lowest fees and tightest tracking."},
    sensex:{label:"BSE Sensex",stocks:"30",unit:"giants",risk:3,role:"Broad, large-cap",desc:"BSE's 30 blue-chip companies. Almost the same basket as Nifty 50 — holding both mostly repeats the same stocks."},
    next50:{label:"Nifty Next 50",stocks:"50",unit:"next in line",risk:4,role:"Narrower, large-cap",desc:"Companies ranked 51-100 — many are future Nifty 50 candidates. No overlap with Nifty 50; together they make the Nifty 100. Bigger swings."},
    n100:{label:"Nifty 100",stocks:"100",unit:"large-caps",risk:3,role:"Broad, large-cap",desc:"Nifty 50 + Next 50 in one fund. Covers all the large-caps with one SIP."},
    lm250:{label:"Nifty LargeMidcap 250",stocks:"250",unit:"large + mid",risk:4,role:"Broad, large + mid",desc:"100 large-caps + 150 mid-caps, roughly half-half by design. More mid-cap weight than Nifty 500, no small-caps."},
    n500:{label:"Nifty 500 / BSE 500",stocks:"500",unit:"companies",risk:3,role:"Broad, whole market",desc:"About 92% of India's free-float market: large + mid + small in market weights. The closest thing to owning the whole market in one fund."},
    total:{label:"Total Market",stocks:"~750",unit:"companies",risk:4,role:"Broad, whole market",desc:"Nifty 500 plus ~250 micro-caps (or the BSE equivalent). The widest basket available — but these funds are new, small and pricier."},
    mid150:{label:"Nifty Midcap 150",stocks:"150",unit:"mid-caps",risk:5,role:"Narrower, higher swings",desc:"Companies ranked 101-250. Faster growth at times, with much deeper falls than large-caps."},
    small250:{label:"Nifty Smallcap 250",stocks:"250",unit:"small-caps",risk:5,role:"Narrower, higher swings",desc:"Companies ranked 251-500. The most volatile broad index here — can fall 50%+ and stay down for years."},
    ms400:{label:"Nifty MidSmallcap 400",stocks:"400",unit:"mid + small",risk:5,role:"Narrower, higher swings",desc:"Midcap 150 + Smallcap 250 with no large-caps at all. Pure smaller-company exposure; funds are brand new and tiny."},
    intl:{label:"International (US)",stocks:"100-500",unit:"US companies",risk:4,role:"Diversifier",desc:"S&P 500 (broad US) and Nasdaq 100 (US tech-heavy) via Indian index funds/FoF. Adds currency and country diversification; tax treatment differs from Indian equity funds."}
  };
  /* n=name a=AMC c=category ter=Direct TER% reg=Regular TER% aum=Rs cr te=tracking error% td=tracking diff 1Y% sip=min SIP exit note */
  var F=[
    {n:"Navi Nifty 50 Index Fund",a:"Navi",c:"n50",ter:0.10,reg:0.34,aum:4602,te:0.03,td:-0.09,sip:100,exit:"Nil",note:"Lowest Direct fee in this list."},
    {n:"Kotak Nifty 50 Index Fund",a:"Kotak Mahindra",c:"n50",ter:0.13,reg:0.39,aum:1240,te:0.06,td:-0.12,exit:"Nil"},
    {n:"Bandhan Nifty 50 Index Fund",a:"Bandhan",c:"n50",ter:0.14,reg:0.64,aum:3153,te:0.03,td:-0.15,sip:100,exit:"Nil",note:"Long, tight tracking record."},
    {n:"Nippon India Index Fund - Nifty 50 Plan",a:"Nippon India",c:"n50",ter:0.14,reg:0.48,aum:4198,te:0.03},
    {n:"SBI Nifty Index Fund",a:"SBI",c:"n50",ter:0.23,reg:0.43,aum:15314,te:0.02,exit:"0.20% within 15 days"},
    {n:"Motilal Oswal Nifty 50 Index Fund",a:"Motilal Oswal",c:"n50",ter:0.23,aum:1000,te:0.03},
    {n:"UTI Nifty 50 Index Fund",a:"UTI",c:"n50",ter:0.22,reg:0.32,aum:32931,te:0.02,sip:100,exit:"Nil",note:"Largest Nifty 50 index fund."},
    {n:"ICICI Prudential Nifty 50 Index Fund",a:"ICICI Prudential",c:"n50",ter:0.23,reg:0.44,aum:18878,te:0.03},
    {n:"HDFC Nifty 50 Index Fund",a:"HDFC",c:"n50",ter:0.29,reg:0.44,aum:25667,te:0.02,note:"Second-largest; priciest of the big Nifty 50 funds."},

    {n:"Axis BSE Sensex Index Fund",a:"Axis",c:"sensex",ter:0.19,aum:59,te:0.14,note:"Very small fund."},
    {n:"Nippon India Index Fund - BSE Sensex Plan",a:"Nippon India",c:"sensex",ter:0.21,aum:1021,te:0.01},
    {n:"ICICI Prudential BSE Sensex Index Fund",a:"ICICI Prudential",c:"sensex",ter:0.22,aum:2004,te:0.01},
    {n:"UTI BSE Sensex Index Fund",a:"UTI",c:"sensex",ter:0.22,aum:214,te:0.01},
    {n:"HDFC BSE Sensex Index Fund",a:"HDFC",c:"sensex",ter:0.23,aum:9352,te:0.03,note:"Largest Sensex index fund."},

    {n:"Edelweiss Nifty Next 50 Index Fund",a:"Edelweiss",c:"next50",ter:0.22,aum:337},
    {n:"Kotak Nifty Next 50 Index Fund",a:"Kotak Mahindra",c:"next50",ter:0.26,aum:1550},
    {n:"DSP Nifty Next 50 Index Fund",a:"DSP",c:"next50",ter:0.37,reg:1.02,aum:1385},
    {n:"HDFC Nifty Next 50 Index Fund",a:"HDFC",c:"next50",ter:0.37,reg:0.74,aum:2816,te:0.05},
    {n:"ICICI Prudential Nifty Next 50 Index Fund",a:"ICICI Prudential",c:"next50",ter:0.39,reg:0.78,aum:10499,te:0.14,note:"Largest Next 50 fund by far."},
    {n:"SBI Nifty Next 50 Index Fund",a:"SBI",c:"next50",ter:0.40,reg:0.78,aum:2302},
    {n:"UTI Nifty Next 50 Index Fund",a:"UTI",c:"next50",ter:0.44,reg:0.90,aum:7937,te:0.04,note:"Tightest tracking here; higher fee."},

    {n:"Bandhan Nifty 100 Index Fund",a:"Bandhan",c:"n100",ter:0.21,aum:309,te:0.02,td:-0.18},
    {n:"Axis Nifty 100 Index Fund",a:"Axis",c:"n100",ter:0.25,aum:2282,te:0.03,td:-0.25,note:"Largest Nifty 100 fund."},
    {n:"HDFC Nifty 100 Index Fund",a:"HDFC",c:"n100",ter:0.35,reg:0.81,aum:534,te:0.04,td:-0.35,sip:100,exit:"Nil"},

    {n:"Edelweiss Nifty LargeMidcap 250 Index Fund",a:"Edelweiss",c:"lm250",ter:0.19,reg:0.89,aum:374},
    {n:"HDFC Nifty LargeMidcap 250 Index Fund",a:"HDFC",c:"lm250",ter:0.27,reg:0.72,aum:510,te:0.04,td:-0.29,exit:"Nil",note:"Largest in this category."},
    {n:"ICICI Prudential Nifty LargeMidcap 250 Index Fund",a:"ICICI Prudential",c:"lm250",ter:0.31,reg:0.81,aum:328},
    {n:"Mirae Asset Nifty LargeMidcap 250 Index Fund",a:"Mirae Asset",c:"lm250",ter:0.41,reg:0.96,aum:38,te:0.06,td:-0.41,exit:"Nil",note:"Very small fund."},

    {n:"Axis Nifty 500 Index Fund",a:"Axis",c:"n500",ter:0.16,reg:1.11,aum:350,te:0.19,exit:"0.25% within 15 days",note:"Cheapest Nifty 500 fund; tracking has been looser."},
    {n:"Motilal Oswal Nifty 500 Index Fund",a:"Motilal Oswal",c:"n500",ter:0.22,reg:0.99,aum:3484,te:0.04,exit:"1% within 15 days",note:"Largest and oldest Nifty 500 fund (since 2019)."},
    {n:"DSP Nifty 500 Index Fund",a:"DSP",c:"n500",ter:0.32,aum:19,te:0.13,note:"Brand new and tiny."},
    {n:"SBI Nifty 500 Index Fund",a:"SBI",c:"n500",ter:0.34,reg:0.79,aum:813,te:0.03},
    {n:"HDFC BSE 500 Index Fund",a:"HDFC",c:"n500",ter:0.34,reg:0.83,aum:359,exit:"Nil",note:"Tracks BSE 500, not Nifty 500 - a similar but different 500."},
    {n:"ICICI Prudential Nifty 500 Index Fund",a:"ICICI Prudential",c:"n500",ter:0.29,aum:116,te:0.15,note:"Newer, smaller fund."},

    {n:"Aditya Birla Sun Life BSE Total Market Index Fund",a:"Aditya Birla Sun Life",c:"total",ter:0.26,aum:81,note:"New fund. AMFI showed 2.16% on 20 Dec 2026, mostly statutory levies - check the current fee before investing."},
    {n:"Angel One Nifty Total Market Index Fund",a:"Angel One",c:"total",ter:0.33,aum:65,note:"Small fund."},
    {n:"Mirae Asset Nifty Total Market Index Fund",a:"Mirae Asset",c:"total",ter:0.40,aum:39,note:"Very small fund."},
    {n:"Groww Nifty Total Market Index Fund",a:"Groww",c:"total",ter:0.65,aum:395,note:"Largest Total Market fund, but pricey for an index fund."},
    {n:"Bandhan Nifty Total Market Index Fund",a:"Bandhan",c:"total",ter:0.64,aum:47,note:"Small fund; high fee for passive."},

    {n:"Tata Nifty Midcap 150 Index Fund",a:"Tata",c:"mid150",ter:0.26,aum:369},
    {n:"HDFC Nifty Midcap 150 Index Fund",a:"HDFC",c:"mid150",ter:0.37,reg:0.85,aum:767},
    {n:"ICICI Prudential Nifty Midcap 150 Index Fund",a:"ICICI Prudential",c:"mid150",ter:0.38,reg:1.10,aum:1339,te:0.05,td:-0.28,sip:100,exit:"Nil"},
    {n:"Motilal Oswal Nifty Midcap 150 Index Fund",a:"Motilal Oswal",c:"mid150",ter:0.38,aum:4371,sip:500,exit:"1% within 15 days",note:"Largest Midcap 150 index fund."},
    {n:"Nippon India Nifty Midcap 150 Index Fund",a:"Nippon India",c:"mid150",ter:0.40,reg:0.92,aum:2886},
    {n:"DSP Nifty Midcap 150 Index Fund",a:"DSP",c:"mid150",ter:0.41},

    {n:"HDFC Nifty Smallcap 250 Index Fund",a:"HDFC",c:"small250",ter:0.39,reg:0.86,aum:786,sip:100,exit:"Nil",note:"Cheapest Smallcap 250 fund here."},
    {n:"Motilal Oswal Nifty Smallcap 250 Index Fund",a:"Motilal Oswal",c:"small250",ter:0.44,reg:1.17,aum:1261},
    {n:"Nippon India Nifty Smallcap 250 Index Fund",a:"Nippon India",c:"small250",ter:0.46,reg:1.07,aum:3377,note:"Largest Smallcap 250 index fund."},
    {n:"SBI Nifty Smallcap 250 Index Fund",a:"SBI",c:"small250",ter:0.48,aum:1759},

    {n:"Navi Nifty MidSmallcap 400 Index Fund",a:"Navi",c:"ms400",ter:0.54,reg:1.42,aum:14,sip:100,exit:"Nil",note:"Launched Dec 2025 - tiny; no track record yet."},
    {n:"Zerodha Nifty MidSmallcap400 50:50 Index Fund",a:"Zerodha",c:"ms400",ter:0.70,aum:20,note:"50:50 mid/small weighting (not market-cap); launched 2026, tiny."},

    {n:"Motilal Oswal Nasdaq 100 Fund of Fund",a:"Motilal Oswal",c:"intl",ter:0.19,reg:0.47,aum:8257,note:"Fund-of-fund feeding its Nasdaq 100 ETF; US tech-heavy."},
    {n:"ICICI Prudential Nasdaq 100 Index Fund",a:"ICICI Prudential",c:"intl",ter:0.69,aum:3229},
    {n:"Motilal Oswal S&P 500 Index Fund",a:"Motilal Oswal",c:"intl",ter:0.64,aum:4205,sip:500,exit:"1% within 7 days",note:"Broad US market, 500 companies."}
  ];
  F.forEach(function(f,i){f.id=i;});
  var selected=[]; /* fund ids, max 4 */
  var example=true; /* the comparison shown on arrival; replaced by the first fund someone picks */
  var activeCat="all";
  var PAGE=9,limit=PAGE; /* cards shown before "Show more" */
  var grid=document.getElementById("fund-grid");
  if(!grid)return;
  var chipsEl=document.getElementById("fund-chips"),
      searchEl=document.getElementById("fund-search"),
      amcEl=document.getElementById("fund-amc"),
      sortEl=document.getElementById("fund-sort"),
      countEl=document.getElementById("fund-count"),
      tray=document.getElementById("compare-tray"),
      trayNames=document.getElementById("tray-names"),
      out=document.getElementById("compare-out"),
      insight=document.getElementById("compare-insight"),
      moreEl=document.getElementById("fund-more"),
      moreBtn=moreEl.querySelector("button");

  function esc(s){return String(s).replace(/[&<>"]/g,function(ch){return {"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[ch];});}
  function fmtAum(v){return v==null?"—":"₹"+v.toLocaleString("en-IN")+" cr";}
  function fmtPct(v){return v==null?"—":v.toFixed(2)+"%";}
  function dots(r){var h="";for(var i=1;i<=5;i++)h+='<i class="'+(i<=r?"on":"")+'"></i>';return h;}

  /* category guide cards */
  var catGrid=document.getElementById("cat-grid");
  Object.keys(CATS).forEach(function(k){
    var c=CATS[k],count=F.filter(function(f){return f.c===k;}).length;
    var b=document.createElement("button");
    b.type="button";b.className="cat-card";b.setAttribute("data-cat",k);
    b.innerHTML='<h3>'+esc(c.label)+'</h3><span class="desc">'+esc(c.desc)+'</span>'+
      '<span class="risk-dots" role="img" aria-label="Relative volatility '+c.risk+' out of 5">'+dots(c.risk)+'</span>'+
      '<span class="see">See '+count+' funds</span>';
    b.addEventListener("click",function(){setCat(k);document.getElementById("fund-grid").scrollIntoView({behavior:window.__RM?"auto":"smooth",block:"start"});});
    catGrid.appendChild(b);
  });

  /* filter chips */
  function chip(k,label){
    var b=document.createElement("button");
    b.type="button";b.className="chip";b.textContent=label;b.setAttribute("data-cat",k);
    b.setAttribute("aria-pressed",k===activeCat?"true":"false");
    b.addEventListener("click",function(){setCat(k);});
    chipsEl.appendChild(b);
  }
  chip("all","All indices ("+F.length+")");
  Object.keys(CATS).forEach(function(k){chip(k,CATS[k].label);});
  function setCat(k){
    activeCat=k;
    chipsEl.querySelectorAll(".chip").forEach(function(b){b.setAttribute("aria-pressed",b.getAttribute("data-cat")===k?"true":"false");});
    resetRender();
  }

  /* AMC dropdown */
  var amcs=[];F.forEach(function(f){if(amcs.indexOf(f.a)<0)amcs.push(f.a);});amcs.sort();
  amcs.forEach(function(a){var o=document.createElement("option");o.value=a;o.textContent=a;amcEl.appendChild(o);});

  /* Search word by word, so "hdfc small cap", "nifty500" and "hdfc mutual fund" all work.
     Numbers match whole: 50 must not find 500 or 250. */
  function words(s){
    return s.toLowerCase().replace(/&/g,"").replace(/([a-z])(?=\d)|(\d)(?=[a-z])/g,"$& ").split(/[^a-z0-9]+/).filter(Boolean);
  }
  var FILLER=["index","mutual","fund","funds","mf","amc","direct","growth","plan"],numbers={};
  F.forEach(function(f){
    f.words=words(f.n+" "+f.a+" "+CATS[f.c].label);
    f.words.forEach(function(w){if(/^\d/.test(w))numbers[w]=1;});
  });
  function hasWord(f,q){
    return f.words.some(function(w){
      if(/^\d/.test(q))return numbers[q]?w===q:w.indexOf(q)===0;
      return w.indexOf(q)===0||(q.length>2&&w.indexOf(q)>0);
    });
  }

  function visible(){
    var q=words(searchEl.value||"").filter(function(w){return FILLER.indexOf(w)<0;}),amc=amcEl.value;
    var list=F.filter(function(f){
      if(activeCat!=="all"&&f.c!==activeCat)return false;
      if(amc&&f.a!==amc)return false;
      if(!q.every(function(w){return hasWord(f,w);}))return false;
      return true;
    });
    var s=sortEl.value;
    list.sort(function(x,y){
      if(s==="aum")return (y.aum||0)-(x.aum||0);
      if(s==="te")return (x.te==null?99:x.te)-(y.te==null?99:y.te);
      if(s==="name")return x.n<y.n?-1:1;
      return x.ter-y.ter;
    });
    return list;
  }

  /* cards glide to their new place; new ones rise in */
  var canMove=!window.__RM&&!!Element.prototype.animate;
  function render(){
    var old={},vh=window.innerHeight;
    if(canMove)grid.querySelectorAll("[data-fund]").forEach(function(c){old[c.dataset.fund]=c.getBoundingClientRect();});
    draw();
    if(!canMove||!drawn){drawn=true;return;}
    var n=0;
    grid.querySelectorAll("[data-fund]").forEach(function(c){
      var b=c.getBoundingClientRect(),a=old[c.dataset.fund];
      if(b.bottom<-200||b.top>vh+400)return;
      if(a){
        var dx=a.left-b.left,dy=Math.max(-vh,Math.min(vh,a.top-b.top));
        if(dx||dy)c.animate([{transform:"translate("+dx+"px,"+dy+"px)"},{transform:"none"}],{duration:450,easing:"cubic-bezier(.22,.61,.36,1)"});
      }else c.animate([{opacity:0,transform:"translateY(22px)"},{opacity:1,transform:"none"}],
        {duration:420,delay:Math.min(n++,8)*45,easing:"cubic-bezier(.22,.61,.36,1)",fill:"backwards"});
    });
  }
  var drawn=false;
  function draw(){
    var all=visible(),list=all.slice(0,limit),left=all.length-list.length;
    moreEl.hidden=left<=0;
    moreBtn.textContent="Show "+Math.min(PAGE,left)+" more funds ("+left+" left)";
    countEl.innerHTML="Showing <b>"+list.length+"</b> of "+all.length+(all.length<F.length?" matching":"")+" funds"+
      (activeCat!=="all"?" in <b>"+esc(CATS[activeCat].label)+"</b>":"")+
      ". Direct Plan, Growth. Fees from AMFI, 18–21 Dec 2026.";
    grid.innerHTML="";
    if(!list.length){
      grid.innerHTML='<div class="empty-compare" style="grid-column:1/-1"><b>No funds match.</b> Clear the search or pick another index / AMC.</div>';
      return;
    }
    list.forEach(function(f){
      var sel=!example&&selected.indexOf(f.id)>-1,full=!example&&selected.length>=4;
      var card=document.createElement("article");
      card.className="fund-card"+(sel?" selected":"");
      card.dataset.fund=f.id;
      card.innerHTML=
        '<div><span class="tag">'+esc(CATS[f.c].label)+'</span></div>'+
        '<h3>'+esc(f.n)+'</h3>'+
        '<div class="fund-fee"><b>'+f.ter.toFixed(2)+'%</b><span>Direct fee a year<br>₹'+Math.round(f.ter*1000)+' on every ₹1 lakh</span></div>'+
        '<div class="fund-metrics">'+
          '<div><span>Fund size</span><b>'+fmtAum(f.aum)+'</b></div>'+
          '<div><span>Tracking error</span><b>'+fmtPct(f.te)+'</b></div>'+
          '<div><span>Regular fee</span><b>'+fmtPct(f.reg)+'</b></div>'+
          '<div><span>Min SIP</span><b>'+(f.sip?"₹"+f.sip.toLocaleString("en-IN"):"—")+'</b></div>'+
        '</div>'+
        '<p class="risk-dots">Very High risk, volatility '+dots(CATS[f.c].risk)+'</p>'+
        (f.note?'<p class="fund-note">'+esc(f.note)+'</p>':'')+
        '<div class="compare-btn"><button type="button" aria-pressed="'+sel+'" '+
          ((!sel&&full)?"disabled":"")+'>'+
          (sel?"Remove from comparison":(full?"Comparison full (4 max)":"Compare"))+
        '</button></div>';
      card.querySelector("button").addEventListener("click",function(){toggle(f.id);});
      grid.appendChild(card);
    });
  }

  function resetRender(){limit=PAGE;render();}
  moreBtn.addEventListener("click",function(){
    var first=grid.children.length;
    limit+=PAGE;render();
    var next=grid.children[first];
    if(next){next.tabIndex=-1;next.focus({preventScroll:true});}
  });

  function toggle(id,fromComparison){
    if(example){example=false;if(!fromComparison)selected=[];}
    var i=selected.indexOf(id);
    if(i>-1)selected.splice(i,1);
    else if(selected.length<4)selected.push(id);
    render();renderCompare();
  }

  /* best value, so funds that tie all get the badge */
  function bestVal(list,key,lowest){
    var bv=null;
    list.forEach(function(f){
      var v=f[key];if(v==null)return;
      if(bv===null||(lowest?v<bv:v>bv))bv=v;
    });
    return bv;
  }

  var shown=null;
  function renderCompare(){
    drawCompare();
    var before=shown;shown=selected.slice();
    if(!canMove||!before)return;
    var n=0;
    out.querySelectorAll(".cmp-card").forEach(function(c,i){
      if(before.indexOf(selected[i])>-1)return;
      var o={duration:500,delay:120+90*n++,easing:"cubic-bezier(.22,.61,.36,1)",fill:"backwards"};
      c.animate([{opacity:0,transform:"translateY(26px)"},{opacity:1,transform:"none"}],o);
      c.querySelectorAll(".best").forEach(function(b){
        b.style.display="inline-block";
        b.animate([{transform:"scale(0)"},{transform:"scale(1.18)",offset:.7},{transform:"scale(1)"}],{duration:420,delay:o.delay+380,easing:"ease-out",fill:"backwards"});
      });
    });
  }
  function drawCompare(){
    var list=selected.map(function(id){return F[id];});
    if(list.length&&!example){
      tray.classList.add("show");
      trayNames.innerHTML="<b>"+list.length+" of 4:</b> "+list.map(function(f){return esc(f.a+" "+CATS[f.c].label);}).join(" · ");
    }else tray.classList.remove("show");

    if(list.length<2){
      out.innerHTML='<div class="empty-compare"><b>Pick at least 2 funds above</b>, or tap a ready-made comparison. The lowest fee, lowest tracking error and largest fund are marked.</div>';
      insight.innerHTML="";
      return;
    }
    var bFee=bestVal(list,"ter",true),bAum=bestVal(list,"aum",false),bTe=bestVal(list,"te",true);
    function row(label,val,best){
      return '<div class="cmp-row"><span>'+label+'</span><b>'+val+(best?'<span class="best">'+best+'</span>':'')+'</b></div>';
    }
    var html=(example?'<p class="lede">An example to start with. Pick your own funds above and they replace these.</p>':'')+'<div class="compare-grid c'+list.length+'">';
    list.forEach(function(f){
      html+='<article class="cmp-card"><span class="tag">'+esc(CATS[f.c].label)+'</span>'+
        '<h3>'+esc(f.n)+'</h3>'+
        '<div>'+
        row("Direct fee (TER)",f.ter.toFixed(2)+"% / yr",f.ter===bFee&&"Lowest")+
        row("Cost per ₹1 lakh / yr","₹"+Math.round(f.ter*1000).toLocaleString("en-IN"),false)+
        row("Regular fee",fmtPct(f.reg),false)+
        row("Tracking error (1Y)",f.te==null?"Not in snapshot":fmtPct(f.te),f.te!=null&&f.te===bTe&&"Lowest")+
        row("Tracking difference (1Y)",f.td==null?"Not in snapshot":f.td.toFixed(2)+"%",false)+
        row("Fund size (AUM)",fmtAum(f.aum),f.aum!=null&&f.aum===bAum&&"Largest")+
        row("Minimum SIP",f.sip?"₹"+f.sip.toLocaleString("en-IN"):"Check scheme",false)+
        row("Exit load",f.exit?esc(f.exit):"Check scheme",false)+
        row("Risk","Very High "+"●".repeat(CATS[f.c].risk)+"○".repeat(5-CATS[f.c].risk),false)+
        row("Type",esc(CATS[f.c].role),false)+
        '</div>'+(f.note?'<p class="fund-note">'+esc(f.note)+'</p>':'')+
        '<button type="button" class="cmp-remove" data-remove="'+f.id+'">Remove</button></article>';
    });
    html+='</div>';
    out.innerHTML=html;
    out.querySelectorAll("[data-remove]").forEach(function(b){
      b.addEventListener("click",function(){toggle(+b.getAttribute("data-remove"),true);});
    });

    /* insight */
    var sorted=list.slice().sort(function(x,y){return x.ter-y.ter;});
    var cheap=sorted[0],pricey=sorted[sorted.length-1],gap=pricey.ter-cheap.ter;
    var cats={};list.forEach(function(f){cats[f.c]=1;});
    var sameIndex=Object.keys(cats).length===1;
    var msg="";
    if(sameIndex){
      msg="<b>Same index.</b> All hold the "+esc(CATS[cheap.c].label)+" basket. "+
        "<b>"+esc(cheap.n)+"</b> is cheapest at "+cheap.ter.toFixed(2)+"% vs "+pricey.ter.toFixed(2)+"% for "+esc(pricey.n)+
        " — a saving of about <b>₹"+Math.round(gap*1000).toLocaleString("en-IN")+" a year on every ₹1 lakh</b>.";
      if(gap>0&&typeof series==="function"){
        var a=series(10000,20,11-cheap.ter),b=series(10000,20,11-pricey.ter);
        var diff=a[a.length-1]-b[b.length-1];
        msg+=" On a ₹10,000/month SIP for 20 years at an assumed 11% before fees, that fee gap alone is worth roughly <b>"+inrShort(diff)+"</b>.";
      }
      msg+=" Check tracking error and fund size too — a low fee matters less if a fund tracks loosely.";
    }else{
      msg="<b>Different indices — read with care.</b> These are different baskets with different risk (see the volatility dots), and they overlap: broader indices already contain the narrower ones. "+
        "Fee-wise, <b>"+esc(cheap.n)+"</b> ("+esc(CATS[cheap.c].label)+", "+cheap.ter.toFixed(2)+"%) is cheapest and <b>"+esc(pricey.n)+"</b> ("+esc(CATS[pricey.c].label)+", "+pricey.ter.toFixed(2)+"%) priciest — but the choice of <b>index</b> affects risk and return far more than the fee does.";
    }
    insight.innerHTML='<div class="takeaway">'+msg+'</div>';
  }

  /* presets: pick by exact fund name */
  function byName(n){for(var i=0;i<F.length;i++)if(F[i].n===n)return F[i].id;return null;}
  var PRESETS={
    n50:["Navi Nifty 50 Index Fund","Nippon India Index Fund - Nifty 50 Plan","UTI Nifty 50 Index Fund","HDFC Nifty 50 Index Fund"],
    next50:["Kotak Nifty Next 50 Index Fund","HDFC Nifty Next 50 Index Fund","ICICI Prudential Nifty Next 50 Index Fund","UTI Nifty Next 50 Index Fund"],
    n500:["Axis Nifty 500 Index Fund","Motilal Oswal Nifty 500 Index Fund","SBI Nifty 500 Index Fund","HDFC BSE 500 Index Fund"],
    mid:["Tata Nifty Midcap 150 Index Fund","ICICI Prudential Nifty Midcap 150 Index Fund","Motilal Oswal Nifty Midcap 150 Index Fund","Nippon India Nifty Midcap 150 Index Fund"],
    small:["HDFC Nifty Smallcap 250 Index Fund","Motilal Oswal Nifty Smallcap 250 Index Fund","Nippon India Nifty Smallcap 250 Index Fund","SBI Nifty Smallcap 250 Index Fund"],
    broad:["UTI Nifty 50 Index Fund","ICICI Prudential Nifty Next 50 Index Fund","Motilal Oswal Nifty 500 Index Fund","Nippon India Nifty Smallcap 250 Index Fund"]
  };
  document.querySelectorAll("[data-preset]").forEach(function(b){
    b.addEventListener("click",function(){
      example=false;
      selected=PRESETS[b.getAttribute("data-preset")].map(byName).filter(function(x){return x!==null;});
      render();renderCompare();
      document.getElementById("compare").scrollIntoView({behavior:window.__RM?"auto":"smooth",block:"start"});
    });
  });
  document.getElementById("tray-clear").addEventListener("click",function(){example=false;selected=[];render();renderCompare();});
  searchEl.addEventListener("input",resetRender);
  amcEl.addEventListener("change",resetRender);
  sortEl.addEventListener("change",resetRender);
  /* the browser can restore these fields after Back; show the list they describe */
  window.addEventListener("pageshow",function(){if(searchEl.value||amcEl.value||sortEl.selectedIndex>0)render();});

  /* sensible default comparison so the section is useful on arrival */
  selected=PRESETS.n50.map(byName).filter(function(x){return x!==null;});
  render();renderCompare();
})();
