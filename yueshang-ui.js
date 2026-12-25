/*!
 * 悦尚 ERP 统一组件库 · yueshang-ui.js
 * 版本：v1.2.0
 * Copyright (c) 2026 LaneLee20. All rights reserved.
 * SPDX-License-Identifier: LicenseRef-LaneLee20-Proprietary
 * 说明：本文件是「悦尚智能 ERP」全部交互控件的唯一实现。
 *       下拉选择器(SelPop) / 日期选择器(DatePick) / 时间选择器(TimePick) /
 *       浮动提示(Toast) / 弹窗(Modal) / 行常亮(RowPick) / 分页跳页(PagerJump) /
 *       看图灯箱(ImgViewer) / 标签栏水滴滑块(TabDrop) / 空状态(Empty)。
 *       新页面引用本文件后，禁止再自己复制粘贴一套日历 / 下拉。
 * 用法：<script src="/static/ui/yueshang-ui.js"></script>
 *      局部刷新（Pjax）后调用 YS.init(根节点) 重新挂载即可，天然幂等。
 * 兼容：不依赖任何第三方库；ES5 语法为主，老浏览器也能跑。
 */
(function (window, document) {
  'use strict';

  var YS = window.YS || (window.YS = {});
  YS.version = '1.0.0';

  /* =====================================================================
     0. 小工具
     ===================================================================== */
  function el(tag, cls, html) {
    var e = document.createElement(tag);
    if (cls) e.className = cls;
    if (html != null) e.innerHTML = html;
    return e;
  }
  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }
  function pad(n) { return (n < 10 ? '0' : '') + n; }
  function ymd(d) { return d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate()); }
  function parseYmd(s) {
    var m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(String(s || '').trim());
    if (!m) return null;
    return new Date(+m[1], +m[2] - 1, +m[3]);
  }
  function outside(node, e) { return node && !node.contains(e.target); }

  /* 每次打开浮层前，先关掉别的浮层：全站同一时刻只允许一个浮层 */
  var openFloats = [];
  function closeAllExcept(keep) {
    for (var i = openFloats.length - 1; i >= 0; i--) {
      if (openFloats[i] !== keep) { try { openFloats[i].__close(); } catch (_) {} }
    }
  }
  function track(node, closeFn) {
    node.__close = closeFn;
    openFloats.push(node);
  }
  function untrack(node) {
    var i = openFloats.indexOf(node);
    if (i >= 0) openFloats.splice(i, 1);
  }

  /* 把浮层摆到锚点下方；下方放不下就翻到上方 */
  function place(node, anchor, opts) {
    opts = opts || {};
    var r = anchor.getBoundingClientRect();
    var w = node.offsetWidth, h = node.offsetHeight;
    var vw = window.innerWidth, vh = window.innerHeight;
    var left = r.left + (opts.align === 'right' ? (r.width - w) : 0);
    left = Math.max(8, Math.min(left, vw - w - 8));
    var top = r.bottom + 5;
    if (top + h > vh - 8 && r.top - h - 5 > 8) top = r.top - h - 5;
    node.style.left = Math.round(left) + 'px';
    node.style.top = Math.round(top) + 'px';
  }

  /* =====================================================================
     1. 浮动提示 Toast
     —— 复用宿主页面已有的 .float-toast / #ft，避免一屏两个提示条
     ===================================================================== */
  var toastTimer = null;
  YS.toast = function (msg, ms) {
    var box = document.querySelector('.float-toast');
    if (!box) {
      box = el('div', 'float-toast');
      box.id = 'ft';
      document.body.appendChild(box);
    }
    box.textContent = msg == null ? '' : String(msg);
    box.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { box.classList.remove('show'); }, ms || 1800);
    return box;
  };
  /* 兼容 ERP 老代码里的 showToast() */
  if (typeof window.showToast !== 'function') window.showToast = YS.toast;

  /* =====================================================================
     2. 弹窗 Modal
     ===================================================================== */
  YS.modal = function (target) {
    var node = typeof target === 'string' ? document.querySelector(target) : target;
    if (!node) return { open: function () {}, close: function () {} };
    return {
      node: node,
      open: function () { node.classList.add('show'); },
      close: function () { node.classList.remove('show'); }
    };
  };
  /* 一句话轻提示（只有一个「知道了」按钮） */
  YS.alert = function (msg, onOk) {
    var bg = el('div', 'batch-modal-bg show');
    bg.innerHTML =
      '<div class="batch-modal alert-mini">' +
        '<div class="batch-modal-bd"><p class="modal-msg">' + esc(msg) + '</p></div>' +
        '<div class="batch-modal-ft"><button class="m-btn primary" type="button">知道了</button></div>' +
      '</div>';
    document.body.appendChild(bg);
    function done() { bg.remove(); if (onOk) onOk(); }
    bg.querySelector('button').addEventListener('click', done);
    bg.addEventListener('click', function (e) { if (e.target === bg) done(); });
    return bg;
  };
  /* 确认框 */
  YS.confirm = function (msg, onOk, opts) {
    opts = opts || {};
    var bg = el('div', 'batch-modal-bg show');
    bg.innerHTML =
      '<div class="batch-modal">' +
        '<div class="batch-modal-hd"><span></span><button class="batch-btn" type="button">✕</button></div>' +
        '<div class="batch-modal-bd"><p class="modal-msg">' + esc(msg) + '</p></div>' +
        '<div class="batch-modal-ft">' +
          '<button class="m-btn plain" type="button" data-ys-no>取消</button>' +
          '<button class="m-btn primary" type="button" data-ys-yes>' + esc(opts.okText || '确定') + '</button>' +
        '</div>' +
      '</div>';
    document.body.appendChild(bg);
    function done(ok) { bg.remove(); if (ok && onOk) onOk(); }
    bg.querySelector('[data-ys-yes]').addEventListener('click', function () { done(true); });
    bg.querySelector('[data-ys-no]').addEventListener('click', function () { done(false); });
    bg.querySelector('.batch-modal-hd .batch-btn').addEventListener('click', function () { done(false); });
    bg.addEventListener('click', function (e) { if (e.target === bg) done(false); });
    return bg;
  };

  /* =====================================================================
     3. 下拉选择器 SelPop（全站唯一实现，禁止再用原生 select / 自造弹层）
     ---------------------------------------------------------------------
     A. 自动接管：<select data-pop data-placeholder="请选择" data-clearable data-search>
        → 自动变成 iPad 风按钮 + 自绘弹层，value 变化会派发原生 change
     B. 手动调用：YS.select(anchorBtn, [{v:'a',t:'甲'}, …], {value:'a', onPick:fn})
     ===================================================================== */
  var selPop = null; // 页面内单例

  function closeSelPop() {
    if (!selPop) return;
    var p = selPop; selPop = null;
    untrack(p);
    p.classList.remove('show');
    var at = p.__anchor;
    if (at) at.classList.remove('open');
    setTimeout(function () { if (p.parentNode) p.parentNode.removeChild(p); }, 160);
  }

  YS.select = function (anchor, items, opts) {
    opts = opts || {};
    closeAllExcept(null);
    closeSelPop();
    items = items || [];
    var pop = el('div', 'sel-pop' + (opts.search ? ' srch' : ''));
    var sel = opts.value == null ? '' : String(opts.value);

    if (opts.search) {
      var sw = el('div', 'sel-srch');
      var inp = el('input');
      inp.type = 'text';
      inp.placeholder = opts.searchPlaceholder || '搜索…';
      sw.appendChild(inp);
      pop.appendChild(sw);
    }
    var list = el('div', 'sel-list');
    pop.appendChild(list);

    function paint(kw) {
      kw = (kw || '').trim().toLowerCase();
      list.innerHTML = '';
      var hit = 0;
      items.forEach(function (it, idx) {
        var label = it.t == null ? String(it.v) : String(it.t);
        if (kw && label.toLowerCase().indexOf(kw) < 0 && String(it.v).toLowerCase().indexOf(kw) < 0) return;
        hit++;
        var b = el('button', 'sel-it' + (String(it.v) === sel ? ' on' : ''), '<span>' + esc(label) + '</span>' +
          '<svg class="ok" viewBox="0 0 16 16" fill="none"><path d="M3.5 8.5l3 3 6-6.5" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>');
        b.type = 'button';
        b.addEventListener('click', function (e) {
          e.preventDefault(); e.stopPropagation();
          var v = String(it.v);
          closeSelPop();
          if (opts.onPick) opts.onPick(v, it);
          anchor.dispatchEvent(new CustomEvent('ys-pick', { detail: { value: v, item: it }, bubbles: true }));
        });
        list.appendChild(b);
      });
      if (!hit) list.appendChild(el('div', 'sel-empty', '没有匹配的选项'));
    }
    paint('');

    document.body.appendChild(pop);
    anchor.classList.add('open');
    pop.__anchor = anchor;
    track(pop, closeSelPop);
    selPop = pop;
    place(pop, anchor, { align: opts.align });
    requestAnimationFrame(function () { pop.classList.add('show'); });

    if (opts.search) {
      var si = pop.querySelector('.sel-srch input');
      si.addEventListener('input', function () { paint(si.value); });
      setTimeout(function () { si.focus(); }, 30);
    }
    return pop;
  };

  /* 把原生 select 换成组件库按钮（幂等：已换过就只刷新文字） */
  function enhanceSelect(s) {
    if (s.__ysPop) return;
    s.__ysPop = 1;
    var btn = el('button', 'cell-select-btn' + (s.dataset.clearable ? ' clearable' : '') +
      (s.dataset.placeholder ? ' has-ph' : ''));
    btn.type = 'button';
    if (s.style.width) btn.style.minWidth = s.style.width;
    btn.innerHTML = '<span class="cs-txt"></span>' +
      '<svg class="cs-arr" width="8" height="5" viewBox="0 0 8 5" fill="none"><path d="M1 1.5l3 3 3-3" stroke="currentColor" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round"/></svg>' +
      '<svg class="cs-x" viewBox="0 0 14 14" fill="none"><path d="M3 3l8 8M11 3l-8 8" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"/></svg>';
    s.parentNode.insertBefore(btn, s);
    s.style.display = 'none';

    function sync() {
      var opt = s.options[s.selectedIndex];
      var txt = btn.querySelector('.cs-txt');
      var has = !!(opt && opt.value !== '');
      txt.textContent = has ? opt.textContent : (s.dataset.placeholder || '');
      btn.classList.toggle('is-empty', !has);
      btn.classList.toggle('has-val', has);
    }
    function open() {
      var items = [];
      for (var i = 0; i < s.options.length; i++) {
        var o = s.options[i];
        if (o.value === '' && !s.dataset.placeholder) continue;
        items.push({ v: o.value, t: o.textContent });
      }
      YS.select(btn, items, {
        value: s.value,
        search: s.dataset.search === '1' || s.dataset.search === 'true',
        onPick: function (v) {
          s.value = v;
          s.dispatchEvent(new Event('input', { bubbles: true }));
          s.dispatchEvent(new Event('change', { bubbles: true }));
          sync();
        }
      });
    }
    btn.addEventListener('click', function (e) {
      e.preventDefault();
      var x = e.target.closest ? e.target.closest('.cs-x') : null;
      if (x && btn.classList.contains('has-val')) {
        closeSelPop();
        s.value = '';
        s.dispatchEvent(new Event('change', { bubbles: true }));
        sync();
        return;
      }
      if (btn.classList.contains('open')) { closeSelPop(); return; }
      open();
    });
    s.addEventListener('change', sync);
    sync();
  }

  /* 4) 带 data-options 的按钮：简单枚举下拉 */
  function enhanceOptionsBtn(btn) {
    if (btn.__ysOpt) return;
    btn.__ysOpt = 1;
    btn.addEventListener('click', function (e) {
      e.preventDefault();
      var list = (btn.dataset.options || '').split('|').filter(function (x) { return x !== ''; });
      var items = list.map(function (t) { return { v: t, t: t }; });
      var cur = btn.dataset.value || (btn.querySelector('.cs-txt') ? btn.querySelector('.cs-txt').textContent : '');
      YS.select(btn, items, {
        value: cur,
        search: btn.dataset.search === '1',
        onPick: function (v) {
          btn.dataset.value = v;
          var t = btn.querySelector('.cs-txt');
          if (t) t.textContent = v;
          btn.dispatchEvent(new CustomEvent('ys-pick', { detail: { value: v }, bubbles: true }));
        }
      });
    });
  }

  /* =====================================================================
     4. 日期选择器 DatePick
     ---------------------------------------------------------------------
     A. <button class="cell-date" data-value="2026-12-14"><span class="cd-txt">…</span>icon</button>
        → 点开日历，选完写回 data-value + 文字，并派发 ys-date 事件（detail.value）
     B. 手动：YS.date(anchorEl, {value:'2026-12-14', onPick:function(v){}})
     ===================================================================== */
  var dpNode = null;

  function closeDate() {
    if (!dpNode) return;
    var p = dpNode; dpNode = null;
    untrack(p);
    p.classList.remove('show');
    setTimeout(function () { if (p.parentNode) p.parentNode.removeChild(p); }, 160);
  }

  YS.date = function (anchor, opts) {
    opts = opts || {};
    closeAllExcept(null);
    closeDate();
    var cur = parseYmd(opts.value) || new Date();
    var view = new Date(cur.getFullYear(), cur.getMonth(), 1);
    var picked = opts.value && parseYmd(opts.value) ? opts.value : '';
    var pop = el('div', 'dp');
    document.body.appendChild(pop);
    dpNode = pop;
    track(pop, closeDate);

    function paint() {
      var y = view.getFullYear(), m = view.getMonth();
      var first = new Date(y, m, 1).getDay(); // 0=周日
      var lead = (first + 6) % 7;             // 周一为一周第一天
      var days = new Date(y, m + 1, 0).getDate();
      var today = ymd(new Date());
      var html = '<div class="dp-head"><div class="dp-title">' + y + ' 年 ' + (m + 1) + ' 月</div>' +
        '<div><button class="dp-arr" type="button" data-nav="-1">‹</button>' +
        '<button class="dp-arr" type="button" data-nav="1">›</button></div></div>' +
        '<div class="dp-week"><span>一</span><span>二</span><span>三</span><span>四</span><span>五</span><span>六</span><span>日</span></div>' +
        '<div class="dp-grid">';
      for (var i = 0; i < lead; i++) html += '<span class="dp-pad"></span>';
      for (var d = 1; d <= days; d++) {
        var ds = y + '-' + pad(m + 1) + '-' + pad(d);
        var cls = 'dp-d' + (ds === picked ? ' sel' : '') + (ds === today ? ' td' : '');
        html += '<button class="' + cls + '" type="button" data-d="' + ds + '">' + d + '</button>';
      }
      html += '</div><div class="dp-foot"><button class="dp-clear" type="button">清除</button>' +
        '<button class="dp-now" type="button">今天</button></div>';
      pop.innerHTML = html;
    }
    paint();
    place(pop, anchor, { align: opts.align });
    requestAnimationFrame(function () { pop.classList.add('show'); });

    function pick(v) {
      picked = v;
      closeDate();
      if (opts.onPick) opts.onPick(v);
      anchor.dispatchEvent(new CustomEvent('ys-date', { detail: { value: v }, bubbles: true }));
    }
    pop.addEventListener('click', function (e) {
      var nav = e.target.closest('[data-nav]');
      if (nav) { view.setMonth(view.getMonth() + (+nav.dataset.nav)); paint(); place(pop, anchor, { align: opts.align }); return; }
      var day = e.target.closest('[data-d]');
      if (day) { pick(day.dataset.d); return; }
      if (e.target.closest('.dp-clear')) { pick(''); return; }
      if (e.target.closest('.dp-now')) { pick(ymd(new Date())); return; }
    });
    return pop;
  };

  /* =====================================================================
     5. 时间选择器 TimePick（时/分两列滚动，点即生效）
     ===================================================================== */
  var tpNode = null;
  function closeTime() {
    if (!tpNode) return;
    var p = tpNode; tpNode = null;
    untrack(p);
    p.classList.remove('show');
    setTimeout(function () { if (p.parentNode) p.parentNode.removeChild(p); }, 150);
  }
  YS.time = function (anchor, opts) {
    opts = opts || {};
    closeAllExcept(null);
    closeTime();
    var cur = /^\d{1,2}:\d{2}$/.test(opts.value || '') ? opts.value : '09:00';
    var hh = cur.split(':')[0], mm = cur.split(':')[1];
    var pop = el('div', 'tp');
    var cols = [['时', 24], ['分', 60]];
    pop.innerHTML = cols.map(function (c, ci) {
      var h = '<div class="tp-col" data-c="' + ci + '">';
      for (var i = 0; i < c[1]; i++) {
        var v = pad(i);
        var on = (ci === 0 ? v === pad(+hh) : v === pad(+mm)) ? ' on' : '';
        h += '<div class="tp-it' + on + '" data-v="' + v + '">' + v + '</div>';
      }
      return h + '</div>';
    }).join('');
    document.body.appendChild(pop);
    tpNode = pop;
    track(pop, closeTime);
    place(pop, anchor, { align: opts.align });
    requestAnimationFrame(function () {
      pop.classList.add('show');
      var on = pop.querySelector('.tp-it.on');
      if (on) on.scrollIntoView({ block: 'center' });
    });
    pop.addEventListener('click', function (e) {
      var it = e.target.closest('.tp-it');
      if (!it) return;
      var ci = +it.parentNode.dataset.c;
      if (ci === 0) hh = it.dataset.v; else mm = it.dataset.v;
      var v = hh + ':' + mm;
      closeTime();
      if (opts.onPick) opts.onPick(v);
      anchor.dispatchEvent(new CustomEvent('ys-time', { detail: { value: v }, bubbles: true }));
    });
    return pop;
  };

  /* =====================================================================
     6. 表格行常亮 RowPick（点任一单元格 → 整行常亮，单选，刷新才清）
     ===================================================================== */
  var PICK_SKIP = '.batch-modal,.batch-modal-bg,.colcfg-bg,.dp,.tp,.sel-pop,.float-toast,.cell-date-pop,' +
    '.th-resizer,.imgviewer,.filter-menu,.sd-range-pop';
  function initRowPick() {
    if (window.__ysRowPick) return;
    window.__ysRowPick = 1;
    document.addEventListener('click', function (e) {
      if (e.target.closest(PICK_SKIP)) return;
      var t = e.target;
      // 点表头、点表格外：不改变常亮行
      var td = t.closest ? t.closest('td') : null;
      if (!td) return;
      var tr = td.closest('tr');
      if (!tr) return;
      var tbl = tr.closest('table');
      if (!tbl) return;
      var rows = tbl.querySelectorAll('tr.row-picked');
      for (var i = 0; i < rows.length; i++) rows[i].classList.remove('row-picked');
      tr.classList.add('row-picked');
    }, true);
  }

  /* =====================================================================
     7. 分页跳页 PagerJump（每个 .pager 自动补「跳第 N 页」）
     ===================================================================== */
  function initPagerJump() {
    var pagers = document.querySelectorAll('.pager');
    for (var i = 0; i < pagers.length; i++) {
      var p = pagers[i];
      if (p.__ysJump) continue;
      p.__ysJump = 1;
      var host = p.querySelector('.pg-jump');
      if (!host) {
        host = el('span', 'pg-jump');
        host.style.cssText = 'display:inline-flex;align-items:center;gap:4px;font-size:12px;color:var(--txt2)';
        host.innerHTML = '跳 <input class="pg-jump-inp" type="number" min="1" style="width:52px;height:24px;' +
          'border:1px solid #e4e8ef;border-radius:7px;font-size:12px;text-align:center;outline:none"> 页';
        p.appendChild(host);
      }
    }
  }
  /* pager 里的跳页输入回车 → 改 URL 的 pn 参数 */
  function initPagerJumpOnce() {
    if (window.__ysJumpKey) return;
    window.__ysJumpKey = 1;
    document.addEventListener('keydown', function (e) {
      var inp = e.target;
      if (!inp.classList || !inp.classList.contains('pg-jump-inp')) return;
      if (e.key !== 'Enter') return;
      e.preventDefault();
      var n = Math.max(1, parseInt(inp.value, 10) || 1);
      var u = new URL(location.href);
      u.searchParams.set('pn', String(n));
      location.href = u.toString();
    }, true);
  }

  /* =====================================================================
     8. 看图灯箱 ImgViewer（点图看大图，全站唯一实现）
     ===================================================================== */
  var ivNode = null;
  YS.imgViewer = {
    open: function (src, onEdit, onDelete) {
      if (!src) return;
      if (!ivNode) {
        ivNode = el('div', 'imgviewer');
        ivNode.innerHTML = '<button class="iv-close" type="button">✕</button>' +
          '<img alt=""><div class="iv-bar"></div>';
        document.body.appendChild(ivNode);
        ivNode.addEventListener('click', function (e) {
          if (e.target === ivNode || e.target.classList.contains('iv-close')) YS.imgViewer.close();
        });
      }
      var img = ivNode.querySelector('img');
      img.src = src;
      var bar = ivNode.querySelector('.iv-bar');
      bar.innerHTML = '';
      if (onEdit) {
        var b1 = el('button', 'iv-btn', '编辑图片');
        b1.type = 'button';
        b1.addEventListener('click', function () { YS.imgViewer.close(); onEdit(); });
        bar.appendChild(b1);
      }
      if (onDelete) {
        var b2 = el('button', 'iv-btn iv-del', '删除');
        b2.type = 'button';
        b2.addEventListener('click', function () { onDelete(); });
        bar.appendChild(b2);
      }
      ivNode.classList.add('show');
      document.addEventListener('keydown', ivEsc);
    },
    close: function () {
      if (!ivNode) return;
      ivNode.classList.remove('show');
      document.removeEventListener('keydown', ivEsc);
    }
  };
  function ivEsc(e) { if (e.key === 'Escape') YS.imgViewer.close(); }

  /* =====================================================================
     8.5 顶部工作台标签栏：激活态「水滴」滑块自动跟随
         用法 <div class="ys-tabs"><a class="ys-tab is-active">…</a>…</div>
         点击切换激活，抛 ys-tab 事件；点 .ys-tab-x 抛 ys-tab-close
         YS.tabs(el) 可手动刷新（侧边栏展开/收起、字体加载完后各调一次）
     ===================================================================== */
  function moveDrop(box) {
    var drop = box.querySelector('.ys-tabs-drop');
    if (!drop) {
      drop = el('div', 'ys-tabs-drop');
      box.insertBefore(drop, box.firstChild);
    }
    var act = box.querySelector('.ys-tab.is-active');
    if (!act) { drop.classList.remove('on'); return; }
    drop.style.width = act.offsetWidth + 'px';
    drop.style.height = act.offsetHeight + 'px';
    drop.style.top = act.offsetTop + 'px';
    drop.style.transform = 'translateX(' + act.offsetLeft + 'px)';
    drop.classList.add('on');
  }
  YS.tabs = function (box) {
    if (!box) {
      var all = document.querySelectorAll('.ys-tabs');
      for (var i = 0; i < all.length; i++) moveDrop(all[i]);
      return;
    }
    moveDrop(box);
  };
  function initTabs(root) {
    var boxes = root.querySelectorAll ? root.querySelectorAll('.ys-tabs') : [];
    for (var i = 0; i < boxes.length; i++) {
      (function (box) {
        if (box.__ysTabs) { moveDrop(box); return; }
        box.__ysTabs = 1;
        box.addEventListener('click', function (e) {
          var t = e.target.closest ? e.target.closest('.ys-tab') : null;
          if (!t || !box.contains(t)) return;
          if (e.target.closest('.ys-tab-x')) {
            t.dispatchEvent(new CustomEvent('ys-tab-close', { bubbles: true, detail: { tab: t } }));
            return;
          }
          var all = box.querySelectorAll('.ys-tab');
          for (var k = 0; k < all.length; k++) all[k].classList.remove('is-active');
          t.classList.add('is-active');
          moveDrop(box);
          t.dispatchEvent(new CustomEvent('ys-tab', {
            bubbles: true,
            detail: { tab: t, href: t.getAttribute('href') || '' }
          }));
        });
        moveDrop(box);
      })(boxes[i]);
    }
  }
  window.addEventListener('resize', function () { YS.tabs(); });

  /* =====================================================================
     9. 统一初始化（幂等，Pjax 换页后重跑只补新增的，不会双绑）
     ===================================================================== */
  YS.init = function (root) {
    root = root || document;
    var sels = root.querySelectorAll ? root.querySelectorAll('select[data-pop]') : [];
    for (var i = 0; i < sels.length; i++) enhanceSelect(sels[i]);
    var ob = root.querySelectorAll ? root.querySelectorAll('[data-options]') : [];
    for (var j = 0; j < ob.length; j++) enhanceOptionsBtn(ob[j]);
    var dates = root.querySelectorAll ? root.querySelectorAll('.cell-date') : [];
    for (var k = 0; k < dates.length; k++) {
      (function (btn) {
        if (btn.__ysDate) return;
        btn.__ysDate = 1;
        btn.addEventListener('click', function (e) {
          e.preventDefault();
          YS.date(btn, {
            value: btn.dataset.value || '',
            onPick: function (v) {
              btn.dataset.value = v;
              var t = btn.querySelector('.cd-txt');
              if (t) t.textContent = v || (btn.dataset.placeholder || '年 / 月 / 日');
              btn.classList.toggle('is-empty', !v);
            }
          });
        });
      })(dates[k]);
    }
    initRowPick();
    initPagerJump();
    initPagerJumpOnce();
    initTabs(root);
  };

  /* 8.5 空状态（v1.2.0）：YS.empty(el,'暂无数据','换个筛选再试','i-bell') */
  YS.empty = function (el, title, sub, icon) {
    var h = typeof el === 'string' ? document.querySelector(el) : el;
    if (!h) return;
    h.innerHTML = '<div class="ys-empty">' +
      (icon ? '<div class="ys-empty-ic"><svg aria-hidden="true"><use href="#' +
               String(icon).replace(/[^a-z0-9-]/gi, '') + '"/></svg></div>' : '') +
      '<div class="ys-empty-t">' + esc(title || '暂无数据') + '</div>' +
      (sub ? '<div class="ys-empty-s">' + esc(sub) + '</div>' : '') +
      '</div>';
  };

  /* 点击页面其它地方，关掉浮层 */
  document.addEventListener('click', function (e) {
    if (selPop && !selPop.contains(e.target) && !selPop.__anchor.contains(e.target)) closeSelPop();
    if (dpNode && !dpNode.contains(e.target) && !dpNode.__anchorHit) {
      // 日历只在点到「日历外面且不在它自己的触发按钮上」时关闭
      var a = e.target.closest ? e.target.closest('.cell-date') : null;
      if (!a) closeDate();
    }
    if (tpNode && !tpNode.contains(e.target)) closeTime();
  }, true);
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape') { closeSelPop(); closeDate(); closeTime(); }
  });

  /* 自启动 */
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', function () { YS.init(document); });
  } else {
    setTimeout(function () { YS.init(document); }, 0);
  }
  /* 挂在全局，方便既有页面直接替换 */
  window.YSUI = YS;
})(window, document);
