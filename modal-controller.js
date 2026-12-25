(function() {
    'use strict';

    var ALL_SUBVIEWS = [
        'modalViewResources',
        'modalViewPassword',
        'modalViewComingSoon',
        'modalViewVersion2',
        'modalViewVersion3',
        'modalViewVersion3_5',
        'modalViewVersion4_0',
        'modalViewVersion4_5',
        'modalViewVersion5_0',
        'modalViewVersion5_5',
        'modalViewVersion6_0',
        'modalViewVersion6_5',
        'modalViewVersion7_0',
        'modalViewVersion7_5',
        'modalViewVersion8_0',
        'modalViewVersion8_5',
        'modalViewVersion9_0',
        'modalViewVersion9_5',
        'modalViewVersion10_0',
        'modalViewVersion10_5',
        'modalViewVersion11_0',
        'modalViewVersion11_5',
        'modalViewVersion12_0',
        'modalViewVersion12_5',
        'modalViewVersion13_0',
        'modalViewVersion13_5',
        'modalViewVersion14_0',
        'modalViewVersion14_5',
        'modalViewVersion15_0',
        'modalViewVersion15_5',
        'modalViewVersion16_0',
        'modalViewVersion16_5',
        'modalViewVersion17_0',
        'modalViewVersion17_5',
        'modalViewVersion18_0',
        'modalViewVersion18_5'
    ];

    var VERSION_MAP = {
        '1': 'modalViewResources', '1.0': 'modalViewResources',
        '2': 'modalViewVersion2', '2.0': 'modalViewVersion2',
        '2.5': 'modalViewComingSoon',
        '3': 'modalViewVersion3', '3.0': 'modalViewVersion3',
        '3.5': 'modalViewVersion3_5',
        '4': 'modalViewVersion4_0', '4.0': 'modalViewVersion4_0',
        '4.5': 'modalViewVersion4_5',
        '5': 'modalViewVersion5_0', '5.0': 'modalViewVersion5_0',
        '5.5': 'modalViewVersion5_5',
        '6': 'modalViewVersion6_0', '6.0': 'modalViewVersion6_0',
        '6.5': 'modalViewVersion6_5',
        '7': 'modalViewVersion7_0', '7.0': 'modalViewVersion7_0',
        '7.5': 'modalViewVersion7_5',
        '8': 'modalViewVersion8_0', '8.0': 'modalViewVersion8_0',
        '8.5': 'modalViewVersion8_5',
        '9': 'modalViewVersion9_0', '9.0': 'modalViewVersion9_0',
        '9.5': 'modalViewVersion9_5',
        '10': 'modalViewVersion10_0', '10.0': 'modalViewVersion10_0',
        '10.5': 'modalViewVersion10_5',
        '11': 'modalViewVersion11_0', '11.0': 'modalViewVersion11_0',
        '11.5': 'modalViewVersion11_5',
        '12': 'modalViewVersion12_0', '12.0': 'modalViewVersion12_0',
        '12.5': 'modalViewVersion12_5',
        '13': 'modalViewVersion13_0', '13.0': 'modalViewVersion13_0',
        '13.5': 'modalViewVersion13_5',
        '14': 'modalViewVersion14_0', '14.0': 'modalViewVersion14_0',
        '14.5': 'modalViewVersion14_5',
        '15': 'modalViewVersion15_0', '15.0': 'modalViewVersion15_0',
        '15.5': 'modalViewVersion15_5',
        '16': 'modalViewVersion16_0', '16.0': 'modalViewVersion16_0',
        '16.5': 'modalViewVersion16_5',
        '17': 'modalViewVersion17_0', '17.0': 'modalViewVersion17_0',
        '17.5': 'modalViewVersion17_5',
        '18': 'modalViewVersion18_0', '18.0': 'modalViewVersion18_0',
        '18.5': 'modalViewVersion18_5'
    };

    var modalsMounted = false;
    var notepadInitialized = false;
    var overlayObserver = null;

    function syncModalOpenClass() {
        var open = !!document.querySelector('.modal-overlay.active');
        document.documentElement.classList.toggle('modal-open', open);
    }

    // Mount the 1,900+ modal DOM nodes lazily from <template id="site-modals-tpl"> only when first needed.
    // Keeps initial DOM ~90% smaller for instant startup and smooth scrolling on PC & mobile.
    function ensureModalsMounted() {
        if (modalsMounted) return;
        modalsMounted = true;
        var container = document.getElementById('site-modals');
        var tpl = document.getElementById('site-modals-tpl');
        if (container && tpl && tpl.content && container.childElementCount === 0) {
            container.appendChild(tpl.content.cloneNode(true));
        }

        // Inject GPU-composited rotating border layer into each .modal-content (PC only via CSS)
        var contents = document.querySelectorAll('#site-modals .modal-content');
        for (var i = 0; i < contents.length; i++) {
            if (!contents[i].querySelector('.modal-border-wrap')) {
                var wrap = document.createElement('div');
                wrap.className = 'modal-border-wrap';
                wrap.setAttribute('aria-hidden', 'true');
                var spin = document.createElement('div');
                spin.className = 'modal-border-spin';
                wrap.appendChild(spin);
                contents[i].insertBefore(wrap, contents[i].firstChild);
            }
        }

        // Observe modal active class changes to sync html.modal-open
        if (!overlayObserver && typeof MutationObserver !== 'undefined') {
            overlayObserver = new MutationObserver(syncModalOpenClass);
            var overlays = document.querySelectorAll('.modal-overlay');
            for (var j = 0; j < overlays.length; j++) {
                overlayObserver.observe(overlays[j], { attributes: true, attributeFilter: ['class'] });
            }
        }

        initNotepadInput();
        initStepScrollers();
        if (typeof window.__initDownloadWizards === 'function') {
            window.__initDownloadWizards();
        }
    }

    // Lazy loader for @jaames/iro color picker (loaded ONLY if user opens a color picker accordion)
    var iroPromise = null;
    var initializedPickers = Object.create(null);

    function loadIro() {
        if (window.iro) return Promise.resolve(window.iro);
        if (iroPromise) return iroPromise;
        iroPromise = new Promise(function(resolve, reject) {
            var s = document.createElement('script');
            s.src = 'https://cdn.jsdelivr.net/npm/@jaames/iro@5';
            s.async = true;
            s.onload = function() { resolve(window.iro); };
            s.onerror = reject;
            document.head.appendChild(s);
        });
        return iroPromise;
    }

    window.__toggleColorPicker = function(detailsId, mountSel, hexId, rgbId, iconId, mode) {
        var panel = document.getElementById(detailsId);
        if (!panel) return;
        var opening = panel.style.display === 'none' || !panel.style.display;
        panel.style.display = opening ? 'flex' : 'none';
        if (!opening || initializedPickers[mountSel]) return;
        initializedPickers[mountSel] = true;

        loadIro().then(function(iroLib) {
            if (!iroLib || !document.querySelector(mountSel)) return;
            var layout = mode === 'hue'
                ? [
                    { component: iroLib.ui.Wheel },
                    { component: iroLib.ui.Slider, options: { sliderType: 'hue' } },
                    { component: iroLib.ui.Slider, options: { sliderType: 'value' } }
                ]
                : [
                    { component: iroLib.ui.Wheel, options: {} },
                    { component: iroLib.ui.Slider, options: { sliderType: 'value' } }
                ];

            var picker = new iroLib.ColorPicker(mountSel, {
                width: 180,
                color: '#00e5ff',
                borderWidth: 1,
                borderColor: 'rgba(255,255,255,0.1)',
                layout: layout
            });

            var hexEl = document.getElementById(hexId);
            var rgbEl = document.getElementById(rgbId);
            var iconEl = document.getElementById(iconId);

            picker.on('color:change', function(color) {
                var hex = color.hexString;
                var rgb = color.rgb;
                if (hexEl) hexEl.textContent = hex;
                if (rgbEl) rgbEl.textContent = rgb.r + ', ' + rgb.g + ', ' + rgb.b;
                if (iconEl) {
                    iconEl.style.color = hex;
                    if (mode === 'hue') iconEl.style.textShadow = '0 0 10px ' + hex;
                }
                if (mode !== 'hue') {
                    var docStyle = document.documentElement.style;
                    docStyle.setProperty('--primary-accent', hex);
                    docStyle.setProperty('--secondary-accent', hex);
                    docStyle.setProperty('--primary-glow', '0 0 15px rgba(' + rgb.r + ', ' + rgb.g + ', ' + rgb.b + ', 0.4)');
                    docStyle.setProperty('--border-color', 'rgba(' + rgb.r + ', ' + rgb.g + ', ' + rgb.b + ', 0.2)');
                    docStyle.setProperty('--primary-rgb', rgb.r + ', ' + rgb.g + ', ' + rgb.b);
                }
            });
        }).catch(function() {
            initializedPickers[mountSel] = false;
        });
    };

    function legacyExecCopy(text) {
        var ta = document.createElement('textarea');
        ta.value = text;
        ta.setAttribute('readonly', '');
        ta.style.cssText = 'position:fixed;top:0;left:0;width:2em;height:2em;padding:0;border:none;outline:none;box-shadow:none;background:transparent;opacity:0;font-size:16px;pointer-events:none;';
        var mount = document.querySelector('.modal-overlay.active .modal-content') || document.body;
        mount.appendChild(ta);
        var active = document.activeElement;
        try { ta.focus({ preventScroll: true }); } catch (e) { ta.focus(); }
        ta.select();
        ta.setSelectionRange(0, text.length);
        var ok = false;
        try {
            ok = !!document.execCommand('copy');
        } catch (err) {
            ok = false;
        }
        ta.remove();
        if (active && typeof active.focus === 'function') {
            try { active.focus({ preventScroll: true }); } catch (e) {}
        }
        return ok;
    }

    function showCopyFeedback(el) {
        if (!el) return;
        if (el.__copyTimer) clearTimeout(el.__copyTimer);
        el.classList.add('is-copied');
        if (typeof el.__origBg === 'undefined') el.__origBg = el.style.background || '';
        el.style.background = 'rgba(16, 185, 129, 0.22)';

        var badge = el.querySelector('.copy-status-badge');
        var hint = el.querySelector('.copy-status-hint');
        if (badge) {
            if (!badge.__origText) badge.__origText = badge.textContent;
            badge.textContent = 'COPIED!';
        }
        if (hint) {
            if (!hint.__origText) hint.__origText = hint.textContent;
            hint.textContent = 'Copied to clipboard';
        }

        el.__copyTimer = setTimeout(function() {
            el.classList.remove('is-copied');
            el.style.background = el.__origBg;
            if (badge && badge.__origText) badge.textContent = badge.__origText;
            if (hint && hint.__origText) hint.textContent = hint.__origText;
        }, 1800);
    }

    function copyRawText(text, el) {
        if (!text) return;
        if (navigator.clipboard && window.isSecureContext && typeof navigator.clipboard.writeText === 'function') {
            navigator.clipboard.writeText(text).then(function() {
                showCopyFeedback(el);
            }).catch(function() {
                if (legacyExecCopy(text)) {
                    showCopyFeedback(el);
                } else {
                    window.prompt('Your browser blocked direct copying. Please copy manually:', text);
                }
            });
            return;
        }
        if (legacyExecCopy(text)) {
            showCopyFeedback(el);
        } else if (navigator.clipboard && typeof navigator.clipboard.writeText === 'function') {
            navigator.clipboard.writeText(text).then(function() {
                showCopyFeedback(el);
            }).catch(function() {
                window.prompt('Your browser blocked direct copying. Please copy manually:', text);
            });
        } else {
            window.prompt('Your browser blocked direct copying. Please copy manually:', text);
        }
    }

    window.copyText = function(elementId, el) {
        var target = document.getElementById(elementId);
        if (!target) return;
        copyRawText((target.textContent || '').trim(), el);
    };

    function hideAllVersionSubviews() {
        for (var i = 0; i < ALL_SUBVIEWS.length; i++) {
            var el = document.getElementById(ALL_SUBVIEWS[i]);
            if (el) el.style.display = 'none';
        }
    }

    function getVersionViewId(ver) {
        if (!ver) return 'modalViewComingSoon';
        return VERSION_MAP[String(ver).trim()] || 'modalViewComingSoon';
    }

    function openVersionSubView(ver) {
        ensureModalsMounted();
        var targetId = getVersionViewId(ver);
        var vModal = document.getElementById('versionsModal');
        if (!vModal) return;

        var viewList = document.getElementById('modalViewVersions');
        if (viewList) viewList.style.display = 'none';

        hideAllVersionSubviews();

        var targetEl = document.getElementById(targetId);
        if (targetEl) {
            targetEl.style.display = 'block';
        } else {
            var cs = document.getElementById('modalViewComingSoon');
            if (cs) cs.style.display = 'block';
        }

        vModal.classList.add('active');
        document.body.style.overflow = 'hidden';
        syncModalOpenClass();

        var content = vModal.querySelector('.modal-content');
        if (content) content.scrollTop = 0;

        history.replaceState(null, null, '?version-' + ver);
    }

    function openVersionsList() {
        ensureModalsMounted();
        var vModal = document.getElementById('versionsModal');
        if (!vModal) return;

        var viewList = document.getElementById('modalViewVersions');
        if (viewList) viewList.style.display = 'block';

        hideAllVersionSubviews();

        var passInput = document.getElementById('unlockPassword');
        if (passInput) passInput.value = '';
        var passError = document.getElementById('passwordError');
        if (passError) passError.textContent = '';

        vModal.classList.add('active');
        document.body.style.overflow = 'hidden';
        syncModalOpenClass();

        var content = vModal.querySelector('.modal-content');
        if (content) content.scrollTop = 0;

        if (window.location.search !== '?versions' && !window.location.search.startsWith('?version-')) {
            history.replaceState(null, null, '?versions');
        }
    }

    function openBotModal(ver) {
        ensureModalsMounted();
        var bModal = document.getElementById('botVersionsModal');
        if (!bModal) return;

        var botList = document.getElementById('modalViewBotVersions');
        var botR1 = document.getElementById('modalViewBotResources');
        var botR2 = document.getElementById('modalViewBotV2');
        var botR25 = document.getElementById('modalViewBotV25');

        if (ver === '1') {
            if (botList) botList.style.display = 'none';
            if (botR1) botR1.style.display = 'block';
            if (botR2) botR2.style.display = 'none';
            if (botR25) botR25.style.display = 'none';
            history.replaceState(null, null, '?bot-version-1');
        } else if (ver === '2') {
            if (botList) botList.style.display = 'none';
            if (botR1) botR1.style.display = 'none';
            if (botR2) botR2.style.display = 'block';
            if (botR25) botR25.style.display = 'none';
            history.replaceState(null, null, '?bot-version-2');
        } else if (ver === '25') {
            if (botList) botList.style.display = 'none';
            if (botR1) botR1.style.display = 'none';
            if (botR2) botR2.style.display = 'none';
            if (botR25) botR25.style.display = 'block';
            history.replaceState(null, null, '?bot-version-25');
        } else {
            if (botList) botList.style.display = 'block';
            if (botR1) botR1.style.display = 'none';
            if (botR2) botR2.style.display = 'none';
            if (botR25) botR25.style.display = 'none';
            if (window.location.search !== '?bot-versions' && !window.location.search.startsWith('?bot-version-')) {
                history.replaceState(null, null, '?bot-versions');
            }
        }

        bModal.classList.add('active');
        document.body.style.overflow = 'hidden';
        syncModalOpenClass();

        var content = bModal.querySelector('.modal-content');
        if (content) content.scrollTop = 0;
    }

    function openSecurityModal() {
        ensureModalsMounted();
        var sModal = document.getElementById('securityModal');
        if (!sModal) return;
        sModal.classList.add('active');
        document.body.style.overflow = 'hidden';
        syncModalOpenClass();
        var content = sModal.querySelector('.modal-content');
        if (content) content.scrollTop = 0;
        if (window.location.search !== '?security') {
            history.replaceState(null, null, '?security');
        }
    }

    function openReviewModal() {
        ensureModalsMounted();
        var rModal = document.getElementById('reviewModal');
        if (!rModal) return;
        rModal.classList.add('active');
        document.body.style.overflow = 'hidden';
        syncModalOpenClass();
        var content = rModal.querySelector('.modal-content');
        if (content) content.scrollTop = 0;
        if (window.location.search !== '?review') {
            history.replaceState(null, null, '?review');
        }
    }

    function openPcToolsModal() {
        ensureModalsMounted();
        var pModal = document.getElementById('pcToolsModal');
        if (!pModal) return;
        pModal.classList.add('active');
        document.body.style.overflow = 'hidden';
        syncModalOpenClass();
        var content = pModal.querySelector('.modal-content');
        if (content) content.scrollTop = 0;
        if (window.location.search !== '?pc-tools') {
            history.replaceState(null, null, '?pc-tools');
        }
    }

    function openGithubProjectModal() {
        ensureModalsMounted();
        var gModal = document.getElementById('githubProjectModal');
        if (!gModal) return;
        gModal.classList.add('active');
        document.body.style.overflow = 'hidden';
        syncModalOpenClass();
        var content = gModal.querySelector('.modal-content');
        if (content) content.scrollTop = 0;
        if (window.location.search !== '?github-project') {
            history.replaceState(null, null, '?github-project');
        }
    }

    function closeAllModals() {
        document.querySelectorAll('.modal-overlay.active').forEach(function(m) {
            m.classList.remove('active');
        });
        var np = document.getElementById('modalViewNotepad');
        if (np) np.style.display = 'none';
        var cw = document.getElementById('customWizardModal');
        if (cw) cw.style.display = 'none';
        var cs = document.getElementById('customSaveModal');
        if (cs) cs.style.display = 'none';
        document.body.style.overflow = '';
        syncModalOpenClass();
        if (window.location.search) {
            history.replaceState(null, null, window.location.pathname);
        }
    }

    // Global Event Delegation for ALL Click Interactions
    document.addEventListener('click', function(e) {
        if (!e.target || typeof e.target.closest !== 'function') return;

        // 1. Back button in Versions Modal
        var verBackBtn = e.target.closest('#backToVersionsBtn, #backToVersionsComingSoonBtn, [id^="backToVersionsBtn"]');
        if (!verBackBtn && e.target.closest('#versionsModal') && e.target.closest('.back-btn')) {
            verBackBtn = e.target.closest('.back-btn');
        }
        if (verBackBtn) {
            e.preventDefault();
            openVersionsList();
            history.replaceState(null, null, '?versions');
            return;
        }

        // 2. Back button in Bot Modal
        var botBackBtn = e.target.closest('#backToBotVersionsBtn, #backToBotVersionsBtnV2, #backToBotVersionsBtnV25');
        if (!botBackBtn && e.target.closest('#botVersionsModal') && e.target.closest('.back-btn')) {
            botBackBtn = e.target.closest('.back-btn');
        }
        if (botBackBtn) {
            e.preventDefault();
            openBotModal();
            history.replaceState(null, null, '?bot-versions');
            return;
        }

        // 3. Version VIEW buttons
        var versionBtn = e.target.closest('.version-view-btn');
        if (versionBtn) {
            var vHref = versionBtn.getAttribute('href');
            if (vHref && vHref !== '#') return;
            e.preventDefault();
            openVersionSubView(versionBtn.getAttribute('data-version'));
            return;
        }

        // 3b. Click-to-copy items
        var copyItem = e.target.closest('[data-copy-text]');
        if (copyItem) {
            e.preventDefault();
            copyRawText(copyItem.getAttribute('data-copy-text'), copyItem);
            return;
        }

        // 4. Bot Version VIEW buttons
        var botVBtn = e.target.closest('.bot-version-view-btn');
        if (botVBtn) {
            e.preventDefault();
            openBotModal(botVBtn.getAttribute('data-bot-version'));
            return;
        }

        // 5-8b. Card VIEW triggers
        if (e.target.closest('#viewBtn')) { e.preventDefault(); openVersionsList(); return; }
        if (e.target.closest('#customApkViewBtn')) {
            ensureModalsMounted();
            var panel = document.getElementById('customApkVersionsModal');
            if (!panel) return;
            panel.classList.add('active');
            document.body.style.overflow = 'hidden';
            syncModalOpenClass();
            var focusTarget = panel.querySelector('#customApkVersionOne, .version-btn');
            if (focusTarget) focusTarget.focus();
            return;
        }
        if (e.target.closest('#botViewBtn')) { e.preventDefault(); openBotModal(); return; }
        if (e.target.closest('#githubProjectViewBtn')) { e.preventDefault(); openGithubProjectModal(); return; }
        if (e.target.closest('#securityViewBtn')) { e.preventDefault(); openSecurityModal(); return; }
        if (e.target.closest('#reviewViewBtn')) { e.preventDefault(); openReviewModal(); return; }
        if (e.target.closest('#pcToolsViewBtn')) { e.preventDefault(); openPcToolsModal(); return; }

        // 9. Modal Close Buttons
        if (e.target.closest('.modal-close, #closeModalBtn, #closeBotModalBtn, #closeSecurityModalBtn, #closeReviewModalBtn, #closePcToolsModalBtn, #closeGithubProjectModalBtn')) {
            e.preventDefault();
            closeAllModals();
            return;
        }

        // 10. Click on Modal Overlay Backdrop
        if (e.target.classList && e.target.classList.contains('modal-overlay')) {
            closeAllModals();
            return;
        }

        // 11. Password Submission
        if (e.target.closest('#submitPasswordBtn')) {
            e.preventDefault();
            var pwInput = document.getElementById('unlockPassword');
            var pwError = document.getElementById('passwordError');
            if (pwInput && pwInput.value.trim() === '36') {
                var pwScreen = document.getElementById('modalViewPassword');
                if (pwScreen) pwScreen.style.display = 'none';
                var resScreen = document.getElementById('modalViewResources');
                if (resScreen) resScreen.style.display = 'block';
                if (pwError) pwError.textContent = '';
            } else if (pwError) {
                pwError.textContent = 'Incorrect Password! Please try again.';
            }
            return;
        }

        // 12. Notepad Open Buttons
        if (e.target.closest('#openNotepadBtn, #openNotepadBtn2, #openNotepadBtn5_0, #openNotepadBtn5_5')) {
            e.preventDefault();
            history.pushState(null, null, '?notepad');
            handleSearchRouting();
            return;
        }

        // 13. Notepad Back Button
        if (e.target.closest('#backToResourcesBtn')) {
            e.preventDefault();
            var npEdit = document.getElementById('notepadEditState');
            var npUp = document.getElementById('notepadUploadState');
            var npSave = document.getElementById('saveFileBtn');
            var npArea = document.getElementById('notepadTextarea');
            var npView = document.getElementById('modalViewNotepad');
            if (npEdit && npEdit.style.display === 'flex') {
                npEdit.style.display = 'none';
                if (npUp) npUp.style.display = 'flex';
                if (npSave) npSave.style.display = 'none';
                if (npArea) npArea.value = '';
            } else {
                if (npView) npView.style.display = 'none';
                if (window.location.search === '?notepad') {
                    history.replaceState(null, null, window.location.pathname);
                }
            }
            return;
        }

        // 14. Notepad Save / Cancel Buttons
        if (e.target.closest('#saveFileBtn')) {
            e.preventDefault();
            var customSaveModal = document.getElementById('customSaveModal');
            var saveFileNameInput = document.getElementById('saveFileNameInput');
            var saveFileExtension = document.getElementById('saveFileExtension');
            var curName = window.notepadCurrentFileName || 'notepad_edit.txt';
            var ext = '.txt';
            var baseName = curName;
            var dotIdx = curName.lastIndexOf('.');
            if (dotIdx !== -1) {
                ext = curName.substring(dotIdx);
                baseName = curName.substring(0, dotIdx);
            }
            if (customSaveModal && saveFileNameInput && saveFileExtension) {
                saveFileExtension.textContent = ext;
                saveFileNameInput.value = baseName;
                customSaveModal.style.display = 'flex';
                saveFileNameInput.focus();
                saveFileNameInput.select();
            }
            return;
        }

        if (e.target.closest('#cancelSaveBtn')) {
            e.preventDefault();
            var customSave = document.getElementById('customSaveModal');
            if (customSave) customSave.style.display = 'none';
            return;
        }

        if (e.target.closest('#confirmSaveBtn')) {
            e.preventDefault();
            var sInput = document.getElementById('saveFileNameInput');
            var sExt = document.getElementById('saveFileExtension');
            var sArea = document.getElementById('notepadTextarea');
            var base = (sInput ? sInput.value.trim() : '') || 'file';
            var extStr = sExt ? sExt.textContent : '.txt';
            var txt = sArea ? sArea.value : '';
            var blob = new Blob([txt], { type: 'text/plain' });
            var url = URL.createObjectURL(blob);
            var a = document.createElement('a');
            a.href = url;
            a.download = base + extStr;
            document.body.appendChild(a);
            a.click();
            document.body.removeChild(a);
            setTimeout(function() { URL.revokeObjectURL(url); }, 1000);
            var cSave = document.getElementById('customSaveModal');
            if (cSave) cSave.style.display = 'none';
            return;
        }
    });

    document.addEventListener('keydown', function(e) {
        if (e.key === 'Escape' && document.documentElement.classList.contains('modal-open')) {
            closeAllModals();
        }
    });

    function initNotepadInput() {
        if (notepadInitialized) return;
        var fileInput = document.getElementById('notepadFileInput');
        var textarea = document.getElementById('notepadTextarea');
        if (!fileInput && !textarea) return;
        notepadInitialized = true;

        var uploadState = document.getElementById('notepadUploadState');
        var editState = document.getElementById('notepadEditState');
        var saveBtn = document.getElementById('saveFileBtn');
        var lineNumbers = document.getElementById('lineNumbers');

        function updateLines() {
            if (!textarea || !lineNumbers) return;
            var count = textarea.value.split('\n').length;
            var lines = new Array(count);
            for (var i = 0; i < count; i++) lines[i] = i + 1;
            lineNumbers.textContent = lines.join('\n');
            lineNumbers.style.whiteSpace = 'pre';
        }

        if (fileInput) {
            fileInput.addEventListener('change', function(e) {
                var f = e.target.files && e.target.files[0];
                if (!f) return;
                window.notepadCurrentFileName = f.name;
                var reader = new FileReader();
                reader.onload = function(ev) {
                    if (textarea) textarea.value = ev.target.result;
                    if (uploadState) uploadState.style.display = 'none';
                    if (editState) editState.style.display = 'flex';
                    if (saveBtn) saveBtn.style.display = 'flex';
                    updateLines();
                };
                reader.readAsText(f);
                e.target.value = '';
            });
        }

        if (textarea) {
            textarea.addEventListener('input', updateLines);
            textarea.addEventListener('scroll', function() {
                if (lineNumbers) lineNumbers.scrollTop = textarea.scrollTop;
            }, { passive: true });
            textarea.addEventListener('keydown', function(e) {
                if (e.key === 'Tab') {
                    e.preventDefault();
                    var start = this.selectionStart;
                    var end = this.selectionEnd;
                    this.value = this.value.substring(0, start) + '\t' + this.value.substring(end);
                    this.selectionStart = this.selectionEnd = start + 1;
                    updateLines();
                }
            });
        }
    }

    function handleSearchRouting() {
        var query = window.location.search;
        if (!query) return;

        var param = query.substring(1);
        if (param === 'notepad') {
            ensureModalsMounted();
            var np = document.getElementById('modalViewNotepad');
            var up = document.getElementById('notepadUploadState');
            var ed = document.getElementById('notepadEditState');
            var sv = document.getElementById('saveFileBtn');
            if (np) {
                np.style.display = 'flex';
                if (up) up.style.display = 'flex';
                if (ed) ed.style.display = 'none';
                if (sv) sv.style.display = 'none';
            }
            return;
        }
        if (param === 'versions') { openVersionsList(); return; }
        if (param.startsWith('version-')) { openVersionSubView(param.split('version-')[1]); return; }
        if (param === 'bot-versions') { openBotModal(); return; }
        if (param.startsWith('bot-version-')) { openBotModal(param.split('bot-version-')[1]); return; }
        if (param === 'security') { openSecurityModal(); return; }
        if (param === 'review') { openReviewModal(); return; }
        if (param === 'pc-tools') { openPcToolsModal(); return; }
        if (param === 'github-project') { openGithubProjectModal(); return; }

        var urlParams = new URLSearchParams(query);
        if (urlParams.get('returnTo') === '4.5') {
            openVersionSubView('4.5');
            history.replaceState(null, null, window.location.pathname);
        }
    }

    /* ==========================================================================
       PC: version lists scroll one version per mouse-wheel notch (cached offsets, zero reflow).
       ========================================================================== */
    var PC_MQ = window.matchMedia('(min-width: 900px) and (min-height: 500px) and (hover: hover) and (pointer: fine)');

    function setupStepScroll(list) {
        if (list.__stepScroll) return;
        list.__stepScroll = true;

        var raf = 0;
        var animating = false;
        var targetIdx = -1;
        var acc = 0;
        var accTimer = 0;
        var settleTimer = 0;
        var offsets = null;
        var cachedMaxTop = 0;

        function measure() {
            var its = list.querySelectorAll(':scope > .version-item');
            if (!its.length) { offsets = []; cachedMaxTop = 0; return; }
            var base = its[0].offsetTop;
            cachedMaxTop = Math.max(0, list.scrollHeight - list.clientHeight);
            offsets = new Array(its.length);
            for (var i = 0; i < its.length; i++) {
                offsets[i] = Math.min(its[i].offsetTop - base, cachedMaxTop);
            }
        }
        function ensureMeasured() {
            if (!offsets || !offsets.length || cachedMaxTop === 0) measure();
        }
        function nearestIdx(top) {
            ensureMeasured();
            var best = 0, bestD = Infinity;
            for (var i = 0; i < offsets.length; i++) {
                var d = Math.abs(offsets[i] - top);
                if (d < bestD) { bestD = d; best = i; }
            }
            return best;
        }
        function glideTo(to) {
            cancelAnimationFrame(raf);
            var from = list.scrollTop;
            var dist = to - from;
            if (Math.abs(dist) < 1) { list.scrollTop = to; animating = false; return; }
            var dur = 240;
            var t0 = performance.now();
            animating = true;
            var ease = function(t) { return 1 - Math.pow(1 - t, 3); };
            (function step(now) {
                var t = Math.min(1, (now - t0) / dur);
                list.scrollTop = from + dist * ease(t);
                if (t < 1) raf = requestAnimationFrame(step);
                else { list.scrollTop = to; animating = false; }
            })(t0);
        }

        window.addEventListener('resize', function() { offsets = null; }, { passive: true });

        list.addEventListener('wheel', function(e) {
            if (!PC_MQ.matches || e.ctrlKey || e.metaKey) return;
            if (!list.offsetParent) return;
            if (Math.abs(e.deltaX) > Math.abs(e.deltaY)) return;
            e.preventDefault();
            e.stopPropagation();

            acc += e.deltaMode === 0 ? e.deltaY : e.deltaY * 40;
            clearTimeout(accTimer);
            accTimer = setTimeout(function() { acc = 0; }, 160);
            if (Math.abs(acc) < 40) return;
            var dir = acc > 0 ? 1 : -1;
            acc = 0;

            ensureMeasured();
            if (!offsets || !offsets.length) return;
            var cur = animating && targetIdx >= 0 ? targetIdx : nearestIdx(list.scrollTop);
            targetIdx = Math.max(0, Math.min(offsets.length - 1, cur + dir));
            glideTo(offsets[targetIdx]);
        }, { passive: false });

        list.addEventListener('scroll', function() {
            if (animating || !PC_MQ.matches) return;
            clearTimeout(settleTimer);
            settleTimer = setTimeout(function() {
                if (animating || !list.offsetParent) return;
                ensureMeasured();
                if (!offsets || !offsets.length) return;
                var idx = nearestIdx(list.scrollTop);
                var to = offsets[idx];
                if (Math.abs(to - list.scrollTop) > 1) { targetIdx = idx; glideTo(to); }
            }, 140);
        }, { passive: true });
    }

    function initStepScrollers() {
        var lists = document.querySelectorAll('.versions-list');
        for (var i = 0; i < lists.length; i++) setupStepScroll(lists[i]);
    }

    // Expose globals
    window.ensureModalsMounted = ensureModalsMounted;
    window.openVersionsList = openVersionsList;
    window.openVersionSubView = openVersionSubView;
    window.openBotModal = openBotModal;
    window.openSecurityModal = openSecurityModal;
    window.openReviewModal = openReviewModal;
    window.openPcToolsModal = openPcToolsModal;
    window.openGithubProjectModal = openGithubProjectModal;
    window.closeAllModals = closeAllModals;
    window.handleSearchRouting = handleSearchRouting;

    window.addEventListener('popstate', handleSearchRouting);

    // Only mount modals immediately on page load if URL explicitly requests a modal deep-link
    function onReady() {
        if (window.location.search) {
            handleSearchRouting();
        }
    }
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', onReady);
    else onReady();
})();
