// 모바일 청첩장 동작 v2
(function () {
  var CFG = window.WEDDING_CONFIG || {};
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };

  function toast(text) {
    var t = $('#toast'); t.textContent = text; t.classList.add('show');
    clearTimeout(t._h); t._h = setTimeout(function () { t.classList.remove('show'); }, 1600);
  }
  function fallback(text) {
    var ta = document.createElement('textarea'); ta.value = text; ta.style.position = 'fixed'; ta.style.opacity = '0';
    document.body.appendChild(ta); ta.select(); try { document.execCommand('copy'); } catch (e) {} ta.remove();
  }
  function copy(text) {
    var done = function () { toast('복사되었습니다'); };
    try {
      if (navigator.clipboard && window.isSecureContext) navigator.clipboard.writeText(text).then(done, function () { fallback(text); done(); });
      else { fallback(text); done(); }
    } catch (e) { fallback(text); done(); }
  }

  // 표지 꽃잎 (동작 줄이기 설정 시 생략, 화면 밖이면 정지)
  (function () {
    var fx = $('#fx'), hero = $('.hero');
    if (!fx || (window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches)) return;
    var rnd = function (a, b) { return a + Math.random() * (b - a); };
    var setH = function () { fx.style.setProperty('--h', hero.offsetHeight + 'px'); };
    setH(); window.addEventListener('resize', setH);
    if (fx.getAttribute('data-effect') === 'confetti') {
      // 빨강·분홍 컨페티: 직사각형 위주, 동그라미·하트 조금
      var cc = ['#E5383B', '#E5383B', '#F25C8A', '#F25C8A', '#F7A1B5', '#F7A1B5', '#FAD1DC', '#FFFFFF'];
      for (var k = 0; k < 26; k++) {
        var q = document.createElement('span'); q.className = 'conf';
        var col = cc[k % cc.length], kind = Math.random(), qs = q.style;
        if (kind < 0.15) {
          q.innerHTML = '<svg viewBox="0 0 24 24"><path d="M12 21C5 15.5 2 12.3 2 8.6 2 5.6 4.4 3.5 7.1 3.5c1.9 0 3.6 1 4.9 2.8 1.3-1.8 3-2.8 4.9-2.8 2.7 0 5.1 2.1 5.1 5.1 0 3.7-3 6.9-10 12.4z" fill="' + col + '"/></svg>';
          qs.setProperty('--w', rnd(14, 18) + 'px');
        } else {
          q.innerHTML = '<i></i>';
          var round = kind < 0.35, w = round ? rnd(9, 11) : rnd(8, 10);
          qs.setProperty('--w', w + 'px');
          qs.setProperty('--hh', (round ? w : rnd(13, 17)) + 'px');
          qs.setProperty('--br', round ? '50%' : '1px');
          qs.setProperty('--c', col);
        }
        qs.left = rnd(-3, 100) + '%';
        qs.setProperty('--d', rnd(6, 10) + 's');
        qs.setProperty('--dl', (-rnd(0, 10)) + 's');
        qs.setProperty('--x1', rnd(-30, 30) + 'px');
        qs.setProperty('--x2', rnd(-55, 55) + 'px');
        qs.setProperty('--r', rnd(1.2, 2.6) + 's');
        qs.setProperty('--a0', rnd(0, 180) + 'deg');
        qs.setProperty('--a1', rnd(360, 720) + 'deg');
        fx.appendChild(q);
      }
    }
    var colors = ['#F7C6D0', '#F9D9DF', '#FFFFFF', '#F3B5C2', '#FCE8EC'];
    for (var i = 0; i < (fx.getAttribute('data-effect') === 'confetti' ? 0 : 16); i++) {
      var p = document.createElement('span'); p.className = 'petal';
      var c = colors[i % colors.length];
      p.innerHTML = '<svg viewBox="0 0 24 24"><path d="M12 2C17.5 6.5 18.5 14 12 22C5.5 14 6.5 6.5 12 2Z" fill="' + c + '" fill-opacity=".9"/><path d="M12 5C12.5 10 12.5 15 12 20" stroke="#E8A9B6" stroke-opacity=".5" stroke-width=".8" fill="none"/></svg>';
      var st = p.style;
      st.left = rnd(-5, 100) + '%';
      st.setProperty('--s', rnd(13, 26) + 'px');
      st.setProperty('--d', rnd(9, 16) + 's');
      st.setProperty('--dl', (-rnd(0, 16)) + 's');
      st.setProperty('--x1', rnd(-40, 40) + 'px');
      st.setProperty('--x2', rnd(-70, 70) + 'px');
      st.setProperty('--r', rnd(2, 4) + 's');
      st.setProperty('--a0', rnd(-40, 40) + 'deg');
      st.setProperty('--a1', rnd(120, 260) + 'deg');
      fx.appendChild(p);
    }
    if ('IntersectionObserver' in window) {
      var fo = new IntersectionObserver(function (es) { fx.classList.toggle('paused', !es[0].isIntersecting); });
      fo.observe(hero);
    }
  })();

  // 표지 문구 손글씨 효과: 글자 윤곽을 차례로 그린 뒤 채움
  (function () {
    var svg = $('#hero-sign');
    if (!svg || !svg.getBBox || (window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches)) return;
    var ps = [].slice.call(svg.querySelectorAll('path'));
    var lens = ps.map(function (p) { return p.getTotalLength(); });
    var total = lens.reduce(function (a, b) { return a + b; }, 0);
    var dur = 2.8, t = 0.4;
    if (!ps[0] || !ps[0].animate) return;
    ps.forEach(function (p, i) {
      var L = lens[i], d = Math.max(0.12, dur * L / total);
      p.style.strokeDasharray = L + ' ' + L;
      p.animate([{ strokeDashoffset: L }, { strokeDashoffset: 0 }],
        { duration: d * 1000, delay: t * 1000, easing: 'ease-in-out', fill: 'both' });
      p.animate([{ fillOpacity: 0 }, { fillOpacity: 1 }],
        { duration: 600, delay: (t + d * 0.7) * 1000, easing: 'ease', fill: 'both' });
      t += d * 0.9;
    });
  })();

  // 스크롤 등장 효과
  var rv = $$('.rv');
  if ('IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } });
    }, { rootMargin: '0px 0px -8% 0px' });
    rv.forEach(function (el) { io.observe(el); });
  } else rv.forEach(function (el) { el.classList.add('in'); });

  // 카운트다운과 D-day (방문자 기기 시각 기준)
  var target = new Date(CFG.weddingAt || '2027-04-11T11:00:00+09:00');
  function tick() {
    var ms = Math.max(0, target - new Date());
    var s = Math.floor(ms / 1000);
    $('#cd-d').textContent = Math.floor(s / 86400);
    $('#cd-h').textContent = Math.floor(s % 86400 / 3600);
    $('#cd-m').textContent = Math.floor(s % 3600 / 60);
    $('#cd-s').textContent = s % 60;
  }
  tick(); setInterval(tick, 1000);
  (function () {
    var now = new Date(), today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
    var day = new Date(2027, 3, 11), d = Math.round((day - today) / 86400000), el = $('#dday');
    var h = '기택 <span class="heart">♥</span> 지은';
    if (d > 0) el.innerHTML = h + '의 결혼식이 <b>' + d + '</b>일 남았습니다.';
    else if (d === 0) el.innerHTML = '오늘은 ' + h + '의 결혼식 날입니다.';
    else el.innerHTML = h + '의 결혼식에 함께해 주셔서 감사합니다.';
  })();

  // 갤러리 더보기 (확대 기능 없음)
  $('#gal-more').addEventListener('click', function () {
    var open = $('#gal').classList.toggle('open');
    this.textContent = open ? '접기' : '더보기'; this.setAttribute('aria-expanded', open);
  });

  // 약도가 기본, 지도 탭을 누르면 그때 지도를 불러옴 (지도는 한 번 더 탭해야 조작 가능)
  var frame = $('.map-view iframe');
  var loadMap = function () { if (frame && !frame.src) frame.src = frame.getAttribute('data-src'); };
  $$('[data-view]').forEach(function (b) {
    b.addEventListener('click', function () {
      $$('[data-view]').forEach(function (x) { x.setAttribute('aria-selected', x === b); });
      $$('[data-panel]').forEach(function (p) { p.hidden = p.getAttribute('data-panel') !== b.getAttribute('data-view'); });
      if (b.getAttribute('data-view') === 'map') loadMap();
    });
  });
  if (frame) {
    var lock = $('.map-lock');
    lock.addEventListener('click', function () { lock.hidden = true; });
  }

  // 안내 탭
  $$('[data-tab]').forEach(function (b) {
    b.addEventListener('click', function () {
      $$('[data-tab]').forEach(function (x) { x.setAttribute('aria-selected', x === b); });
      $$('[data-tabpanel]').forEach(function (p) { p.hidden = p.getAttribute('data-tabpanel') !== b.getAttribute('data-tab'); });
    });
  });

  // 복사, 공유
  document.addEventListener('click', function (e) {
    var b = e.target.closest('[data-copy],[data-copy-from]');
    if (b) {
      if (b.hasAttribute('data-copy')) return copy(b.getAttribute('data-copy'));
      var num = b.parentElement.querySelector('.acc-num');
      if (num) { var parts = num.textContent.trim().split(' '); copy(parts.slice(1).join('').replace(/-/g, '') + ' ' + parts[0]); }
      return;
    }
    if (e.target.closest('[data-share]')) {
      var url = CFG.preview ? 'https://gitaek-sub.github.io/wedding/' : location.href.split('#')[0];
      var data = { title: '이기택 ♥ 이지은 결혼합니다', text: '2027년 4월 11일 일요일 오전 11시 · 서울대학교 이라운지', url: url };
      if (navigator.share) navigator.share(data).catch(function () {}); else copy(url);
    }
  });
  $('#link-btn').addEventListener('click', function () { copy(CFG.preview ? 'https://gitaek-sub.github.io/wedding/' : location.href.split('#')[0]); });

  // 큰 글씨 (선택은 이 기기에만 기억)
  var bigBtn = $('#big-btn');
  function setBig(on) { document.documentElement.classList.toggle('big', on); bigBtn.setAttribute('aria-pressed', on); }
  try { setBig(localStorage.getItem('big') === '1'); } catch (e) {}
  bigBtn.addEventListener('click', function () {
    var on = !document.documentElement.classList.contains('big'); setBig(on);
    try { localStorage.setItem('big', on ? '1' : '0'); } catch (e) {}
    toast(on ? '큰 글씨로 보기' : '기본 글씨로 보기');
  });

  // 목차, 글쓰기 창
  var menu = $('#menu'), gbd = $('#gb-dialog');
  function openDlg(d) { if (d.showModal) d.showModal(); else d.setAttribute('open', ''); }
  function closeDlg(d) { if (d.close) d.close(); else d.removeAttribute('open'); }
  $('#menu-btn').addEventListener('click', function () { openDlg(menu); });
  $$('#menu a').forEach(function (a) { a.addEventListener('click', function () { closeDlg(menu); }); });
  $$('[data-close]').forEach(function (b) { b.addEventListener('click', function () { closeDlg(b.closest('dialog')); }); });
  [menu, gbd].forEach(function (d) { d.addEventListener('click', function (e) { if (e.target === d) closeDlg(d); }); });

  // 갤러리 한 장씩 보기 (좌우로 넘김, 확대 없음)
  (function () {
    var lb = $('#lb'), tr = $('#lb-track'), cnt = $('#lb-i'), imgs = $$('#gal img'), n = imgs.length;
    var prev = $('#lb .prev'), next = $('#lb .next');
    var cur = function () { return Math.round(tr.scrollLeft / (tr.clientWidth || 1)); };
    var mark = function (i) { cnt.textContent = i + 1; prev.disabled = i <= 0; next.disabled = i >= n - 1; };
    var go = function (i, smooth) {
      i = Math.max(0, Math.min(n - 1, i));
      tr.scrollTo({ left: i * tr.clientWidth, behavior: smooth ? 'smooth' : 'auto' }); mark(i);
    };
    imgs.forEach(function (im, i) {
      im.addEventListener('click', function () {
        document.documentElement.classList.add('lb-on'); openDlg(lb); go(i, false);
      });
    });
    tr.addEventListener('scroll', function () { mark(cur()); }, { passive: true });
    prev.addEventListener('click', function () { go(cur() - 1, true); });
    next.addEventListener('click', function () { go(cur() + 1, true); });
    lb.addEventListener('keydown', function (e) {
      if (e.key === 'ArrowLeft') go(cur() - 1, true);
      if (e.key === 'ArrowRight') go(cur() + 1, true);
    });
    lb.addEventListener('close', function () { document.documentElement.classList.remove('lb-on'); });
  })();

  // 배경음악: 기본은 꺼짐, 버튼을 눌러야 재생
  (function () {
    var a = $('#bgm'), b = $('#bgm-btn');
    if (!a || !b) return;
    var set = function (on) {
      b.setAttribute('aria-pressed', on); b.setAttribute('aria-label', on ? '배경음악 끄기' : '배경음악 켜기');
    };
    b.addEventListener('click', function () {
      if (a.paused) {
        a.volume = 0.6;
        var p = a.play(); set(true);
        if (p && p.catch) p.catch(function () { set(false); toast('음악을 재생할 수 없습니다'); });
      } else { a.pause(); set(false); }
    });
    a.addEventListener('pause', function () { set(false); });
    a.addEventListener('play', function () { set(true); });
  })();

  // 확대 방지 (iOS 제스처·더블탭)
  ['gesturestart', 'gesturechange', 'gestureend'].forEach(function (n) {
    document.addEventListener(n, function (e) { e.preventDefault(); }, { passive: false });
  });
  var lastTouch = 0;
  document.addEventListener('touchend', function (e) {
    var now = Date.now(); if (now - lastTouch < 300) e.preventDefault(); lastTouch = now;
  }, { passive: false });

  // ---------- 방명록 ----------
  var URL = CFG.guestbookUrl, PER = 4, page = 1, entries = [];
  var list = $('#gb-list'), empty = $('#gb-empty'), pages = $('#gb-pages'), err = $('#gb-err'), form = $('#gb-form');
  function showErr(el, t) { el.textContent = t; el.hidden = !t; }
  function api(body) {
    return fetch(URL, { method: 'POST', headers: { 'Content-Type': 'text/plain;charset=utf-8' }, body: JSON.stringify(body) })
      .then(function (r) { return r.json(); });
  }
  function load() {
    if (!URL) return render();
    fetch(URL + '?action=list').then(function (r) { return r.json(); })
      .then(function (d) { entries = (d && d.entries) || []; render(); })
      .catch(function () { render(); });
  }
  function el(tag, cls, text) { var x = document.createElement(tag); if (cls) x.className = cls; if (text != null) x.textContent = text; return x; }
  function render() {
    var total = Math.max(1, Math.ceil(entries.length / PER)); if (page > total) page = total;
    list.innerHTML = ''; pages.innerHTML = '';
    empty.hidden = entries.length > 0;
    if (!URL) empty.innerHTML = CFG.preview ? '미리보기에서는 방명록 서버에 연결되지 않습니다.<br>게시된 사이트에서 글을 남길 수 있습니다.' : '방명록은 준비 중입니다.';
    entries.slice((page - 1) * PER, page * PER).forEach(function (e) {
      var item = el('div', 'gb-item'), top = el('div', 'top');
      top.appendChild(el('span', 'nick', e.nick)); top.appendChild(el('span', 'date', e.date));
      item.appendChild(top); item.appendChild(el('p', 'msg', e.message));
      var acts = el('div', 'acts'), bE = el('button', 'link-btn', '수정'), bD = el('button', 'link-btn', '삭제');
      bE.type = bD.type = 'button'; acts.appendChild(bE); acts.appendChild(bD); item.appendChild(acts);
      bE.onclick = function () { openEdit(item, e, 'edit'); };
      bD.onclick = function () { openEdit(item, e, 'delete'); };
      list.appendChild(item);
    });
    if (total > 1) for (var i = 1; i <= total; i++) (function (n) {
      var b = el('button', '', String(n)); b.type = 'button';
      if (n === page) b.setAttribute('aria-current', 'page');
      b.onclick = function () { page = n; render(); $('#guestbook').scrollIntoView(); };
      pages.appendChild(b);
    })(i);
  }
  function openEdit(item, e, act) {
    var old = $('.gb-edit', list); if (old) old.remove();
    var box = el('div', 'gb-edit'), ta = null;
    if (act === 'edit') { ta = el('textarea'); ta.rows = 3; ta.maxLength = 500; ta.value = e.message; ta.setAttribute('aria-label', '수정할 메시지'); box.appendChild(ta); }
    var pw = el('input'); pw.type = 'password'; pw.placeholder = '작성할 때 입력한 비밀번호'; pw.setAttribute('aria-label', '비밀번호 확인');
    var msg = el('p', 'err'); msg.hidden = true;
    var row = el('div', 'two'), ok = el('button', 'btn', act === 'edit' ? '수정 완료' : '삭제하기'), no = el('button', 'btn', '취소');
    ok.type = no.type = 'button'; row.appendChild(no); row.appendChild(ok);
    box.appendChild(pw); box.appendChild(msg); box.appendChild(row); item.appendChild(box);
    no.onclick = function () { box.remove(); };
    ok.onclick = function () {
      if (!pw.value) return showErr(msg, '비밀번호를 입력해 주세요.');
      if (ta && !ta.value.trim()) return showErr(msg, '메시지를 입력해 주세요.');
      ok.disabled = true;
      api({ action: act, id: e.id, password: pw.value, message: ta ? ta.value.trim() : '' }).then(function (d) {
        ok.disabled = false;
        if (!d.ok) return showErr(msg, d.error || '처리하지 못했습니다.');
        toast(act === 'edit' ? '수정되었습니다' : '삭제되었습니다'); load();
      }).catch(function () { ok.disabled = false; showErr(msg, '연결에 실패했습니다. 잠시 후 다시 시도해 주세요.'); });
    };
  }
  $('#gb-open').addEventListener('click', function () { showErr(err, ''); openDlg(gbd); });
  form.addEventListener('submit', function (ev) {
    ev.preventDefault();
    var nick = $('#gb-nick').value.trim(), pw = $('#gb-pw').value, text = $('#gb-msg').value.trim();
    if (!URL) return showErr(err, CFG.preview ? '미리보기에서는 글을 남길 수 없습니다.' : '방명록은 준비 중입니다.');
    if (!nick || !text) return showErr(err, '닉네임과 메시지를 입력해 주세요.');
    if (pw.length < 4) return showErr(err, '비밀번호를 4자 이상 입력해 주세요.');
    showErr(err, '');
    var btn = $('button[type=submit]', form); btn.disabled = true;
    api({ action: 'add', nick: nick, password: pw, message: text }).then(function (d) {
      btn.disabled = false;
      if (!d.ok) return showErr(err, d.error || '등록하지 못했습니다.');
      form.reset(); closeDlg(gbd); page = 1; toast('등록되었습니다'); load();
    }).catch(function () { btn.disabled = false; showErr(err, '연결에 실패했습니다. 잠시 후 다시 시도해 주세요.'); });
  });
  load();
})();
