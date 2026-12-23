/* Mikhail Kuleshov — portfolio.
   Restored Dec 2026 from the deployed Netlify build.
   Scripts keep their original document order. */

// ── ORB ANIMATION ──
(function() {
  var canvas = document.getElementById("orb-canvas");
  if (!canvas) return;
  var c = canvas.getContext("2d");
  var S = 130, cx = 65, cy = 65, R = 52; // radius of clip circle
  var N = 6;
  var pts = [];
  for (var i = 0; i < N; i++) {
    pts.push({
      baseR: 20 + Math.random()*8,
      phase: (i/N)*Math.PI*2,
      speed: 0.006 + Math.random()*0.005,
      amp: 5 + Math.random()*7
    });
  }
  function gp(i, t) {
    var p = pts[i];
    var a = p.phase + t * p.speed * 60;
    var r = p.baseR + Math.sin(t * p.speed * 60 * 0.7 + p.phase) * p.amp;
    // clamp so shape stays inside circle
    r = Math.min(r, R * 0.78);
    return { x: cx + Math.cos(a)*r, y: cy + Math.sin(a)*r };
  }
  function draw(t) {
    c.clearRect(0, 0, S, S);
    // clip to circle
    c.save();
    c.beginPath();
    c.arc(cx, cy, R, 0, Math.PI*2);
    c.clip();

    // subtle radial bg
    var bg = c.createRadialGradient(cx, cy, 0, cx, cy, R);
    bg.addColorStop(0, "rgba(255,255,255,0.04)");
    bg.addColorStop(1, "rgba(255,255,255,0)");
    c.fillStyle = bg; c.fillRect(0,0,S,S);

    // draw shape
    c.beginPath();
    for (var i = 0; i <= N; i++) {
      var p = gp(i%N, t);
      if (i === 0) { c.moveTo(p.x, p.y); }
      else {
        var pv = gp((i-1)%N, t);
        c.quadraticCurveTo(pv.x, pv.y, (pv.x+p.x)/2, (pv.y+p.y)/2);
      }
    }
    c.closePath();
    var g = c.createRadialGradient(cx, cy, 2, cx, cy, 30);
    g.addColorStop(0, "rgba(255,255,255,0.22)");
    g.addColorStop(1, "rgba(255,255,255,0.04)");
    c.fillStyle = g; c.fill();
    c.strokeStyle = "rgba(255,255,255,0.65)"; c.lineWidth = 0.9; c.stroke();

    // inner orbiting dot
    var dotA = t * 0.8;
    var dx = cx + Math.cos(dotA) * 28, dy = cy + Math.sin(dotA) * 28;
    c.beginPath(); c.arc(dx, dy, 1.5, 0, Math.PI*2);
    c.fillStyle = "rgba(255,255,255,0.5)"; c.fill();

    c.restore();

    // draw circle border
    c.beginPath(); c.arc(cx, cy, R, 0, Math.PI*2);
    c.strokeStyle = "rgba(255,255,255,0.2)"; c.lineWidth = 1; c.stroke();
  }
  var start = null;
  function loop(ts) {
    if (!start) start = ts;
    draw((ts - start) / 1000);
    requestAnimationFrame(loop);
  }
  requestAnimationFrame(loop);
})();



// ── GLITCH ──
(function() {
  var photo = document.getElementById("main-photo");
  var frame = document.querySelector(".photo-frame");
  var slices = [document.getElementById("gs1"), document.getElementById("gs2"), document.getElementById("gs3")];
  if(!photo) return;

  function rnd(a,b){ return a+Math.random()*(b-a); }

  function runGlitch() {
    var numSlices = 2+Math.floor(Math.random()*2);
    var used = slices.slice(0, numSlices);
    var photoH = photo.offsetHeight || 420;
    used.forEach(function(sl) {
      var top=rnd(0.05,0.8)*photoH, h=rnd(0.03,0.14)*photoH, tx=rnd(-18,18);
      sl.style.top=top+"px"; sl.style.height=h+"px"; sl.style.opacity="1";
      sl.style.transform="translateX("+tx+"px)"; sl.style.mixBlendMode="screen";
      sl.querySelector("img").style.top="-"+top+"px";
      sl.querySelector("img").style.filter="hue-rotate("+rnd(0,360)+"deg) saturate(2)";
    });
    var burst=rnd(60,180);
    setTimeout(function(){ used.forEach(function(sl){ sl.style.opacity="0"; sl.style.transform="translateX(0)"; }); }, burst);
    if(Math.random()>0.5) {
      setTimeout(function(){
        used.forEach(function(sl){ sl.style.opacity="1"; sl.style.transform="translateX("+rnd(-10,10)+"px)"; });
        setTimeout(function(){ used.forEach(function(sl){ sl.style.opacity="0"; }); }, rnd(40,100));
      }, burst+rnd(80,200));
    }
  }
  function clearSlices(){ slices.forEach(function(sl){ sl.style.opacity="0"; sl.style.transform="translateX(0)"; }); }
  if (frame) {
    frame.addEventListener("mouseenter", runGlitch);
    frame.addEventListener("mouseleave", clearSlices);
  }
})();

// ── SCROLL REVEAL ──
(function() {
  var els = document.querySelectorAll(".reveal");
  var io = new IntersectionObserver(function(entries) {
    entries.forEach(function(e,i){ if(e.isIntersecting){ setTimeout(function(){ e.target.classList.add("visible"); }, i*80); io.unobserve(e.target); } });
  }, { threshold: 0.12 });
  els.forEach(function(el){ io.observe(el); });
})();

// ── HERO NAME GEOMETRIC DRAW ANIMATION ──
(function() {
  var name = document.getElementById('hero-name');
  if (!name) return;

  // Create geometric SVG canvas overlay on hero
  var hero = name.closest('.hero') || name.parentElement;
  var canvas = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
  canvas.style.cssText = 'position:absolute;inset:0;width:100%;height:100%;pointer-events:none;z-index:0;overflow:visible;';
  hero.style.position = 'relative';
  hero.insertBefore(canvas, hero.firstChild);

  // Draw random geometric fragments
  function mkLine(x1,y1,x2,y2,op) {
    var l = document.createElementNS('http://www.w3.org/2000/svg','line');
    l.setAttribute('x1',x1); l.setAttribute('y1',y1);
    l.setAttribute('x2',x2); l.setAttribute('y2',y2);
    l.setAttribute('stroke','white'); l.setAttribute('stroke-width','0.7');
    l.setAttribute('stroke-opacity', op||'0.3');
    l.style.transition = 'stroke-opacity 1.6s ease, stroke-dashoffset 1.6s ease';
    return l;
  }

  var fragments = [];
  var W = window.innerWidth, H = window.innerHeight;

  // Burst of geometric lines from center-ish
  var centerX = W * 0.25, centerY = H * 0.65;
  for (var i = 0; i < 22; i++) {
    var angle = (i / 22) * Math.PI * 2; // slowed
    var r1 = 20 + Math.random() * 60;
    var r2 = r1 + 40 + Math.random() * 120;
    var x1 = centerX + Math.cos(angle) * r1;
    var y1 = centerY + Math.sin(angle) * r1;
    var x2 = centerX + Math.cos(angle) * r2;
    var y2 = centerY + Math.sin(angle) * r2;
    var l = mkLine(x1,y1,x2,y2, (0.1 + Math.random()*0.2).toFixed(2));
    var len = Math.hypot(x2-x1, y2-y1);
    l.setAttribute('stroke-dasharray', len);
    l.setAttribute('stroke-dashoffset', len);
    canvas.appendChild(l);
    fragments.push({el:l, len:len, delay: i*70});
  }

  // Scattered grid lines
  for (var i = 0; i < 8; i++) {
    var x = Math.random() * W * 0.5;
    var y = Math.random() * H;
    var l2 = mkLine(x, y, x + 60+Math.random()*100, y, '0.12');
    var len2 = parseFloat(l2.getAttribute('x2')) - x;
    l2.setAttribute('stroke-dasharray', len2);
    l2.setAttribute('stroke-dashoffset', len2);
    canvas.appendChild(l2);
    fragments.push({el:l2, len:len2, delay:200+i*80});
  }

  // Animate fragments drawing in, then fading
  var started = false;
  function startAnim() {
    if (started) return; started = true;
    fragments.forEach(function(f) {
      setTimeout(function() {
        f.el.style.strokeDashoffset = '0';
        // fade out after chars appear
        setTimeout(function() {
          f.el.style.transition = 'stroke-opacity 2s ease';
          f.el.setAttribute('stroke-opacity', '0');
        }, 1800);
      }, f.delay);
    });

    // Animate chars one by one — 2x slower
    var chars = name.querySelectorAll('.char');
    name.style.opacity = '1';
    chars.forEach(function(ch, i) {
      setTimeout(function() {
        ch.style.transition = 'opacity 1.1s ease, transform 1.3s cubic-bezier(0.16,1,0.3,1), filter 1.1s ease';
        ch.style.opacity = '1';
        ch.style.transform = 'translateY(0) scaleX(1)';
        ch.style.filter = 'blur(0)';
      }, i * 130 + 400);
    });

    // Hover-ready after the reveal finishes (see .hero-name.ready in CSS)
    setTimeout(function() {
      name.classList.add('ready');
    }, chars.length * 130 + 1800);

    // Cleanup SVG after animation
    setTimeout(function() {
      canvas.style.display = 'none';
    }, 5000);

    // Periodic haze effect — very light fog drifting over name
    setTimeout(function() {
      startHaze();
    }, 4500);
  }

  // Haze: a translucent gradient div that drifts over the name periodically
  function startHaze() {
    var haze = document.createElement('div');
    haze.style.cssText = [
      'position:absolute',
      'top:0','left:-30%',
      'width:60%','height:100%',
      'pointer-events:none',
      'z-index:2',
      'background:linear-gradient(to right, transparent, rgba(255,255,255,0.04) 40%, rgba(255,255,255,0.07) 50%, rgba(255,255,255,0.04) 60%, transparent)',
      'opacity:0',
      'transition:none',
      'will-change:transform,opacity'
    ].join(';');
    hero.appendChild(haze);

    function driftHaze() {
      // reset to left
      haze.style.transition = 'none';
      haze.style.opacity = '0';
      haze.style.transform = 'translateX(0)';

      var delay = 6000 + Math.random() * 8000; // every 6-14s
      setTimeout(function() {
        // drift across
        haze.style.transition = 'opacity 1.5s ease, transform 5s cubic-bezier(0.4,0,0.6,1)';
        haze.style.opacity = '1';
        haze.style.transform = 'translateX(280%)';
        // fade out near end
        setTimeout(function() {
          haze.style.opacity = '0';
          setTimeout(driftHaze, 1800);
        }, 3800);
      }, delay);
    }
    driftHaze();
  }

  // The page has no intro gate any more: start as soon as the document is ready
  setTimeout(startAnim, 350);
})();

// ── THEATRE PHRASE ANIMATION ──
(function() {
  var phrase = document.getElementById('theatre-phrase');
  if (!phrase) return;
  var chars = phrase.querySelectorAll('.t-char');
  var animated = false;

  var io = new IntersectionObserver(function(entries) {
    entries.forEach(function(e) {
      if (e.isIntersecting && !animated) {
        animated = true;
        io.unobserve(phrase);

        // draw geometric lines behind phrase
        var section = phrase.closest('section');
        var svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
        svg.style.cssText = 'position:absolute;inset:0;width:100%;height:100%;pointer-events:none;z-index:0;overflow:visible;';
        section.style.position = 'relative';
        section.insertBefore(svg, section.firstChild);

        var W = section.offsetWidth, H = section.offsetHeight;
        var cx = W * 0.3, cy = phrase.offsetTop + 20;

        for (var i = 0; i < 14; i++) {
          var angle = (i / 14) * Math.PI * 2;
          var r1 = 10 + Math.random() * 30;
          var r2 = r1 + 50 + Math.random() * 100;
          var l = document.createElementNS('http://www.w3.org/2000/svg', 'line');
          l.setAttribute('x1', cx + Math.cos(angle)*r1);
          l.setAttribute('y1', cy + Math.sin(angle)*r1);
          l.setAttribute('x2', cx + Math.cos(angle)*r2);
          l.setAttribute('y2', cy + Math.sin(angle)*r2);
          l.setAttribute('stroke', 'white');
          l.setAttribute('stroke-width', '0.6');
          l.setAttribute('stroke-opacity', (0.08 + Math.random()*0.1).toFixed(2));
          var len = r2 - r1;
          l.setAttribute('stroke-dasharray', len);
          l.setAttribute('stroke-dashoffset', len);
          l.style.transition = 'stroke-dashoffset 1.6s ease ' + (i*50) + 'ms, stroke-opacity 2s ease 1800ms';
          svg.appendChild(l);
          setTimeout((function(el){ return function(){ el.setAttribute('stroke-dashoffset','0'); }; })(l), i*50 + 50);
          setTimeout((function(el){ return function(){ el.setAttribute('stroke-opacity','0'); }; })(l), 2200);
        }
        setTimeout(function(){ svg.style.display='none'; }, 3500);

        // animate chars
        chars.forEach(function(ch, i) {
          setTimeout(function() {
            ch.style.transition = 'opacity 1s ease, filter 1s ease';
            ch.classList.add('appeared');
          }, i * 38 + 300);
        });
      }
    });
  }, { threshold: 0.1 });

  io.observe(phrase);
})();

(function() {
  var canvas = document.getElementById('music-orb');
  if (!canvas) return;
  var c = canvas.getContext('2d');
  var cx = 25, cy = 25, N = 6, R = 22;
  var pts = [];
  for (var i = 0; i < N; i++) {
    pts.push({ baseR: 12+Math.random()*4, phase: (i/N)*Math.PI*2, speed: 0.008+Math.random()*0.006, amp: 4+Math.random()*5 });
  }
  function gp(i, t) {
    var p = pts[i], a = p.phase+t*p.speed*60, r = Math.min(p.baseR+Math.sin(t*p.speed*60*0.7+p.phase)*p.amp, R*0.82);
    return { x: cx+Math.cos(a)*r, y: cy+Math.sin(a)*r };
  }
  function draw(t) {
    c.clearRect(0,0,50,50);
    c.save(); c.beginPath(); c.arc(cx,cy,R,0,Math.PI*2); c.clip();
    c.beginPath();
    for (var i=0; i<=N; i++) {
      var p=gp(i%N,t);
      if(i===0){c.moveTo(p.x,p.y);}
      else{var pv=gp((i-1)%N,t);c.quadraticCurveTo(pv.x,pv.y,(pv.x+p.x)/2,(pv.y+p.y)/2);}
    }
    c.closePath();
    var g=c.createRadialGradient(cx,cy,2,cx,cy,18);
    g.addColorStop(0,'rgba(255,255,255,0.2)'); g.addColorStop(1,'rgba(255,255,255,0.03)');
    c.fillStyle=g; c.fill(); c.strokeStyle='rgba(255,255,255,0.6)'; c.lineWidth=0.8; c.stroke();
    c.restore();
    c.beginPath(); c.arc(cx,cy,R,0,Math.PI*2);
    c.strokeStyle='rgba(255,255,255,0.15)'; c.lineWidth=0.8; c.stroke();
  }
  var start=null;
  function loop(ts){ if(!start)start=ts; draw((ts-start)/1000); requestAnimationFrame(loop); }
  requestAnimationFrame(loop);
})();


// ── MOBILE NAV ──
(function() {
  var nav = document.querySelector('nav');
  var btn = document.querySelector('.nav-toggle');
  var links = document.getElementById('nav-links');
  if (!nav || !btn || !links) return;

  function setOpen(open) {
    nav.classList.toggle('open', open);
    btn.setAttribute('aria-expanded', String(open));
    document.body.classList.toggle('nav-open', open);
  }
  btn.addEventListener('click', function() { setOpen(!nav.classList.contains('open')); });
  links.addEventListener('click', function(e) { if (e.target.closest('a')) setOpen(false); });
  document.addEventListener('keydown', function(e) { if (e.key === 'Escape') setOpen(false); });
})();

// ── REVIEW CARDS: keyboard + readable toggle label ──
(function() {
  document.querySelectorAll('.review-card').forEach(function(card) {
    card.setAttribute('tabindex', '0');
    card.setAttribute('role', 'button');
    card.setAttribute('aria-expanded', 'false');

    function toggle() {
      var expanded = card.classList.toggle('expanded');
      card.setAttribute('aria-expanded', String(expanded));
      var label = card.querySelector('.review-toggle');
      if (label) label.textContent = expanded ? 'Свернуть' : 'Читать полностью';
    }
    card.addEventListener('click', toggle);
    card.addEventListener('keydown', function(e) {
      if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); toggle(); }
    });
  });
})();

// ── AUDIO PLAYER ──
(function() {
  var rows = document.querySelectorAll('.track');
  if (!rows.length) return;

  var audio = new Audio();
  audio.preload = 'none';
  var current = null, token = 0, pendingSeek = null;

  // status line under the track list (errors only)
  var status = document.createElement('p');
  status.className = 'tracks-status';
  status.setAttribute('role', 'status');
  status.hidden = true;
  var tracks = document.querySelector('.tracks');
  if (tracks && tracks.parentElement) tracks.parentElement.insertBefore(status, tracks.nextSibling);

  function say(msg) { status.textContent = msg || ''; status.hidden = !msg; }

  function fmt(sec) {
    if (!isFinite(sec) || sec < 0) sec = 0;
    var m = Math.floor(sec / 60), s = Math.floor(sec % 60);
    return m + ':' + (s < 10 ? '0' : '') + s;
  }

  // remember the printed duration for each row
  rows.forEach(function(row) {
    var t = row.querySelector('.track-time');
    row._durText = t ? t.textContent.trim() : '';
  });

  // Audio graph so the page can react to the music (see the vortex background)
  var actx = null, analyser = null;
  function ensureGraph() {
    if (analyser) return;
    var AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return;
    try {
      actx = new AC();
      var source = actx.createMediaElementSource(audio);
      analyser = actx.createAnalyser();
      analyser.fftSize = 1024;
      analyser.smoothingTimeConstant = 0.75;
      source.connect(analyser);
      analyser.connect(actx.destination);
      window.__audio = { analyser: analyser, ctx: actx, playing: false };
    } catch (e) {}
  }

  function setPlaying(row, on) {
    if (!row) return;
    row.classList.toggle('playing', on);
    if (!on) {
      var fill = row.querySelector('.track-fill');
      if (fill) fill.style.width = '0%';
      var line = row.querySelector('.track-line');
      if (line) line.style.setProperty('--seek', '0%');
      var tt = row.querySelector('.track-time');
      if (tt && row._durText) tt.textContent = row._durText;
    }
  }

  function paint(row) {
    if (!row || !audio.duration || !isFinite(audio.duration)) return;
    var ratio = Math.min(1, Math.max(0, audio.currentTime / audio.duration));
    var fill = row.querySelector('.track-fill');
    if (fill) fill.style.width = (ratio * 100).toFixed(2) + '%';
    var line = row.querySelector('.track-line');
    if (line) line.style.setProperty('--seek', (ratio * 100).toFixed(2) + '%');
    var tt = row.querySelector('.track-time');
    if (tt) tt.textContent = fmt(audio.currentTime) + ' / ' + fmt(audio.duration);
  }

  function playRow(row, seekRatio) {
    var src = row.getAttribute('data-src');
    var my = ++token;
    say('');
    rows.forEach(function(r) { if (r !== row) setPlaying(r, false); });
    current = row;
    pendingSeek = (typeof seekRatio === 'number') ? seekRatio : null;
    audio.src = src;
    ensureGraph();
    if (actx && actx.state === 'suspended') actx.resume();
    if (window.__audio) window.__audio.playing = true;
    setPlaying(row, true);

    var p = audio.play();
    if (p && p.catch) p.catch(function(err) {
      if (my !== token) return;
      if (err && err.name === 'NotAllowedError') { say('Нажмите ещё раз, чтобы включить звук'); }
      else if (err && err.name !== 'AbortError') { setPlaying(row, false); say('Не удалось запустить трек — проверьте подключение'); }
    });
  }

  function ratioFromEvent(row, e) {
    var line = row.querySelector('.track-line');
    var r = line.getBoundingClientRect();
    return Math.min(1, Math.max(0, (e.clientX - r.left) / r.width));
  }

  function seek(row, ratio) {
    if (current !== row) return;
    if (!isFinite(audio.duration)) { pendingSeek = ratio; return; }
    audio.currentTime = Math.min(audio.duration, ratio * audio.duration);
    paint(row);
  }

  rows.forEach(function(row) {
    row.addEventListener('click', function() {
      if (current === row) {
        if (audio.paused) playRow(row); else audio.pause();
        return;
      }
      playRow(row);
    });

    var line = row.querySelector('.track-line');
    if (line) {
      var dragging = false;
      line.addEventListener('pointerdown', function(e) {
        e.stopPropagation();
        e.preventDefault();
        var ratio = ratioFromEvent(row, e);
        if (current !== row) playRow(row, ratio); else seek(row, ratio);
        dragging = true;
        try { line.setPointerCapture(e.pointerId); } catch (err) {}
      });
      line.addEventListener('pointermove', function(e) {
        if (!dragging || current !== row) return;
        seek(row, ratioFromEvent(row, e));
      });
      function endDrag(e) {
        dragging = false;
        try { line.releasePointerCapture(e.pointerId); } catch (err) {}
      }
      line.addEventListener('pointerup', endDrag);
      line.addEventListener('pointercancel', endDrag);
      line.addEventListener('click', function(e) { e.stopPropagation(); });
    }

    row.addEventListener('keydown', function(e) {
      if (e.key !== 'ArrowLeft' && e.key !== 'ArrowRight') return;
      if (current !== row || !isFinite(audio.duration)) return;
      e.preventDefault();
      var next = audio.currentTime + (e.key === 'ArrowRight' ? 5 : -5);
      audio.currentTime = Math.min(audio.duration, Math.max(0, next));
      paint(row);
    });
  });

  audio.addEventListener('loadedmetadata', function() {
    if (pendingSeek != null && current) {
      audio.currentTime = Math.min(audio.duration, pendingSeek * audio.duration);
      pendingSeek = null;
      paint(current);
    }
  });

  audio.addEventListener('timeupdate', function() {
    if (current) paint(current);
  });

  audio.addEventListener('play', function() {
    if (window.__audio) window.__audio.playing = true;
    if (current) setPlaying(current, true);
  });

  audio.addEventListener('pause', function() {
    if (!audio.paused) return;            // pause fired by switching tracks — ignore
    if (current) setPlaying(current, false);
    if (window.__audio) window.__audio.playing = false;
  });

  audio.addEventListener('ended', function() {
    if (current) setPlaying(current, false);
    current = null;
    if (window.__audio) window.__audio.playing = false;
  });

  audio.addEventListener('error', function() {
    if (!current) return;
    setPlaying(current, false);
    say('Не удалось загрузить трек — проверьте подключение');
    if (window.__audio) window.__audio.playing = false;
  });
})();

// ── AUDIO REACTIVITY: global level + soft aura over the page ──
(function() {
  var aura = document.createElement('div');
  aura.className = 'aura';
  aura.setAttribute('aria-hidden', 'true');
  document.body.appendChild(aura);

  var level = 0, freq = null;
  function tick() {
    var a = window.__audio, target = 0;
    if (a && a.analyser && a.playing) {
      if (!freq) freq = new Uint8Array(a.analyser.frequencyBinCount);
      a.analyser.getByteFrequencyData(freq);
      var sum = 0, n = Math.min(14, freq.length);
      for (var i = 1; i < n; i++) sum += freq[i];
      target = sum / ((n - 1) * 255);
    }
    level += (target - level) * 0.18;
    window.__level = level;
    document.documentElement.style.setProperty('--audio-level', level.toFixed(3));
    requestAnimationFrame(tick);
  }
  requestAnimationFrame(tick);
})();

// ── IMMERSION: music-reactive vortex (hero background) ──
(function() {
  var canvas = document.getElementById('vortex');
  if (!canvas) return;
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

  var ctx = canvas.getContext('2d');
  var w = 0, h = 0, dpr = 1, visible = true;

  function resize() {
    var r = canvas.getBoundingClientRect();
    dpr = Math.min(window.devicePixelRatio || 1, 1.5);
    w = Math.max(1, r.width); h = Math.max(1, r.height);
    canvas.width = Math.round(w * dpr);
    canvas.height = Math.round(h * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }
  window.addEventListener('resize', resize);
  resize();

  var t = 0, level = 0, avg = 0.05, lastBeat = 0, pulses = [];

  function draw(now) {
    requestAnimationFrame(draw);
    if (!visible) return;

    t += 0.006;
    var target = window.__level || 0;
    level += (target - level) * 0.22;
    if (target > Math.max(0.08, avg * 1.22) && now - lastBeat > 160) {
      pulses.push({ r: 0.05, a: 0.3 + level * 0.5 });
      lastBeat = now;
    }
    avg += (target - avg) * 0.015;

    ctx.clearRect(0, 0, w, h);

    var cx = w * 0.5, cy = h * 0.5;
    var R = Math.min(h * 0.56, w * 0.33) * (1 + level * 0.1);
    var N = 96, seg = 150;

    var g = ctx.createRadialGradient(cx, cy, 0, cx, cy, R * 1.15);
    g.addColorStop(0, 'rgba(255,255,255,' + (0.05 + level * 0.12).toFixed(3) + ')');
    g.addColorStop(0.45, 'rgba(255,255,255,' + (0.015 + level * 0.03).toFixed(3) + ')');
    g.addColorStop(1, 'rgba(8,8,8,0)');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, w, h);

    for (var i = 0; i < N; i++) {
      var f = i / (N - 1);
      var base = R * Math.pow(f, 0.92);
      var amp = 0.16 + level * 0.13;
      var rot = t * (0.35 + f * 0.6) + level * 0.2;
      var alpha = (0.04 + 0.11 * Math.pow(1 - f, 1.4)) * (0.7 + level * 1.35);
      ctx.beginPath();
      for (var j = 0; j <= seg; j++) {
        var a = (j / seg) * Math.PI * 2 + rot;
        var rr = base * (1
          + amp * Math.sin(a * 3 + f * 7 + t * 0.8)
          + amp * 0.55 * Math.sin(a * 5 - f * 11 - t * 0.6));
        var x = cx + Math.cos(a) * rr;
        var y = cy + Math.sin(a) * rr * 0.72;
        if (j === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
      }
      ctx.strokeStyle = 'rgba(255,255,255,' + Math.max(0, alpha).toFixed(3) + ')';
      ctx.lineWidth = Math.max(0.5, 0.9 - f * 0.4);
      ctx.stroke();
    }

    for (var k = pulses.length - 1; k >= 0; k--) {
      var p = pulses[k];
      p.r += (0.9 + level) * 0.012;
      p.a *= 0.965;
      if (p.a < 0.01 || p.r > 1.35) { pulses.splice(k, 1); continue; }
      ctx.beginPath();
      ctx.arc(cx, cy, R * p.r, 0, Math.PI * 2);
      ctx.strokeStyle = 'rgba(255,255,255,' + p.a.toFixed(3) + ')';
      ctx.lineWidth = 1;
      ctx.stroke();
    }
  }
  requestAnimationFrame(draw);

  if ('IntersectionObserver' in window) {
    var io = new IntersectionObserver(function(entries) {
      visible = entries[0].isIntersecting;
    }, { threshold: 0.02 });
    io.observe(canvas);
  }
})();
