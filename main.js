(function(){
  'use strict';

  function lazyImages(){
    document.querySelectorAll('.post-content img').forEach(function(img){
      if(!img.getAttribute('loading')) img.setAttribute('loading','lazy');
      if(!img.getAttribute('decoding')) img.setAttribute('decoding','async');
    });
  }

  function initScrollProgress(){
    var bar = document.getElementById('scroll-progress');
    var bt = document.querySelector('.back-top');
    if(!bar && !bt) return;
    var ticking = false;
    window.addEventListener('scroll', function(){
      if(ticking) return;
      ticking = true;
      requestAnimationFrame(function(){
        var h = document.documentElement;
        var max = h.scrollHeight - h.clientHeight;
        var pct = max > 0 ? h.scrollTop / max : 0;
        if(bar) bar.style.transform = 'scaleX(' + pct + ')';
        if(bt){
          if(h.scrollTop > 400) bt.classList.add('is-visible');
          else bt.classList.remove('is-visible');
        }
        ticking = false;
      });
    }, {passive:true});
    if(bt){
      bt.addEventListener('click', function(e){
        e.preventDefault();
        var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
        window.scrollTo({top:0, behavior: reduce ? 'auto' : 'smooth'});
      });
    }
  }

  function initClock(){
    var clockEl = document.getElementById('tb-clock');
    var dotEl = document.getElementById('tb-dot');
    var statusEl = document.getElementById('tb-status-text');
    if(!clockEl) return;
    function pad(n){ return n < 10 ? '0' + n : '' + n; }
    function getTehran(){
      try{
        var fmt = new Intl.DateTimeFormat('en-US', {timeZone:'Asia/Tehran', weekday:'short', hour:'2-digit', minute:'2-digit', hour12:false});
        var o = {};
        fmt.formatToParts(new Date()).forEach(function(p){ o[p.type] = p.value; });
        return {wd:o.weekday, h:parseInt(o.hour,10), m:parseInt(o.minute,10)};
      }catch(e){
        var d = new Date();
        return {wd:['Sun','Mon','Tue','Wed','Thu','Fri','Sat'][d.getDay()], h:d.getHours(), m:d.getMinutes()};
      }
    }
    function update(){
      var t = getTehran();
      clockEl.textContent = pad(t.h) + ':' + pad(t.m);
      var mins = t.h * 60 + t.m, open = false;
      if(t.wd === 'Fri'){ open = false; }
      else if(t.wd === 'Thu'){ open = (mins >= 540 && mins < 840); }
      else { open = (mins >= 540 && mins < 1200); }
      if(dotEl) dotEl.classList.toggle('is-open', open);
      if(statusEl) statusEl.textContent = open ? 'باز است' : 'بسته است';
    }
    update();
    setInterval(update, 30000);
  }

  function initDropdowns(){
    var drops = document.querySelectorAll('.commandbar details.nav-dropdown');
    if(!drops.length) return;
    drops.forEach(function(d){
      d.addEventListener('toggle', function(){
        if(d.open){
          drops.forEach(function(other){ if(other !== d) other.open = false; });
        }
      });
    });
    document.addEventListener('click', function(e){
      if(!e.target.closest('.nav-dropdown')){
        drops.forEach(function(d){ d.open = false; });
      }
    });
    document.addEventListener('keydown', function(e){
      if(e.key === 'Escape'){
        drops.forEach(function(d){ d.open = false; });
      }
    });
  }

  function initPalette(){
    var trigger = document.getElementById('open-palette');
    if(!trigger) return;
    var overlay = null, input = null, listEl = null, selected = 0;
    var items = [
      {t:'خانه', h:'/', i:'🏠'},
      {t:'مشاوره خرید', h:'/page/sell', i:'🛒'},
      {t:'خدمات', h:'/page/services', i:'⚙️'},
      {t:'تعرفه تعمیرات ۱۴۰۵', h:'/page/unionrepairratesfor1405', i:'💰'},
      {t:'مشاوره', h:'/page/consulting', i:'🎓'},
      {t:'طراحی سایت', h:'/page/webdesign', i:'🎨'},
      {t:'نصب سیستم‌عامل و نرم‌افزار', h:'/page/install', i:'💻'},
      {t:'علم و فناوری تعمیرات', h:'/page/tools', i:'🔬'},
      {t:'اخبار فناوری و علم', h:'/page/technews', i:'📰'},
      {t:'زندگی سالم', h:'/page/healthylife', i:'🌿'},
      {t:'سوالات متداول', h:'/page/faq', i:'❓'},
      {t:'تماس با ما', h:'/page/contact', i:'📞'},
      {t:'منابع پژوهشی (فهرست کامل)', h:'/page/consulting-resources-full', i:'📚'},
      {t:'کامپیوتر', h:'/page/computer', i:'💻'},
      {t:'لپ‌تاپ', h:'/page/laptop', i:'💼'},
      {t:'انرژی خورشیدی', h:'/page/solarcells', i:'☀️'},
      {t:'لوازم جانبی', h:'/page/accessories', i:'🖱️'},
      {t:'تجهیزات و دستگاه‌ها', h:'/page/devices', i:'📺'}
    ];
    function build(){
      overlay = document.createElement('div');
      overlay.className = 'palette-overlay';
      overlay.setAttribute('role','dialog');
      overlay.setAttribute('aria-modal','true');
      overlay.setAttribute('aria-label','پالت فرمان');
      overlay.innerHTML = '<div class="palette"><div class="palette-input-wrap"><span aria-hidden="true">🔍</span><input type="text" class="palette-input" placeholder="جستجوی صفحه…" aria-label="جستجو"></div><div class="palette-list" role="listbox" aria-label="نتایج"></div><div class="palette-foot"><span>Enter برای رفتن</span><span>Esc برای بستن</span></div></div>';
      document.body.appendChild(overlay);
      input = overlay.querySelector('.palette-input');
      listEl = overlay.querySelector('.palette-list');
      overlay.addEventListener('mousedown', function(e){ if(e.target === overlay) close(); });
      input.addEventListener('input', function(){ selected = 0; render(); });
      input.addEventListener('keydown', function(e){
        var f = filtered();
        if(e.key === 'Escape'){ close(); return; }
        if(e.key === 'ArrowDown'){ if(!f.length) return; e.preventDefault(); selected = (selected + 1) % f.length; render(); }
        else if(e.key === 'ArrowUp'){ if(!f.length) return; e.preventDefault(); selected = (selected - 1 + f.length) % f.length; render(); }
        else if(e.key === 'Enter'){ e.preventDefault(); if(f[selected]) window.location.href = f[selected].h; }
      });
    }
    function filtered(){
      if(!input) return items;
      var q = input.value.trim();
      if(!q) return items;
      return items.filter(function(it){ return it.t.indexOf(q) !== -1 || it.h.indexOf(q) !== -1; });
    }
    function render(){
      var f = filtered();
      listEl.innerHTML = '';
      if(!f.length){ listEl.innerHTML = '<div class="palette-empty">نتیجه‌ای یافت نشد</div>'; return; }
      f.forEach(function(it, idx){
        var a = document.createElement('a');
        a.href = it.h;
        a.className = 'palette-item' + (idx === selected ? ' is-selected' : '');
        a.setAttribute('role','option');
        a.setAttribute('aria-selected', idx === selected ? 'true' : 'false');
        a.innerHTML = '<span class="palette-ico" aria-hidden="true">' + it.i + '</span><span>' + it.t + '</span>';
        listEl.appendChild(a);
      });
    }
    function open(){
      if(!overlay) build();
      overlay.classList.add('is-open');
      document.documentElement.style.overflow = 'hidden';
      input.value = '';
      selected = 0;
      render();
      setTimeout(function(){ input.focus(); }, 30);
    }
    function close(){
      if(!overlay) return;
      overlay.classList.remove('is-open');
      document.documentElement.style.overflow = '';
      trigger.focus();
    }
    trigger.addEventListener('click', open);
    document.addEventListener('keydown', function(e){
      if((e.ctrlKey || e.metaKey) && (e.key === 'k' || e.key === 'K')){
        e.preventDefault();
        if(overlay && overlay.classList.contains('is-open')) close(); else open();
      } else if(e.key === 'Escape' && overlay && overlay.classList.contains('is-open')){
        close();
      }
    });
  }

  function toast(msg){
    var el = document.getElementById('nch-toast');
    if(!el){
      el = document.createElement('div');
      el.id = 'nch-toast';
      el.className = 'nch-toast';
      el.setAttribute('role','status');
      el.setAttribute('aria-live','polite');
      document.body.appendChild(el);
    }
    el.textContent = msg;
    el.classList.add('is-visible');
    clearTimeout(el._t);
    el._t = setTimeout(function(){ el.classList.remove('is-visible'); }, 2400);
  }

  var CART_KEY = 'nch_consult_cart';
  var WA_PHONE = '989357919284';

  function cartRead(){
    try{
      var raw = localStorage.getItem(CART_KEY);
      if(!raw) return [];
      var arr = JSON.parse(raw);
      if(!Array.isArray(arr)) return [];
      return arr.filter(function(x){ return x && x.id && typeof x.qty === 'number'; });
    }catch(e){ return []; }
  }
  function cartWrite(arr){
    try{ localStorage.setItem(CART_KEY, JSON.stringify(arr)); }catch(e){}
  }
  function cartCount(arr){
    return arr.reduce(function(s, x){ return s + (x.qty || 0); }, 0);
  }
  function cartTotalRange(arr){
    var min = 0, max = 0;
    arr.forEach(function(x){
      if(typeof x.priceMin === 'number') min += x.priceMin * x.qty;
      if(typeof x.priceMax === 'number') max += x.priceMax * x.qty;
    });
    return {min:min, max:max};
  }
  function fmtMillion(n){
    if(!n) return '—';
    var m = n / 1000000;
    return (Math.round(m * 10) / 10).toString().replace('.', '٫') + ' م.ت';
  }
  function cartTotalText(arr){
    if(!arr.length) return '—';
    var r = cartTotalRange(arr);
    if(r.min === 0 && r.max === 0) return 'تماس بگیرید';
    if(r.min === r.max) return fmtMillion(r.min);
    return fmtMillion(r.min) + ' تا ' + fmtMillion(r.max);
  }
  function persianNum(n){
    return String(n).replace(/\d/g, function(d){ return '۰۱۲۳۴۵۶۷۸۹'[+d]; });
  }

  function cartRender(){
    var arr = cartRead();
    var cnt = cartCount(arr);

    var countEl = document.getElementById('cart-count');
    if(countEl) countEl.textContent = persianNum(cnt);

    var bar = document.getElementById('cart-bar');
    if(bar){
      if(cnt > 0){
        bar.classList.add('is-visible');
        bar.setAttribute('aria-hidden','false');
      } else {
        bar.classList.remove('is-visible');
        bar.setAttribute('aria-hidden','true');
      }
      var bc = document.getElementById('cart-bar-count');
      if(bc) bc.textContent = persianNum(cnt);
      var bt = document.getElementById('cart-bar-total');
      if(bt) bt.textContent = cartTotalText(arr);
    }

    var itemsEl = document.getElementById('cart-items');
    if(itemsEl){
      if(!arr.length){
        itemsEl.innerHTML = '<p class="cart-empty">سبد مشاوره شما خالی است.</p>';
      } else {
        itemsEl.innerHTML = '';
        arr.forEach(function(item){
          var row = document.createElement('div');
          row.className = 'cart-item';
          row.innerHTML =
            '<div class="cart-item-info">' +
              '<span class="cart-item-title"></span>' +
              '<span class="cart-item-price"></span>' +
            '</div>' +
            '<div class="cart-item-actions">' +
              '<button type="button" class="cart-qty-minus" aria-label="کاهش">−</button>' +
              '<span class="cart-item-qty"></span>' +
              '<button type="button" class="cart-qty-plus" aria-label="افزایش">+</button>' +
              '<button type="button" class="cart-item-remove" aria-label="حذف">🗑</button>' +
            '</div>';
          row.querySelector('.cart-item-title').textContent = item.title || item.id;
          var pr = '—';
          if(typeof item.priceMin === 'number' || typeof item.priceMax === 'number'){
            var pmin = item.priceMin || 0, pmax = item.priceMax || 0;
            pr = (pmin === pmax) ? fmtMillion(pmin) : (fmtMillion(pmin) + ' تا ' + fmtMillion(pmax));
          }
          row.querySelector('.cart-item-price').textContent = pr;
          row.querySelector('.cart-item-qty').textContent = persianNum(item.qty);
          row.querySelector('.cart-qty-minus').addEventListener('click', function(){
            if(item.qty > 1){ item.qty -= 1; cartWrite(arr); cartRender(); }
          });
          row.querySelector('.cart-qty-plus').addEventListener('click', function(){
            item.qty += 1; cartWrite(arr); cartRender();
          });
          row.querySelector('.cart-item-remove').addEventListener('click', function(){
            var idx = arr.indexOf(item);
            if(idx > -1){ arr.splice(idx, 1); cartWrite(arr); cartRender(); toast('از سبد مشاوره حذف شد'); }
          });
          itemsEl.appendChild(row);
        });
      }
    }

    var totalEl = document.getElementById('cart-total');
    if(totalEl) totalEl.textContent = cartTotalText(arr);
  }

  function cartAdd(item){
    if(!item || !item.id) return;
    var arr = cartRead();
    var found = null;
    for(var i = 0; i < arr.length; i++){
      if(arr[i].id === item.id){ found = arr[i]; break; }
    }
    if(found){
      found.qty = (found.qty || 0) + (item.qty || 1);
    } else {
      arr.push({
        id: String(item.id),
        title: item.title || String(item.id),
        priceMin: typeof item.priceMin === 'number' ? item.priceMin : null,
        priceMax: typeof item.priceMax === 'number' ? item.priceMax : null,
        qty: item.qty || 1
      });
    }
    cartWrite(arr);
    cartRender();
    toast('به سبد مشاوره اضافه شد');
  }

  function cartSend(){
    var arr = cartRead();
    if(!arr.length){ toast('سبد مشاوره خالی است'); return; }
    var nameEl = document.querySelector('#cart-contact input[name="name"]');
    var phoneEl = document.querySelector('#cart-contact input[name="phone"]');
    var cityEl = document.querySelector('#cart-contact input[name="city"]');
    var name = nameEl ? nameEl.value.trim() : '';
    var phone = phoneEl ? phoneEl.value.trim() : '';
    var city = cityEl ? cityEl.value.trim() : '';

    var lines = [];
    lines.push('سلام،');
    if(name || city){
      var intro = 'من';
      if(name) intro += ' ' + name;
      if(city) intro += ' از ' + city;
      lines.push(intro + ' هستم.');
    }
    lines.push('این محصولات را برای مشاوره انتخاب کرده‌ام:');
    arr.forEach(function(x, i){
      var t = x.title || x.id;
      var q = x.qty > 1 ? ' (' + x.qty + ' عدد)' : '';
      lines.push((i + 1) + '. ' + t + q);
    });
    var r = cartTotalRange(arr);
    if(r.min || r.max) lines.push('جمع تخمینی سبد: ' + cartTotalText(arr));
    lines.push('لطفاً در مورد قیمت و موجودی راهنمایی بفرمایید.');
    if(phone) lines.push('شماره تماس من: ' + phone);

    var msg = lines.join('\n');
    var url = 'https://wa.me/' + WA_PHONE + '?text=' + encodeURIComponent(msg);
    window.open(url, '_blank', 'noopener');
  }

  function initCart(){
    var openCart = document.getElementById('open-cart');
    var drawer = document.getElementById('cart-drawer');
    var closeCart = document.getElementById('cart-close');
    var barView = document.getElementById('cart-bar-view');

    function open(){
      if(!drawer) return;
      drawer.classList.add('is-open');
      drawer.setAttribute('aria-hidden','false');
      document.documentElement.style.overflow = 'hidden';
    }
    function close(){
      if(!drawer) return;
      drawer.classList.remove('is-open');
      drawer.setAttribute('aria-hidden','true');
      document.documentElement.style.overflow = '';
    }
    if(openCart) openCart.addEventListener('click', open);
    if(barView) barView.addEventListener('click', open);
    if(closeCart) closeCart.addEventListener('click', close);
    if(drawer){
      drawer.addEventListener('mousedown', function(e){
        if(e.target === drawer) close();
      });
    }
    document.addEventListener('keydown', function(e){
      if(e.key === 'Escape' && drawer && drawer.classList.contains('is-open')) close();
    });

    var sendBtn = document.getElementById('cart-send');
    if(sendBtn) sendBtn.addEventListener('click', cartSend);

    window.addEventListener('storage', function(e){
      if(e.key === CART_KEY) cartRender();
    });

    cartRender();
  }

  // Visit counter - fill in Apps Script URL here
  var VISIT_API = 'https://script.google.com/macros/s/AKfycbykbjafBLhhhmapnBMVYpJMe12JEW_QUeGGJ3PJWluyfmnMhf36og7JvsIQo2x_0Gc9HA/exec';

  function initVisit(){
    if(!VISIT_API) return;
    try{
      if(!sessionStorage.getItem('nch_visited')){
        sessionStorage.setItem('nch_visited','1');
        fetch(VISIT_API, {method:'POST', mode:'no-cors', keepalive:true, body:'1'}).catch(function(){});
      }
    }catch(e){}

    fetch(VISIT_API, {method:'GET', cache:'no-store'})
      .then(function(r){ return r.json(); })
      .then(function(data){
        var totalEl = document.getElementById('visit-total');
        if(totalEl && typeof data.total === 'number'){
          totalEl.textContent = persianNum(data.total);
        }
        renderVisitChart(data.days || {});
      })
      .catch(function(){});
  }

  function renderVisitChart(days){
    var host = document.getElementById('visit-chart');
    if(!host) return;
    var keys = [];
    var labels = ['ش','ی','د','س','چ','پ','ج'];
    var today = new Date();
    for(var i = 6; i >= 0; i--){
      var d = new Date(today.getTime() - i * 86400000);
      var y = d.getFullYear();
      var m = String(d.getMonth() + 1).padStart(2, '0');
      var day = String(d.getDate()).padStart(2, '0');
      keys.push(y + '-' + m + '-' + day);
    }
    var values = keys.map(function(k){ return Number(days[k]) || 0; });
    var max = Math.max.apply(null, values.concat([1]));
    var W = 220, H = 70, pad = 6, barW = (W - pad * 2) / 7 - 4;
    var bars = '';
    values.forEach(function(v, i){
      var h = Math.round((v / max) * (H - 24));
      var x = pad + i * (barW + 4);
      var y = H - 20 - h;
      bars += '<rect x="' + x + '" y="' + y + '" width="' + barW + '" height="' + h + '" rx="3" fill="currentColor" opacity="0.8"></rect>';
      bars += '<text x="' + (x + barW / 2) + '" y="' + (H - 6) + '" text-anchor="middle" font-size="9" fill="currentColor" opacity="0.6">' + labels[i] + '</text>';
    });
    host.innerHTML = '<svg viewBox="0 0 ' + W + ' ' + H + '" width="100%" height="' + H + '" role="img" aria-label="نمودار ۷ روزه بازدید">' + bars + '</svg>';
  }

  window.nchCart = {
    add: cartAdd,
    read: cartRead,
    render: cartRender,
    send: cartSend,
    toast: toast
  };

  function init(){
    lazyImages();
    initScrollProgress();
    initClock();
    initDropdowns();
    initPalette();
    initCart();
    initVisit();
  }
  if(document.readyState === 'loading'){
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
/* Add-to-cart button handler */
(function(){
  document.addEventListener('click', function(e){
    var btn = e.target.closest('.btn-add-cart');
    if(!btn) return;
    e.preventDefault();
    var item = {
      id: btn.dataset.id || '',
      title: btn.dataset.title || '',
      priceMin: btn.dataset.priceMin ? Number(btn.dataset.priceMin) : null,
      priceMax: btn.dataset.priceMax ? Number(btn.dataset.priceMax) : null,
      qty: 1
    };
    if(!item.id){
      if(window.nchCart && window.nchCart.toast) window.nchCart.toast('شناسه محصول نامعتبر است');
      return;
    }
    if(window.nchCart && window.nchCart.add){
      window.nchCart.add(item);
    } else {
      try{
        var KEY = 'nch_consult_cart';
        var arr = JSON.parse(localStorage.getItem(KEY) || '[]');
        var found = null;
        for(var i=0;i<arr.length;i++){ if(arr[i].id === item.id){ found = arr[i]; break; } }
        if(found){ found.qty = (found.qty || 0) + 1; } else { arr.push(item); }
        localStorage.setItem(KEY, JSON.stringify(arr));
      }catch(err){}
    }
  });
})();
