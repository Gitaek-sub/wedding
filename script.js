// 모바일 청첩장 동작: D-day, 복사, 공유, 확대 방지, 방명록
(function () {
  var CFG = window.WEDDING_CONFIG || {};

  function toast(text) {
    var t = document.getElementById('toast');
    t.textContent = text; t.classList.add('show');
    clearTimeout(t._h); t._h = setTimeout(function () { t.classList.remove('show'); }, 1600);
  }
  function copy(text) {
    var done = function () { toast('복사되었습니다'); };
    if (navigator.clipboard && window.isSecureContext) {
      navigator.clipboard.writeText(text).then(done, function () { fallback(text); done(); });
    } else { fallback(text); done(); }
  }
  function fallback(text) {
    var ta = document.createElement('textarea'); ta.value = text; ta.style.position = 'fixed'; ta.style.opacity = '0';
    document.body.appendChild(ta); ta.select(); try { document.execCommand('copy'); } catch (e) {} ta.remove();
  }

  // D-day: 방문자 기기의 오늘 날짜로 매번 계산 (자정이 지나면 하루씩 줄어듦)
  (function () {
    var p = (CFG.weddingDate || '2027-04-11').split('-').map(Number);
    var target = new Date(p[0], p[1] - 1, p[2]);
    var now = new Date(), today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
    var days = Math.round((target - today) / 86400000);
    var el = document.getElementById('dday');
    if (days > 0) el.innerHTML = '기택 <span class="heart">♥</span> 지은의 결혼식이 <b>' + days + '</b>일 남았습니다.';
    else if (days === 0) el.innerHTML = '오늘은 기택 <span class="heart">♥</span> 지은의 결혼식 날입니다.';
    else el.innerHTML = '기택 <span class="heart">♥</span> 지은의 결혼식에 함께해 주셔서 감사합니다.';
  })();

  // 복사 버튼: data-copy 값, 또는 바로 앞의 계좌번호 글자를 그대로 복사 (HTML만 고치면 함께 바뀜)
  document.addEventListener('click', function (e) {
    var b = e.target.closest('[data-copy],[data-copy-from]');
    if (!b) return;
    if (b.hasAttribute('data-copy')) return copy(b.getAttribute('data-copy'));
    var num = b.parentElement.querySelector('.acc-num');
    if (num) copy(num.textContent.replace(/^\S+\s/, '').replace(/-/g, '') + ' ' + num.textContent.split(' ')[0]);
  });

  // 공유
  document.getElementById('link-btn').addEventListener('click', function () { copy(location.href.split('#')[0]); });
  document.getElementById('share-btn').addEventListener('click', function () {
    var data = { title: '이기택 ♥ 이지은 결혼합니다', text: '2027년 4월 11일 일요일 오전 11시 · 서울대학교 이라운지', url: location.href.split('#')[0] };
    if (navigator.share) navigator.share(data).catch(function () {});
    else copy(data.url);
  });

  // 확대 방지: iOS 사파리는 viewport 설정을 무시하므로 제스처·더블탭을 따로 막는다
  ['gesturestart', 'gesturechange', 'gestureend'].forEach(function (n) {
    document.addEventListener(n, function (e) { e.preventDefault(); }, { passive: false });
  });
  var lastTouch = 0;
  document.addEventListener('touchend', function (e) {
    var now = Date.now(); if (now - lastTouch < 300) e.preventDefault(); lastTouch = now;
  }, { passive: false });

  // ---------- 방명록 ----------
  var URL = CFG.guestbookUrl, form = document.getElementById('gb-form');
  var list = document.getElementById('gb-list'), empty = document.getElementById('gb-empty');
  var err = document.getElementById('gb-err');
  var entries = [];

  function showErr(el, text) { el.textContent = text; el.hidden = !text; }
  function api(body) {
    // text/plain 으로 보내야 Apps Script 가 CORS 사전 요청 없이 받는다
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
    list.innerHTML = '';
    empty.hidden = entries.length > 0;
    entries.forEach(function (e) {
      var item = el('div', 'gb-item'), top = el('div', 'top');
      top.appendChild(el('span', 'nick', e.nick)); top.appendChild(el('span', 'date', e.date));
      item.appendChild(top); item.appendChild(el('p', 'msg', e.message));
      var acts = el('div', 'acts'), bE = el('button', 'link-btn', '수정'), bD = el('button', 'link-btn', '삭제');
      bE.type = bD.type = 'button'; acts.appendChild(bE); acts.appendChild(bD); item.appendChild(acts);
      bE.onclick = function () { openEdit(item, e, 'edit'); };
      bD.onclick = function () { openEdit(item, e, 'delete'); };
      list.appendChild(item);
    });
  }
  function openEdit(item, e, act) {
    var old = list.querySelector('.gb-edit'); if (old) old.remove();
    var box = el('div', 'gb-edit'), ta = null;
    if (act === 'edit') { ta = el('textarea'); ta.rows = 3; ta.maxLength = 500; ta.value = e.message; ta.setAttribute('aria-label', '수정할 메시지'); box.appendChild(ta); }
    var pw = el('input'); pw.type = 'password'; pw.placeholder = '작성할 때 입력한 비밀번호'; pw.setAttribute('aria-label', '비밀번호 확인');
    var msg = el('p', 'err'); msg.hidden = true;
    var row = el('div', 'row'), ok = el('button', 'btn', act === 'edit' ? '수정 완료' : '삭제하기'), no = el('button', 'btn', '취소');
    ok.type = no.type = 'button'; row.appendChild(ok); row.appendChild(no);
    box.appendChild(pw); box.appendChild(msg); box.appendChild(row); item.appendChild(box);
    no.onclick = function () { box.remove(); };
    ok.onclick = function () {
      if (!pw.value) return showErr(msg, '비밀번호를 입력해 주세요.');
      if (ta && !ta.value.trim()) return showErr(msg, '메시지를 입력해 주세요.');
      ok.disabled = true;
      api({ action: act, id: e.id, password: pw.value, message: ta ? ta.value.trim() : '' })
        .then(function (d) {
          ok.disabled = false;
          if (!d.ok) return showErr(msg, d.error || '처리하지 못했습니다.');
          toast(act === 'edit' ? '수정되었습니다' : '삭제되었습니다'); load();
        }).catch(function () { ok.disabled = false; showErr(msg, '연결에 실패했습니다. 잠시 후 다시 시도해 주세요.'); });
    };
  }
  form.addEventListener('submit', function (ev) {
    ev.preventDefault();
    var nick = document.getElementById('gb-nick').value.trim();
    var pw = document.getElementById('gb-pw').value;
    var text = document.getElementById('gb-msg').value.trim();
    if (!URL) return showErr(err, '방명록은 준비 중입니다.');
    if (!nick || !text) return showErr(err, '닉네임과 메시지를 입력해 주세요.');
    if (pw.length < 4) return showErr(err, '비밀번호를 4자 이상 입력해 주세요.');
    showErr(err, '');
    var btn = form.querySelector('button[type=submit]'); btn.disabled = true;
    api({ action: 'add', nick: nick, password: pw, message: text }).then(function (d) {
      btn.disabled = false;
      if (!d.ok) return showErr(err, d.error || '등록하지 못했습니다.');
      form.reset(); toast('등록되었습니다'); load();
    }).catch(function () { btn.disabled = false; showErr(err, '연결에 실패했습니다. 잠시 후 다시 시도해 주세요.'); });
  });
  load();
})();
