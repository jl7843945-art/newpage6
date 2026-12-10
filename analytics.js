/* ============================================================
   ALLOYTI — GA4 analytics loader + conversion events
   直投 gtag.js（无 GTM 容器）。全局事件委托，零改动埋点所有页面的
   WhatsApp / mailto 链接；表单成功由 app.js 调用 window.ga4Track。

   GA_MEASUREMENT_ID 已于 2026-12-10 设为真实 ID（G-68JWFWDSGX）。
   若将来改用占位符 G-XXXXXXXXXX，脚本会完全静默（不加载 gtag、不 push
   事件），便于先合入代码、后开统计。改此文件后须跑 _build_min.py 重压缩。
   ============================================================ */
(function () {
  "use strict";

  var GA_MEASUREMENT_ID = "G-68JWFWDSGX"; // ALLOYTI GA4 网站数据流（2026-12-10 创建）

  var dataLayer = window.dataLayer || (window.dataLayer = []);
  window.gtag = window.gtag || function () { dataLayer.push(arguments); };

  // 占位符：加载器与事件函数就位，但不发任何数据
  var LIVE = /^G-[A-Z0-9]+$/.test(GA_MEASUREMENT_ID) && GA_MEASUREMENT_ID !== "G-XXXXXXXXXX";

  // 当前语言：静态页用 data-static-lang，动态页用 app.js 设定的 lang
  function currentLang() {
    var h = document.documentElement;
    var l = h.getAttribute("data-static-lang") || window.ALLoytiLang || h.getAttribute("lang");
    return l || "en";
  }

  function pagePath() {
    try { return location.pathname + location.search; } catch (e) { return ""; }
  }

  // 统一的事件上报入口；供 app.js 表单成功回调、本脚本事件委托调用
  window.ga4Track = function (name, params) {
    if (!LIVE) return;
    var p = {};
    if (params && typeof params === "object") {
      for (var k in params) { if (Object.prototype.hasOwnProperty.call(params, k)) p[k] = params[k]; }
    }
    p.page_lang = currentLang();
    p.page_path = pagePath();
    try { window.gtag("event", name, p); } catch (e) {}
  };

  if (LIVE) {
    // 标准 gtag.js 引导
    var s = document.createElement("script");
    s.async = true;
    s.src = "https://www.googletagmanager.com/gtag/js?id=" + encodeURIComponent(GA_MEASUREMENT_ID);
    var first = document.getElementsByTagName("script")[0];
    if (first && first.parentNode) first.parentNode.insertBefore(s, first);
    else document.head.appendChild(s);

    window.gtag("js", new Date());
    window.gtag("config", GA_MEASUREMENT_ID, {
      anonymize_ip: true,
      allow_google_signals: false,
      send_page_view: true
    });
  }

  // ---------- 全局事件委托：WhatsApp / 邮箱点击 ----------
  function linkKind(node) {
    var a = node;
    while (a && a !== document.body && a.nodeName !== "A") a = a.parentNode;
    if (!a || a.nodeName !== "A") return null;
    var href = a.getAttribute("href") || "";
    if (/^https?:\/\/(?:www\.)?wa\.me\//i.test(href) || /api\.whatsapp\.com/i.test(href)) return "whatsapp";
    if (/^mailto:/i.test(href)) return "email";
    return null;
  }

  function onDocumentClick(ev) {
    var t = ev.target;
    if (!t) return;
    var kind = linkKind(t.nodeType === 1 ? t : t.parentNode);
    if (kind === "whatsapp") {
      window.ga4Track("whatsapp_click", { link_location: "site_link" });
    } else if (kind === "email") {
      window.ga4Track("email_click", { link_location: "site_link" });
    }
  }

  if (document.addEventListener) {
    document.addEventListener("click", onDocumentClick, false);
  }
})();
