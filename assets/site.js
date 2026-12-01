(function(){
  function $(id){return document.getElementById(id);}
  function on(ids,fn){ids.forEach(function(id){var e=$(id);if(e)e.addEventListener('input',fn);});}

  // 名詞辭典與公司索引的篩選
  function filterList(cfg){
    var q=$(cfg.q), wrap=$(cfg.list), chips=$(cfg.chips);
    if(!q||!wrap||!chips) return;
    var items=[].slice.call(wrap.children), btns=[].slice.call(chips.querySelectorAll('button')), topic='';
    function run(){
      var v=(q.value||'').trim().toLowerCase(), n=0;
      items.forEach(function(t){
        var hit=(!v||t.textContent.toLowerCase().indexOf(v)>-1)&&(!topic||(' '+t.getAttribute('data-t')+' ').indexOf(' '+topic+' ')>-1);
        t.hidden=!hit; if(hit)n++;
      });
      $(cfg.count).textContent='共 '+n+' '+cfg.unit;
      $(cfg.empty).hidden=n>0;
    }
    function setTopic(k){
      topic=k;
      btns.forEach(function(b){b.setAttribute('aria-pressed',b.getAttribute('data-f')===k?'true':'false');});
      run();
    }
    btns.forEach(function(b){b.addEventListener('click',function(){setTopic(b.getAttribute('data-f'));});});
    q.addEventListener('input',run);
    function fromHash(){
      var h=(location.hash||'').slice(1);
      setTopic(btns.some(function(b){return b.getAttribute('data-f')===h;})?h:'');
    }
    window.addEventListener('hashchange',fromHash);
    fromHash();
  }
  filterList({q:'gq',list:'gloss',chips:'gchips',count:'gcount',empty:'gempty',unit:'個名詞'});
  filterList({q:'cq',list:'colist',chips:'cchips',count:'ccount',empty:'cempty',unit:'家公司與 ETF'});

  // 試算共用
  function num(id){var v=parseFloat($(id).value);return isFinite(v)&&v>0?v:0;}
  function fmt(n){return Math.round(n).toLocaleString('zh-TW');}
  function wan(n){return (n/10000).toLocaleString('zh-TW',{maximumFractionDigits:0})+' 萬';}

  // 台積電曝險
  if($('e1a')){
    var exp=function(){
      var tot=0,t=0;
      for(var i=1;i<=4;i++){
        var a=num('e'+i+'a'), w=Math.min(num('e'+i+'w'),100)/100, x=a*w;
        tot+=a; t+=x;
        $('e'+i+'r').textContent=fmt(x)+' 元';
      }
      var pct=tot?t/tot*100:0;
      $('expPct').textContent=tot?pct.toFixed(1)+'%':'—';
      $('expTxt').textContent=tot?('總投入 '+fmt(tot)+' 元中，約 '+fmt(t)+' 元押在台積電一家公司。'):'請輸入投入金額。';
    };
    on(['e1a','e1w','e2a','e2w','e3a','e3w','e4a','e4w'],exp); exp();
  }

  // 目標本金
  if($('gIncome')){
    var goal=function(){
      var inc=num('gIncome'), y=num('gYield')/100, m=num('gMonthly'), r=num('gReturn')/100/12, n=Math.round(num('gYears')*12);
      var need=y?inc*12/y:0;
      var have=r?m*(Math.pow(1+r,n)-1)/r:m*n;
      $('gNeed').textContent=need?wan(need):'—';
      $('gHave').textContent=wan(have);
      var msg='';
      if(need){
        if(have>=need){msg='依這組假設可以達標。';}
        else{
          var k=0,v=0;
          if(m>0){while(v<need&&k<1200){v=r?m*(Math.pow(1+r,k)-1)/r:m*k;k++;}}
          msg='依這組假設還差 '+wan(need-have)+(m>0&&k<1200?'；維持同樣金額約需 '+Math.ceil(k/12)+' 年。':'。');
        }
      }
      $('gMsg').textContent=msg;
    };
    on(['gIncome','gYield','gMonthly','gReturn','gYears'],goal); goal();
  }

  // 電流試算
  if($('pkw')){
    var kw=$('pkw'), vv=$('pv');
    var f=function(n){return n.toLocaleString('zh-TW',{maximumFractionDigits:0});};
    var calc=function(){
      var P=parseFloat(kw.value), V=parseFloat(vv.value);
      if(!(P>0)||!(V>0)){['pI','pI8','pH'].forEach(function(id){$(id).textContent='—';});return;}
      var I=P*1000/V, I8=P*1000/800, h=Math.pow(800/V,2);
      $('pI').textContent=f(I)+' A';
      $('pI8').textContent=f(I8)+' A';
      $('pH').textContent=(h>=10?f(h):h.toFixed(2))+' 倍';
    };
    kw.addEventListener('input',calc); vv.addEventListener('input',calc);
    [].forEach.call(document.querySelectorAll('.presets button'),function(b){b.addEventListener('click',function(){kw.value=b.getAttribute('data-kw');calc();});});
    calc();
  }
})();
