(function(){
  var canvas = document.getElementById('particles');
  if(!canvas) return;
  var ctx = canvas.getContext('2d');
  if(!ctx) return;
  var particles = [], particleCount = 55, maxDistance = 140;
  var mouse = {x: null, y: null, radius: 120};
  function setup(){
    canvas.width = window.innerWidth; canvas.height = window.innerHeight;
    particles = []; var isMobile = window.innerWidth < 768;
    particleCount = isMobile ? 25 : 55;
    for(var i = 0; i < particleCount; i++){
      particles.push({
        x: Math.random() * canvas.width,
        y: Math.random() * canvas.height,
        vx: (Math.random() - 0.5) * 0.5,
        vy: (Math.random() - 0.5) * 0.5,
        radius: Math.random() * 1.5 + 1
      });
    }
  }
  function draw(){
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    for(var i = 0; i < particles.length; i++){
      var p = particles[i]; p.x += p.vx; p.y += p.vy;
      if(p.x < 0) p.x = canvas.width; if(p.x > canvas.width) p.x = 0;
      if(p.y < 0) p.y = canvas.height; if(p.y > canvas.height) p.y = 0;
      if(mouse.x !== null && mouse.y !== null){
        var mdx = p.x - mouse.x, mdy = p.y - mouse.y;
        var mdist = Math.sqrt(mdx * mdx + mdy * mdy);
        if(mdist < mouse.radius){
          var force = (mouse.radius - mdist) / mouse.radius;
          p.x += (mdx / mdist) * force * 2;
          p.y += (mdy / mdist) * force * 2;
        }
      }
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.radius, 0, Math.PI * 2);
      ctx.fillStyle = 'rgba(52, 211, 153, 0.75)';
      ctx.fill();
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.radius * 2.5, 0, Math.PI * 2);
      ctx.fillStyle = 'rgba(52, 211, 153, 0.15)';
      ctx.fill();
    }
    for(var i = 0; i < particles.length; i++){
      for(var j = i + 1; j < particles.length; j++){
        var dx = particles[i].x - particles[j].x;
        var dy = particles[i].y - particles[j].y;
        var dist = Math.sqrt(dx * dx + dy * dy);
        if(dist < maxDistance){
          var opacity = (1 - dist / maxDistance) * 0.35;
          ctx.beginPath();
          ctx.moveTo(particles[i].x, particles[i].y);
          ctx.lineTo(particles[j].x, particles[j].y);
          ctx.strokeStyle = 'rgba(52, 211, 153, ' + opacity + ')';
          ctx.lineWidth = 0.7;
          ctx.stroke();
        }
      }
    }
    requestAnimationFrame(draw);
  }
  setup(); draw();
  window.addEventListener('mousemove', function(e){ mouse.x = e.clientX; mouse.y = e.clientY; });
  window.addEventListener('mouseleave', function(){ mouse.x = null; mouse.y = null; });
  window.addEventListener('resize', setup);
})();

(function(){
  var bt = document.querySelector('.back-top');
  if(bt){
    window.addEventListener('scroll', function(){
      if(window.scrollY > 400) bt.classList.add('is-visible');
      else bt.classList.remove('is-visible');
    }, {passive:true});
    bt.addEventListener('click', function(e){
      e.preventDefault();
      window.scrollTo({top:0, behavior:'smooth'});
    });
  }
})();

(function(){
  var drops = document.querySelectorAll('.glass-nav details.nav-dropdown');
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
})();

(function(){
  var links = Array.prototype.slice.call(document.querySelectorAll('.page-nav a'));
  if(!links.length) return;
  var targets = links.map(function(l){
    var id = (l.getAttribute('href') || '').replace('#','');
    return id ? document.getElementById(id) : null;
  });
  function update(){
    var scrollPos = window.scrollY + 140;
    var current = -1;
    targets.forEach(function(t, i){
      if(t && t.offsetTop <= scrollPos) current = i;
    });
    links.forEach(function(l, i){ l.classList.toggle('is-current', i === current); });
  }
  window.addEventListener('scroll', update, {passive:true});
  window.addEventListener('resize', update);
  update();
})();
