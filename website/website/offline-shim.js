/* SiteSaver Offline Runtime Shim */
(function () {
  if (window.__SITESAVER_SHIM_LOADED__) return;
  window.__SITESAVER_SHIM_LOADED__ = true;

  var scriptEl = document.currentScript || document.querySelector('script[data-sitesaver-shim]');
  var ROOT_PREFIX = (scriptEl && scriptEl.getAttribute('data-sitesaver-prefix')) || '';
  var ORIGIN = "https://jxe-glory-v5-u1x0.onrender.com";
  var MAP = {"https://jxe-glory-v5-u1x0.onrender.com/assets/guild-emblem.jpg":"assets/guild-emblem.jpg","/assets/guild-emblem.jpg":"assets/guild-emblem.jpg","https://jxe-glory-v5-u1x0.onrender.com/":"index.html","/":"index.html","https://jxe-glory-v5-u1x0.onrender.com/index.html":"index.html","/index.html":"index.html","https://jxe-glory-v5-u1x0.onrender.com/index.htm":"index.html","/index.htm":"index.html"};

  function lookupLocal(rawUrl) {
    if (!rawUrl || typeof rawUrl !== 'string') return rawUrl;
    var trimmed = rawUrl.trim();
    if (
      !trimmed ||
      trimmed.indexOf('data:') === 0 ||
      trimmed.indexOf('blob:') === 0 ||
      trimmed.indexOf('javascript:') === 0 ||
      trimmed.indexOf('mailto:') === 0 ||
      trimmed.indexOf('#') === 0
    ) {
      return rawUrl;
    }

    var noHash = trimmed.split('#')[0];
    if (MAP[noHash]) return ROOT_PREFIX + MAP[noHash];

    try {
      var u = new URL(trimmed, ORIGIN + '/');
      if (MAP[u.href.split('#')[0]]) return ROOT_PREFIX + MAP[u.href.split('#')[0]];
      if (u.origin === ORIGIN) {
        var rel = u.pathname + u.search;
        if (MAP[rel]) return ROOT_PREFIX + MAP[rel];
        if (MAP[u.pathname]) return ROOT_PREFIX + MAP[u.pathname];
        var stripped = u.pathname.replace(/^\/+/, '');
        if (MAP['/' + stripped]) return ROOT_PREFIX + MAP['/' + stripped];
      }
    } catch (e) {}

    return rawUrl;
  }

  window.__SITESAVER_RESOLVE__ = lookupLocal;

  if (typeof window.fetch === 'function') {
    var origFetch = window.fetch.bind(window);
    window.fetch = function (input, init) {
      try {
        if (typeof input === 'string') {
          input = lookupLocal(input);
        } else if (input && typeof input.url === 'string') {
          var mapped = lookupLocal(input.url);
          if (mapped !== input.url) {
            input = new Request(mapped, input);
          }
        }
      } catch (e) {}
      return origFetch(input, init);
    };
  }

  if (typeof window.XMLHttpRequest === 'function') {
    var origOpen = XMLHttpRequest.prototype.open;
    XMLHttpRequest.prototype.open = function (method, url) {
      try {
        if (typeof url === 'string') {
          arguments[1] = lookupLocal(url);
        }
      } catch (e) {}
      return origOpen.apply(this, arguments);
    };
  }

  if (typeof window.Audio === 'function') {
    var OrigAudio = window.Audio;
    window.Audio = function (src) {
      return new OrigAudio(src ? lookupLocal(src) : src);
    };
    window.Audio.prototype = OrigAudio.prototype;
  }

  function wrapSrcDescriptor(proto) {
    if (!proto) return;
    var desc = Object.getOwnPropertyDescriptor(proto, 'src');
    if (desc && desc.set && desc.get) {
      Object.defineProperty(proto, 'src', {
        configurable: true,
        enumerable: desc.enumerable,
        get: function () { return desc.get.call(this); },
        set: function (val) { return desc.set.call(this, lookupLocal(val)); }
      });
    }
  }

  wrapSrcDescriptor(HTMLImageElement && HTMLImageElement.prototype);
  wrapSrcDescriptor(HTMLMediaElement && HTMLMediaElement.prototype);
  wrapSrcDescriptor(HTMLScriptElement && HTMLScriptElement.prototype);
})();
