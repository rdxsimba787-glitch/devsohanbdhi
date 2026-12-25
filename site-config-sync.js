(function () {
  'use strict';

  function safeUrl(raw) {
    if (typeof raw !== 'string') return '#';
    var trimmed = raw.trim();
    if (!trimmed || trimmed === '#') return '#';
    var lower = trimmed.toLowerCase();
    if (lower.indexOf('javascript:') === 0 || lower.indexOf('data:') === 0 || lower.indexOf('vbscript:') === 0) {
      return '#';
    }
    return trimmed;
  }

  function getContainer(id) {
    var mounted = document.getElementById(id);
    if (mounted) return mounted;
    var tpl = document.getElementById('site-modals-tpl');
    if (tpl && tpl.content) {
      return tpl.content.querySelector('#' + id);
    }
    return null;
  }

  function buildVersionRow(item, opts) {
    var row = document.createElement('div');
    row.className = 'version-item';

    var info = document.createElement('div');
    info.className = 'version-info';

    var h3 = document.createElement('h3');
    h3.textContent = item.label || '';
    info.appendChild(h3);

    var p = document.createElement('p');
    p.textContent = item.description || '';
    info.appendChild(p);

    var a = document.createElement('a');
    var href = safeUrl(item.href);
    a.setAttribute('href', href);
    a.className = opts.buttonClass;
    a.textContent = item.buttonText || 'VIEW';

    if (opts.dataAttr && opts.dataValue) {
      a.setAttribute(opts.dataAttr, opts.dataValue);
    }
    if (href !== '#' && /^https?:\/\//i.test(href)) {
      a.setAttribute('target', '_blank');
      a.setAttribute('rel', 'noopener noreferrer');
    }

    row.appendChild(info);
    row.appendChild(a);
    return row;
  }

  var VIEW_ID_MAP = {
    '2.5': 'modalViewComingSoon',
    '3.0': 'modalViewVersion3',
    '4.0': 'modalViewVersion4_0',
    '5.0': 'modalViewVersion5_0',
    '5.5': 'modalViewVersion5_5',
    '6.0': 'modalViewVersion6_0',
    '6.5': 'modalViewVersion6_5',
    '7.0': 'modalViewVersion7_0',
    '7.5': 'modalViewVersion7_5',
    '8.0': 'modalViewVersion8_0',
    '8.5': 'modalViewVersion8_5',
    '9.0': 'modalViewVersion9_0',
    '9.5': 'modalViewVersion9_5',
    '10.0': 'modalViewVersion10_0',
    '10.5': 'modalViewVersion10_5',
    '11.0': 'modalViewVersion11_0',
    '11.5': 'modalViewVersion11_5',
    '12.0': 'modalViewVersion12_0',
    '12.5': 'modalViewVersion12_5',
    '13.0': 'modalViewVersion13_0',
    '13.5': 'modalViewVersion13_5',
    '14.0': 'modalViewVersion14_0',
    '14.5': 'modalViewVersion14_5',
    '15.0': 'modalViewVersion15_0',
    '15.5': 'modalViewVersion15_5',
    '16.0': 'modalViewVersion16_0',
    '16.5': 'modalViewVersion16_5',
    '17.0': 'modalViewVersion17_0',
    '17.5': 'modalViewVersion17_5',
    '18.0': 'modalViewVersion18_0',
    '18.5': 'modalViewVersion18_5'
  };

  function applyConfig(cfg) {
    if (!cfg || typeof cfg !== 'object') return;

    if (cfg.siteTitle) {
      document.title = String(cfg.siteTitle);
    }

    if (cfg.siteDescription) {
      var metaDesc = document.querySelector('meta[name="description"]');
      if (metaDesc) metaDesc.setAttribute('content', String(cfg.siteDescription));
    }

    // Apply Website Versions
    if (Array.isArray(cfg.versions)) {
      var vView = getContainer('modalViewVersions');
      var vList = vView && vView.querySelector('.versions-list');
      if (vList) {
        vList.textContent = '';
        cfg.versions.forEach(function (item) {
          if (item.visible === false) return;
          var hasExternalHref = item.href && item.href !== '#';
          var row = buildVersionRow(item, {
            buttonClass: hasExternalHref ? 'version-btn version-btn-open' : 'version-btn version-view-btn',
            dataAttr: !hasExternalHref && item.dataVersion ? 'data-version' : '',
            dataValue: item.dataVersion || ''
          });
          vList.appendChild(row);

          // Sync matching sub-view heading title (e.g. "Version 1.0" -> "V1.0")
          var targetId = item.dataVersion && VIEW_ID_MAP[item.dataVersion];
          if (targetId) {
            var subView = getContainer(targetId);
            var h2 = subView && subView.querySelector('.modal-title');
            if (h2 && item.label) {
              h2.textContent = String(item.label).replace(/^Version\s+/i, 'V');
            }
          }
        });
      }
    }

    // Apply Bot Versions
    if (Array.isArray(cfg.botVersions)) {
      var bView = getContainer('modalViewBotVersions');
      var bList = bView && bView.querySelector('.versions-list');
      if (bList) {
        bList.textContent = '';
        cfg.botVersions.forEach(function (item) {
          if (item.visible === false) return;
          var hasExternalHref = item.href && item.href !== '#';
          var row = buildVersionRow(item, {
            buttonClass: !hasExternalHref && item.dataBotVersion ? 'version-btn bot-version-view-btn' : 'version-btn',
            dataAttr: !hasExternalHref && item.dataBotVersion ? 'data-bot-version' : '',
            dataValue: item.dataBotVersion || ''
          });
          bList.appendChild(row);
        });
      }
    }

    // Apply Extra modal lists (Security, Custom APK, GitHub Project)
    if (Array.isArray(cfg.extras)) {
      var byModal = {};
      cfg.extras.forEach(function (item) {
        if (!item.modal || item.visible === false) return;
        if (!byModal[item.modal]) byModal[item.modal] = [];
        byModal[item.modal].push(item);
      });
      var defaultIds = {
        securityModal: 'appSecurityBtn',
        customApkVersionsModal: 'customApkVersionOne',
        githubProjectModal: 'githubUidCheckerOpenBtn'
      };
      Object.keys(byModal).forEach(function (modalId) {
        var modal = getContainer(modalId);
        var list = modal && modal.querySelector('.versions-list');
        if (!list) return;
        list.textContent = '';
        byModal[modalId].forEach(function (item, idx) {
          var row = buildVersionRow(item, { buttonClass: 'version-btn version-btn-open' });
          if (idx === 0 && defaultIds[modalId]) {
            var btn = row.querySelector('a');
            if (btn) btn.id = defaultIds[modalId];
          }
          list.appendChild(row);
        });
      });
    }

    // Apply Telegram popup settings
    if (cfg.telegramPopup && typeof cfg.telegramPopup === 'object') {
      var tg = cfg.telegramPopup;
      var overlay = document.getElementById('tg-popup-overlay');
      if (overlay) {
        if (tg.enabled === false) {
          overlay.style.display = 'none';
          window.openTgPopup = function () {};
        } else {
          var box = document.getElementById('tg-popup-box');
          if (box) {
            var h = box.querySelector('h2, h3');
            if (h && tg.title) h.textContent = String(tg.title);
            var msg = box.querySelector('p');
            if (msg && tg.message) msg.textContent = String(tg.message);
            var link = box.querySelector('a[href]');
            if (link) {
              if (tg.url) link.setAttribute('href', safeUrl(tg.url));
              if (tg.buttonText) link.textContent = String(tg.buttonText);
            }
          }
        }
      }
    }

    // Apply Maintenance Mode overlay if enabled
    var existingBanner = document.getElementById('site-maintenance-overlay');
    if (cfg.maintenanceMode) {
      if (!existingBanner) {
        var wrap = document.createElement('div');
        wrap.id = 'site-maintenance-overlay';
        wrap.style.cssText = 'position:fixed;inset:0;z-index:99999;background:rgba(4,8,16,0.96);backdrop-filter:blur(12px);display:flex;align-items:center;justify-content:center;padding:24px;color:#fff;font-family:Inter,system-ui,sans-serif;text-align:center;';
        var card = document.createElement('div');
        card.style.cssText = 'max-width:440px;width:100%;padding:32px;border-radius:16px;background:rgba(255,255,255,0.04);border:1px solid rgba(255,255,255,0.12);';
        var title = document.createElement('h2');
        title.style.cssText = 'font-size:1.5rem;margin:0 0 12px;font-weight:700;';
        title.textContent = cfg.siteTitle || 'Maintenance';
        var desc = document.createElement('p');
        desc.style.cssText = 'color:rgba(255,255,255,0.72);line-height:1.6;margin:0;';
        desc.textContent = cfg.maintenanceMessage || 'We are currently updating the site. Please check back shortly.';
        card.appendChild(title);
        card.appendChild(desc);
        wrap.appendChild(card);
        document.body.appendChild(wrap);
      }
    } else if (existingBanner) {
      existingBanner.remove();
    }
  }

  function loadAndApply() {
    fetch('/api/site-config', { cache: 'no-store' })
      .then(function (r) {
        if (!r.ok) return null;
        return r.json();
      })
      .then(function (cfg) {
        if (cfg) applyConfig(cfg);
      })
      .catch(function () {});
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', loadAndApply);
  } else {
    loadAndApply();
  }
})();
