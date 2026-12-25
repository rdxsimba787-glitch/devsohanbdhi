(function () {
  'use strict';

  var authToken = ''; // kept strictly in JS memory (never localStorage/sessionStorage)
  var config = null;
  var dirty = false;
  var editCtx = null; // { listKey, index }
  var confirmCallback = null;
  var toastTimer = null;

  var loginView = document.getElementById('loginView');
  var dashboardView = document.getElementById('dashboardView');
  var loginForm = document.getElementById('loginForm');
  var adminPasswordInput = document.getElementById('adminPassword');
  var loginError = document.getElementById('loginError');
  var loginBtn = document.getElementById('loginBtn');
  var saveAllBtn = document.getElementById('saveAllBtn');
  var logoutBtn = document.getElementById('logoutBtn');
  var statsGrid = document.getElementById('statsGrid');
  var versionsList = document.getElementById('versionsList');
  var botVersionsList = document.getElementById('botVersionsList');
  var extrasList = document.getElementById('extrasList');
  var versionSearch = document.getElementById('versionSearch');

  var editModal = document.getElementById('editModal');
  var editForm = document.getElementById('editForm');
  var editModalTitle = document.getElementById('editModalTitle');
  var fieldModalWrap = document.getElementById('fieldModalWrap');
  var fieldDataVersionWrap = document.getElementById('fieldDataVersionWrap');
  var editModalSelect = document.getElementById('editModalSelect');
  var editLabel = document.getElementById('editLabel');
  var editDesc = document.getElementById('editDesc');
  var editButtonText = document.getElementById('editButtonText');
  var editDataKey = document.getElementById('editDataKey');
  var editHref = document.getElementById('editHref');
  var editVisible = document.getElementById('editVisible');

  var confirmModal = document.getElementById('confirmModal');
  var confirmTitle = document.getElementById('confirmTitle');
  var confirmMessage = document.getElementById('confirmMessage');
  var toastEl = document.getElementById('toast');

  function showToast(msg, isError) {
    toastEl.textContent = msg;
    toastEl.className = isError ? 'toast error' : 'toast';
    if (toastTimer) clearTimeout(toastTimer);
    toastTimer = setTimeout(function () {
      toastEl.className = 'toast hidden';
    }, 3200);
  }

  function apiFetch(url, opts) {
    var options = opts || {};
    options.headers = options.headers || {};
    options.headers['Content-Type'] = 'application/json';
    if (authToken) {
      options.headers['Authorization'] = 'Bearer ' + authToken;
    }
    return fetch(url, options).then(function (res) {
      return res.json().catch(function () { return {}; }).then(function (data) {
        if (res.status === 401 && url !== '/api/admin/login' && url !== '/api/admin/change-password') {
          authToken = '';
          showLogin();
          throw new Error('Session expired. Please sign in again.');
        }
        if (!res.ok) {
          throw new Error(data.error || 'Request failed');
        }
        return data;
      });
    });
  }

  function showLogin() {
    loginView.classList.remove('hidden');
    dashboardView.classList.add('hidden');
    adminPasswordInput.value = '';
    loginError.textContent = '';
  }

  function showDashboard() {
    loginView.classList.add('hidden');
    dashboardView.classList.remove('hidden');
  }

  function markDirty(state) {
    dirty = state;
    saveAllBtn.textContent = dirty ? 'Save Changes *' : 'Save Changes';
  }

  function openConfirm(title, message, onConfirm) {
    confirmTitle.textContent = title;
    confirmMessage.textContent = message;
    confirmCallback = onConfirm;
    confirmModal.classList.remove('hidden');
  }

  function renderStats() {
    statsGrid.textContent = '';
    var versions = config.versions || [];
    var visibleCount = versions.filter(function (v) { return v.visible !== false; }).length;
    var hiddenCount = versions.length - visibleCount;
    var botCount = (config.botVersions || []).length;
    var cards = [
      { label: 'Website Versions', value: String(versions.length) },
      { label: 'Visible / Hidden', value: visibleCount + ' / ' + hiddenCount },
      { label: 'Bot Versions', value: String(botCount) },
      { label: 'Site Status', value: config.maintenanceMode ? 'Maintenance' : 'Live' },
    ];
    cards.forEach(function (c) {
      var div = document.createElement('div');
      div.className = 'stat-card';
      var l = document.createElement('div');
      l.className = 'stat-label';
      l.textContent = c.label;
      var v = document.createElement('div');
      v.className = 'stat-value';
      v.textContent = c.value;
      div.appendChild(l);
      div.appendChild(v);
      statsGrid.appendChild(div);
    });
  }

  function makeBtn(text, cls, onClick) {
    var b = document.createElement('button');
    b.type = 'button';
    b.className = cls;
    b.textContent = text;
    b.addEventListener('click', onClick);
    return b;
  }

  function renderList(container, listKey, items, query) {
    container.textContent = '';
    var q = (query || '').trim().toLowerCase();
    var shown = 0;

    items.forEach(function (item, index) {
      if (q) {
        var hay = ((item.label || '') + ' ' + (item.description || '') + ' ' + (item.href || '')).toLowerCase();
        if (hay.indexOf(q) === -1) return;
      }
      shown++;
      var row = document.createElement('div');
      row.className = item.visible === false ? 'item-row hidden-item' : 'item-row';

      var left = document.createElement('div');
      var title = document.createElement('div');
      title.className = 'item-title';
      title.textContent = item.label || '(Untitled)';

      var tag = document.createElement('span');
      tag.className = item.visible === false ? 'tag off' : 'tag';
      tag.textContent = item.visible === false ? 'Hidden' : 'Visible';
      title.appendChild(tag);

      var sub = document.createElement('div');
      sub.className = 'item-sub';
      sub.textContent = item.description || '';

      var meta = document.createElement('div');
      meta.className = 'item-meta';
      if (listKey === 'extras') {
        meta.textContent = (item.modal || '') + ' · ' + (item.href || '#');
      } else {
        var keyText = item.dataVersion ? 'view=' + item.dataVersion : item.dataBotVersion ? 'bot=' + item.dataBotVersion : 'custom';
        meta.textContent = keyText + ' · ' + (item.href || '#') + ' · btn: ' + (item.buttonText || 'VIEW');
      }

      left.appendChild(title);
      if (item.description) left.appendChild(sub);
      left.appendChild(meta);

      var actions = document.createElement('div');
      actions.className = 'row-actions';
      if (!q && index > 0) {
        actions.appendChild(makeBtn('↑', 'btn btn-sm', function () {
          var tmp = items[index - 1];
          items[index - 1] = items[index];
          items[index] = tmp;
          markDirty(true);
          renderAll();
        }));
      }
      if (!q && index < items.length - 1) {
        actions.appendChild(makeBtn('↓', 'btn btn-sm', function () {
          var tmp = items[index + 1];
          items[index + 1] = items[index];
          items[index] = tmp;
          markDirty(true);
          renderAll();
        }));
      }
      actions.appendChild(makeBtn(item.visible === false ? 'Show' : 'Hide', 'btn btn-sm', function () {
        item.visible = item.visible === false;
        markDirty(true);
        renderAll();
      }));
      actions.appendChild(makeBtn('Edit', 'btn btn-sm', function () {
        openEditModal(listKey, index);
      }));
      actions.appendChild(makeBtn('Delete', 'btn btn-sm btn-danger', function () {
        openConfirm('Delete Item', 'Remove "' + (item.label || 'this item') + '"?', function () {
          items.splice(index, 1);
          markDirty(true);
          renderAll();
          showToast('Item removed. Click Save Changes to persist.');
        });
      }));

      row.appendChild(left);
      row.appendChild(actions);
      container.appendChild(row);
    });

    if (shown === 0) {
      var empty = document.createElement('p');
      empty.style.color = 'var(--muted)';
      empty.style.margin = '12px 0';
      empty.textContent = q ? 'No matching items found.' : 'No items yet.';
      container.appendChild(empty);
    }
  }

  function renderSettings() {
    document.getElementById('setSiteTitle').value = config.siteTitle || '';
    document.getElementById('setSiteDesc').value = config.siteDescription || '';
    document.getElementById('setMaintenance').checked = Boolean(config.maintenanceMode);
    document.getElementById('setMaintenanceMsg').value = config.maintenanceMessage || '';
    var tg = config.telegramPopup || {};
    document.getElementById('setTgEnabled').checked = tg.enabled !== false;
    document.getElementById('setTgTitle').value = tg.title || '';
    document.getElementById('setTgBtn').value = tg.buttonText || '';
    document.getElementById('setTgMsg').value = tg.message || '';
    document.getElementById('setTgUrl').value = tg.url || '';
  }

  function renderAll() {
    if (!config) return;
    renderStats();
    renderList(versionsList, 'versions', config.versions || [], versionSearch.value);
    renderList(botVersionsList, 'botVersions', config.botVersions || [], '');
    renderList(extrasList, 'extras', config.extras || [], '');
  }

  function openEditModal(listKey, index) {
    editCtx = { listKey: listKey, index: index };
    var isNew = index === -1;
    var item = isNew ? { label: '', description: '', href: '#', buttonText: listKey === 'extras' ? 'OPEN' : 'VIEW', visible: true } : config[listKey][index];

    editModalTitle.textContent = isNew ? 'Add Item' : 'Edit Item';
    fieldModalWrap.classList.toggle('hidden', listKey !== 'extras');
    fieldDataVersionWrap.classList.toggle('hidden', listKey === 'extras');

    editModalSelect.value = item.modal || 'securityModal';
    editLabel.value = item.label || '';
    editDesc.value = item.description || '';
    editButtonText.value = item.buttonText || (listKey === 'extras' ? 'OPEN' : 'VIEW');
    editDataKey.value = listKey === 'botVersions' ? (item.dataBotVersion || '') : (item.dataVersion || '');
    editHref.value = item.href || '#';
    editVisible.checked = item.visible !== false;

    editModal.classList.remove('hidden');
    editLabel.focus();
  }

  function loadConfig() {
    return apiFetch('/api/admin/config', { method: 'GET' }).then(function (data) {
      config = data;
      markDirty(false);
      renderAll();
      renderSettings();
    });
  }

  // ---- Event Listeners ----
  loginForm.addEventListener('submit', function (e) {
    e.preventDefault();
    loginError.textContent = '';
    loginBtn.disabled = true;
    loginBtn.textContent = 'Signing in...';
    apiFetch('/api/admin/login', {
      method: 'POST',
      body: JSON.stringify({ password: adminPasswordInput.value }),
    })
      .then(function (data) {
        authToken = data.token;
        adminPasswordInput.value = '';
        return loadConfig();
      })
      .then(function () {
        showDashboard();
        showToast('Signed in successfully.');
      })
      .catch(function (err) {
        loginError.textContent = err.message || 'Login failed.';
      })
      .finally(function () {
        loginBtn.disabled = false;
        loginBtn.textContent = 'Sign In';
      });
  });

  logoutBtn.addEventListener('click', function () {
    apiFetch('/api/admin/logout', { method: 'POST' })
      .catch(function () {})
      .finally(function () {
        authToken = '';
        config = null;
        showLogin();
      });
  });

  // Tabs
  document.querySelectorAll('.tab').forEach(function (tab) {
    tab.addEventListener('click', function () {
      var target = tab.getAttribute('data-tab');
      document.querySelectorAll('.tab').forEach(function (t) { t.classList.remove('active'); });
      tab.classList.add('active');
      ['versions', 'botVersions', 'extras', 'settings'].forEach(function (k) {
        document.getElementById('tab-' + k).classList.toggle('hidden', k !== target);
      });
    });
  });

  versionSearch.addEventListener('input', function () {
    if (config) renderList(versionsList, 'versions', config.versions || [], versionSearch.value);
  });

  document.getElementById('addVersionBtn').addEventListener('click', function () { openEditModal('versions', -1); });
  document.getElementById('addBotVersionBtn').addEventListener('click', function () { openEditModal('botVersions', -1); });
  document.getElementById('addExtraBtn').addEventListener('click', function () { openEditModal('extras', -1); });

  document.getElementById('autoRenumberBtn').addEventListener('click', function () {
    if (!config || !Array.isArray(config.versions)) return;
    config.versions.forEach(function (v, idx) {
      v.label = 'Version ' + (1.0 + idx * 0.5).toFixed(1);
    });
    markDirty(true);
    renderAll();
    showToast('Versions renumbered sequentially. Click Save Changes to persist.');
  });

  editForm.addEventListener('submit', function (e) {
    e.preventDefault();
    if (!editCtx || !config) return;
    var listKey = editCtx.listKey;
    var idx = editCtx.index;
    var existing = idx === -1 ? { id: listKey + '-' + Date.now() } : config[listKey][idx];
    var updated = {
      id: existing.id || listKey + '-' + Date.now(),
      label: editLabel.value.trim(),
      description: editDesc.value.trim(),
      buttonText: editButtonText.value.trim() || 'VIEW',
      href: editHref.value.trim() || '#',
      visible: editVisible.checked,
    };
    if (listKey === 'versions') {
      updated.dataVersion = editDataKey.value.trim();
    } else if (listKey === 'botVersions') {
      updated.dataBotVersion = editDataKey.value.trim();
    } else if (listKey === 'extras') {
      updated.modal = editModalSelect.value;
    }

    if (idx === -1) {
      config[listKey].push(updated);
    } else {
      config[listKey][idx] = updated;
    }
    markDirty(true);
    editModal.classList.add('hidden');
    renderAll();
  });

  document.getElementById('cancelEditBtn').addEventListener('click', function () {
    editModal.classList.add('hidden');
  });

  document.getElementById('confirmCancelBtn').addEventListener('click', function () {
    confirmModal.classList.add('hidden');
    confirmCallback = null;
  });

  document.getElementById('confirmOkBtn').addEventListener('click', function () {
    var fn = confirmCallback;
    confirmModal.classList.add('hidden');
    confirmCallback = null;
    if (fn) fn();
  });

  // Settings change tracking
  ['setSiteTitle', 'setSiteDesc', 'setMaintenance', 'setMaintenanceMsg', 'setTgEnabled', 'setTgTitle', 'setTgBtn', 'setTgMsg', 'setTgUrl'].forEach(function (id) {
    document.getElementById(id).addEventListener('input', function () { markDirty(true); });
    document.getElementById(id).addEventListener('change', function () { markDirty(true); });
  });

  saveAllBtn.addEventListener('click', function () {
    if (!config) return;
    config.siteTitle = document.getElementById('setSiteTitle').value.trim();
    config.siteDescription = document.getElementById('setSiteDesc').value.trim();
    config.maintenanceMode = document.getElementById('setMaintenance').checked;
    config.maintenanceMessage = document.getElementById('setMaintenanceMsg').value.trim();
    config.telegramPopup = {
      enabled: document.getElementById('setTgEnabled').checked,
      title: document.getElementById('setTgTitle').value.trim(),
      buttonText: document.getElementById('setTgBtn').value.trim(),
      message: document.getElementById('setTgMsg').value.trim(),
      url: document.getElementById('setTgUrl').value.trim(),
    };

    saveAllBtn.disabled = true;
    saveAllBtn.textContent = 'Saving...';
    apiFetch('/api/admin/config', {
      method: 'PUT',
      body: JSON.stringify(config),
    })
      .then(function (data) {
        config = data.config;
        markDirty(false);
        renderAll();
        renderSettings();
        showToast('All changes saved live!');
      })
      .catch(function (err) {
        showToast(err.message || 'Save failed', true);
      })
      .finally(function () {
        saveAllBtn.disabled = false;
        markDirty(dirty);
      });
  });

  document.getElementById('resetBtn').addEventListener('click', function () {
    openConfirm('Reset to Defaults', 'Restore the default 31 clean versions and site settings? Unsaved and saved customizations will be overwritten.', function () {
      apiFetch('/api/admin/reset', { method: 'POST' })
        .then(function (data) {
          config = data.config;
          markDirty(false);
          renderAll();
          renderSettings();
          showToast('Defaults restored.');
        })
        .catch(function (err) {
          showToast(err.message || 'Reset failed', true);
        });
    });
  });

  document.getElementById('changePasswordForm').addEventListener('submit', function (e) {
    e.preventDefault();
    var status = document.getElementById('pwStatus');
    var cur = document.getElementById('curPw').value;
    var nxt = document.getElementById('newPw').value;
    status.textContent = 'Updating...';
    status.style.color = 'var(--muted)';
    apiFetch('/api/admin/change-password', {
      method: 'POST',
      body: JSON.stringify({ currentPassword: cur, newPassword: nxt }),
    })
      .then(function () {
        document.getElementById('curPw').value = '';
        document.getElementById('newPw').value = '';
        status.textContent = 'Password updated successfully.';
        status.style.color = 'var(--success)';
      })
      .catch(function (err) {
        status.textContent = err.message || 'Could not update password.';
        status.style.color = 'var(--danger)';
      });
  });
})();
