(function () {
  window.Chokinbako = window.Chokinbako || {};

  function escapeHtml(str) {
    return String(str || '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  document.addEventListener('DOMContentLoaded', () => {
    const S = window.Chokinbako.Storage;
    const Receipt = window.Chokinbako.Receipt;

    let activeTab = 'calendar';
    let deferredInstallPrompt = null;
    let toastTimer = null;

    // Elements
    const elToast = document.getElementById('toast');
    const elExpenseBackdrop = document.getElementById('expense-modal-backdrop');
    const elExpenseModalTitle = document.getElementById('expense-modal-title');
    const elEntryModeTabs = document.getElementById('entry-mode-tabs');
    const elReceiptPanel = document.getElementById('receipt-panel');
    const elReceiptInput = document.getElementById('receipt-file-input');
    const elReceiptPlaceholder = document.getElementById('receipt-placeholder');
    const elReceiptPreview = document.getElementById('receipt-preview-img');
    const elReceiptProgressBox = document.getElementById('receipt-progress-box');
    const elReceiptProgressLabel = document.getElementById('receipt-progress-label');
    const elReceiptProgressPct = document.getElementById('receipt-progress-pct');
    const elReceiptProgressBar = document.getElementById('receipt-progress-bar');
    const elReceiptBanner = document.getElementById('receipt-result-banner');
    const elReceiptEngineBadge = document.getElementById('receipt-engine-badge');
    const elBtnToggleInlineAi = document.getElementById('btn-toggle-inline-ai');
    const elInlineAiSetup = document.getElementById('inline-ai-setup');
    const elInlineApiKeyInput = document.getElementById('inline-api-key-input');
    const elBtnInlineSaveKey = document.getElementById('btn-inline-save-key');
    const elInlineApiKeyStatus = document.getElementById('inline-api-key-status');
    const elReceiptSuggestions = document.getElementById('receipt-suggestions');
    const elAmountChipsWrap = document.getElementById('receipt-amount-chips-wrap');
    const elAmountChips = document.getElementById('receipt-amount-chips');
    const elTitleChipsWrap = document.getElementById('receipt-title-chips-wrap');
    const elTitleChips = document.getElementById('receipt-title-chips');
    const elRawDetails = document.getElementById('receipt-raw-details');
    const elRawText = document.getElementById('receipt-raw-text');

    let lastSelectedReceiptFile = null;

    const elExpenseForm = document.getElementById('expense-form');
    const elExpenseId = document.getElementById('expense-id');
    const elExpenseDate = document.getElementById('expense-date');
    const elExpenseAmount = document.getElementById('expense-amount');
    const elExpenseTitle = document.getElementById('expense-title');
    const elExpenseCatId = document.getElementById('expense-category-id');
    const elCatPicker = document.getElementById('expense-category-picker');
    const elBtnDeleteExpense = document.getElementById('btn-delete-expense');
    const elBtnSubmitExpense = document.getElementById('btn-submit-expense');

    const elSettingsCatList = document.getElementById('settings-category-list');
    const elAddCatForm = document.getElementById('add-category-form');
    const elApiKeyInput = document.getElementById('gemini-api-key-input');
    const elApiKeyStatus = document.getElementById('api-key-status');
    const elPwaInstallBtn = document.getElementById('btn-pwa-install');

    function showToast(message) {
      elToast.textContent = message;
      elToast.classList.remove('hidden');
      clearTimeout(toastTimer);
      toastTimer = setTimeout(() => {
        elToast.classList.add('hidden');
      }, 2600);
    }

    // Controllers
    const calendarCtrl = window.Chokinbako.Calendar.createCalendarController({
      onAddForDate: (dateKey, mode) => openExpenseModal({ dateKey, mode }),
      onEditExpense: (item) => openExpenseModal({ editItem: item })
    });

    const chartsCtrl = window.Chokinbako.Charts.createChartsController();

    function refreshAll() {
      calendarCtrl.render();
      if (activeTab === 'charts') {
        chartsCtrl.render();
      }
      renderSettingsView();
    }

    // ==================== Tab Navigation ====================
    function switchTab(tabName) {
      activeTab = tabName;
      document.querySelectorAll('.view-section').forEach((sec) => {
        sec.classList.toggle('active', sec.id === `view-${tabName}`);
      });
      document.querySelectorAll('.bottom-nav .nav-item').forEach((btn) => {
        btn.classList.toggle('active', btn.dataset.tab === tabName);
      });
      if (tabName === 'charts') {
        chartsCtrl.render();
      } else if (tabName === 'calendar') {
        calendarCtrl.render();
      } else if (tabName === 'settings') {
        renderSettingsView();
      }
      window.scrollTo(0, 0);
    }

    document.querySelectorAll('.bottom-nav .nav-item').forEach((btn) => {
      btn.addEventListener('click', () => switchTab(btn.dataset.tab));
    });

    // ==================== Category Picker in Modal ====================
    function renderCategoryPicker(selectedId) {
      const categories = S.getCategories();
      const targetId = categories.some((c) => c.id === selectedId) ? selectedId : categories[0].id;
      elExpenseCatId.value = targetId;
      elCatPicker.innerHTML = '';

      categories.forEach((cat) => {
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'cat-pick-btn' + (cat.id === targetId ? ' selected' : '');
        if (cat.id === targetId) {
          btn.style.borderColor = cat.color;
          btn.style.background = `${cat.color}22`;
        }
        btn.innerHTML = `
          <span class="cat-pick-emoji">${escapeHtml(cat.emoji)}</span>
          <span class="cat-pick-name">${escapeHtml(cat.name)}</span>
        `;
        btn.addEventListener('click', () => renderCategoryPicker(cat.id));
        elCatPicker.appendChild(btn);
      });
    }

    // ==================== Expense Modal & Receipt Mode ====================
    function setEntryMode(mode) {
      elEntryModeTabs.querySelectorAll('.seg-tab').forEach((t) => {
        t.classList.toggle('active', t.dataset.mode === mode);
      });
      elReceiptPanel.classList.toggle('hidden', mode !== 'receipt');
    }

    function updateReceiptModeBadge() {
      const hasKey = Boolean((S.getSettings().geminiApiKey || '').trim());
      if (hasKey) {
        elReceiptEngineBadge.textContent = '✨ AI高精度モード（Gemini）';
        elReceiptEngineBadge.classList.add('ai-on');
        elBtnToggleInlineAi.textContent = '⚙️ キー変更';
      } else {
        elReceiptEngineBadge.textContent = '📖 標準OCRモード（無料）';
        elReceiptEngineBadge.classList.remove('ai-on');
        elBtnToggleInlineAi.textContent = '✨ AI高精度にする';
      }
    }

    function resetReceiptUi() {
      lastSelectedReceiptFile = null;
      elReceiptInput.value = '';
      elReceiptPreview.src = '';
      elReceiptPreview.classList.add('hidden');
      elReceiptPlaceholder.classList.remove('hidden');
      elReceiptProgressBox.classList.add('hidden');
      elReceiptBanner.classList.add('hidden');
      elReceiptBanner.className = 'receipt-result-banner hidden';
      elReceiptBanner.textContent = '';
      elInlineAiSetup.classList.add('hidden');
      elReceiptSuggestions.classList.add('hidden');
      elAmountChipsWrap.classList.add('hidden');
      elTitleChipsWrap.classList.add('hidden');
      elRawDetails.classList.add('hidden');
      elRawDetails.open = false;
      elAmountChips.innerHTML = '';
      elTitleChips.innerHTML = '';
      elRawText.textContent = '';
      updateReceiptModeBadge();
    }

    function openExpenseModal({ dateKey, mode = 'manual', editItem = null } = {}) {
      resetReceiptUi();
      const defaultDate = dateKey || calendarCtrl.getSelectedDateKey() || S.toDateKey(new Date());

      if (editItem) {
        elExpenseModalTitle.textContent = '✏️ きろくをへんしゅう';
        elEntryModeTabs.classList.add('hidden');
        elReceiptPanel.classList.add('hidden');
        elExpenseId.value = editItem.id;
        elExpenseDate.value = editItem.date;
        elExpenseAmount.value = String(editItem.amount);
        elExpenseTitle.value = editItem.title;
        renderCategoryPicker(editItem.categoryId);
        elBtnDeleteExpense.classList.remove('hidden');
        elBtnSubmitExpense.textContent = '💾 変更を保存する';
      } else {
        elExpenseModalTitle.textContent = '🪙 お金をきろく';
        elEntryModeTabs.classList.remove('hidden');
        setEntryMode(mode);
        elExpenseId.value = '';
        elExpenseDate.value = defaultDate;
        elExpenseAmount.value = '';
        elExpenseTitle.value = '';
        renderCategoryPicker('food');
        elBtnDeleteExpense.classList.add('hidden');
        elBtnSubmitExpense.textContent = '🐷 貯金箱にきろく！';
      }

      elExpenseBackdrop.classList.remove('hidden');
      elExpenseBackdrop.setAttribute('aria-hidden', 'false');
    }

    function closeExpenseModal() {
      elExpenseBackdrop.classList.add('hidden');
      elExpenseBackdrop.setAttribute('aria-hidden', 'true');
    }

    elEntryModeTabs.querySelectorAll('.seg-tab').forEach((tab) => {
      tab.addEventListener('click', () => setEntryMode(tab.dataset.mode));
    });

    document.getElementById('btn-open-add').addEventListener('click', () => {
      openExpenseModal({ mode: 'manual' });
    });

    document.getElementById('btn-quick-receipt').addEventListener('click', () => {
      openExpenseModal({ mode: 'receipt' });
    });

    document.getElementById('btn-close-expense-modal').addEventListener('click', closeExpenseModal);
    elExpenseBackdrop.addEventListener('click', (e) => {
      if (e.target === elExpenseBackdrop) closeExpenseModal();
    });

    function renderReceiptSuggestions(result) {
      let hasAny = false;

      // Amount candidate chips
      elAmountChips.innerHTML = '';
      const amtCands = Array.isArray(result.amountCandidates) ? result.amountCandidates : [];
      if (amtCands.length > 1) {
        hasAny = true;
        elAmountChipsWrap.classList.remove('hidden');
        amtCands.forEach((cand) => {
          const btn = document.createElement('button');
          btn.type = 'button';
          btn.className = 'suggest-chip' + (cand.val === result.amount ? ' picked' : '');
          btn.textContent = `${S.formatYen(cand.val)}${cand.tag ? ` (${cand.tag})` : ''}`;
          btn.addEventListener('click', () => {
            elExpenseAmount.value = String(cand.val);
            elAmountChips.querySelectorAll('.suggest-chip').forEach((c) => c.classList.remove('picked'));
            btn.classList.add('picked');
          });
          elAmountChips.appendChild(btn);
        });
      } else {
        elAmountChipsWrap.classList.add('hidden');
      }

      // Title candidate chips
      elTitleChips.innerHTML = '';
      const titleCands = Array.isArray(result.titleCandidates) ? result.titleCandidates : [];
      if (titleCands.length > 1) {
        hasAny = true;
        elTitleChipsWrap.classList.remove('hidden');
        titleCands.forEach((t) => {
          const btn = document.createElement('button');
          btn.type = 'button';
          btn.className = 'suggest-chip' + (t === result.title ? ' picked' : '');
          btn.textContent = t;
          btn.addEventListener('click', () => {
            elExpenseTitle.value = t;
            elTitleChips.querySelectorAll('.suggest-chip').forEach((c) => c.classList.remove('picked'));
            btn.classList.add('picked');
          });
          elTitleChips.appendChild(btn);
        });
      } else {
        elTitleChipsWrap.classList.add('hidden');
      }

      // Raw OCR text viewer
      if (result.rawText) {
        hasAny = true;
        elRawText.textContent = result.rawText;
        elRawDetails.classList.remove('hidden');
      } else {
        elRawDetails.classList.add('hidden');
      }

      elReceiptSuggestions.classList.toggle('hidden', !hasAny);
    }

    async function runReceiptAnalysis(file) {
      elReceiptProgressBox.classList.remove('hidden');
      elReceiptBanner.classList.add('hidden');
      elReceiptSuggestions.classList.add('hidden');

      try {
        const settings = S.getSettings();
        const result = await Receipt.analyzeReceiptImage(
          file,
          S.getCategories(),
          settings.geminiApiKey,
          (label, pct) => {
            elReceiptProgressLabel.textContent = label;
            elReceiptProgressPct.textContent = `${pct}%`;
            elReceiptProgressBar.style.width = `${pct}%`;
          }
        );

        const foundFields = [];
        if (result.date) {
          elExpenseDate.value = result.date;
          foundFields.push(`日付(${result.date})`);
        }
        if (result.amount) {
          elExpenseAmount.value = String(result.amount);
          foundFields.push(`金額(${S.formatYen(result.amount)})`);
        }
        if (result.title) {
          elExpenseTitle.value = result.title;
          foundFields.push(`内容(${result.title})`);
        }
        if (result.categoryId) {
          renderCategoryPicker(result.categoryId);
        }

        elReceiptProgressBox.classList.add('hidden');
        elReceiptBanner.classList.remove('hidden');
        renderReceiptSuggestions(result);

        if (result.aiFallbackReason) {
          elReceiptBanner.className = 'receipt-result-banner warn';
          elReceiptBanner.textContent = `⚠️ AI接続エラー（${result.aiFallbackReason}）のため標準OCRで読み取りました。${foundFields.length ? `（${foundFields.join(' / ')}）` : ''}`;
        } else if (result.amount) {
          const engineText = result.engine === 'gemini' ? '✨ AI高精度読取' : '📖 標準OCR';
          elReceiptBanner.className = 'receipt-result-banner success';
          elReceiptBanner.textContent = `${engineText}で反映しました！（${foundFields.join(' / ')}）違っていたら下の候補や入力欄で直せるよ。`;
        } else {
          elReceiptBanner.className = 'receipt-result-banner warn';
          elReceiptBanner.textContent = '👀 「合計」の横の金額がうまく読み取れませんでした。「✨ AI高精度にする」か、明るい場所で撮り直して試してみてね！';
        }
      } catch (err) {
        console.error(err);
        elReceiptProgressBox.classList.add('hidden');
        elReceiptBanner.className = 'receipt-result-banner warn';
        elReceiptBanner.classList.remove('hidden');
        elReceiptBanner.textContent = `⚠️ レシートを読み取れませんでした（${err.message || 'エラー'}）。手入力で修正して保存できます。`;
      }
    }

    elBtnToggleInlineAi.addEventListener('click', () => {
      const opening = elInlineAiSetup.classList.contains('hidden');
      elInlineAiSetup.classList.toggle('hidden', !opening);
      if (opening) {
        elInlineApiKeyInput.value = S.getSettings().geminiApiKey || '';
        elInlineApiKeyInput.focus();
      }
    });

    elBtnInlineSaveKey.addEventListener('click', async () => {
      const val = elInlineApiKeyInput.value.trim();
      S.saveSettings({ geminiApiKey: val });
      updateReceiptModeBadge();
      renderSettingsView();

      if (!val) {
        elInlineApiKeyStatus.textContent = '🔄 標準OCRモードに戻しました';
        elInlineAiSetup.classList.add('hidden');
        showToast('🔄 標準OCRモードに戻しました');
        return;
      }

      elInlineApiKeyStatus.textContent = '🧪 AI接続をテスト中...';
      const check = await Receipt.testGeminiApiKey(val);
      if (check.ok) {
        elInlineApiKeyStatus.textContent = `✅ ${check.message}`;
        elApiKeyStatus.textContent = `✅ ${check.message}`;
        elInlineAiSetup.classList.add('hidden');
        if (lastSelectedReceiptFile) {
          showToast('✨ AI接続OK！このまま再読取します');
          runReceiptAnalysis(lastSelectedReceiptFile);
        } else {
          showToast(`✨ ${check.message}`);
        }
      } else {
        elInlineApiKeyStatus.textContent = `⚠️ ${check.message}`;
        elApiKeyStatus.textContent = `⚠️ ${check.message}`;
        showToast(`⚠️ AI接続テスト失敗: ${check.message}`);
      }
    });

    // Receipt image selected -> auto analyze and populate form
    elReceiptInput.addEventListener('change', async (e) => {
      const file = e.target.files?.[0];
      if (!file) return;
      lastSelectedReceiptFile = file;

      // Show preview immediately
      const previewUrl = URL.createObjectURL(file);
      elReceiptPreview.src = previewUrl;
      elReceiptPreview.classList.remove('hidden');
      elReceiptPlaceholder.classList.add('hidden');

      await runReceiptAnalysis(file);
    });

    // Save Expense
    elExpenseForm.addEventListener('submit', (e) => {
      e.preventDefault();
      const date = elExpenseDate.value;
      const amount = Number(elExpenseAmount.value);
      const title = elExpenseTitle.value.trim();
      const categoryId = elExpenseCatId.value;
      const id = elExpenseId.value || undefined;

      if (!date || !amount || amount <= 0) {
        showToast('日にちと金額を入力してね 🪙');
        return;
      }

      S.upsertExpense({ id, date, amount, title: title || 'お買い物', categoryId });
      closeExpenseModal();
      calendarCtrl.jumpToDate(date);
      if (activeTab === 'charts') chartsCtrl.render();
      showToast(id ? '✨ きろくを更新したよ！' : `🪙 ${S.formatYen(amount)} を貯金箱にきろく！`);
    });

    // Delete Expense
    elBtnDeleteExpense.addEventListener('click', () => {
      const id = elExpenseId.value;
      if (!id) return;
      if (!window.confirm('このきろくを削除してもいいですか？')) return;
      S.deleteExpense(id);
      closeExpenseModal();
      refreshAll();
      showToast('🗑️ きろくを削除しました');
    });

    // ==================== Settings View ====================
    function renderSettingsView() {
      const categories = S.getCategories();
      elSettingsCatList.innerHTML = '';

      categories.forEach((cat) => {
        const tag = document.createElement('span');
        tag.className = 'settings-cat-tag';
        tag.innerHTML = `
          <span class="cat-dot" style="background:${escapeHtml(cat.color)}"></span>
          <span>${escapeHtml(cat.emoji)} ${escapeHtml(cat.name)}</span>
        `;

        if (categories.length > 1 && cat.id !== 'other') {
          const delBtn = document.createElement('button');
          delBtn.type = 'button';
          delBtn.className = 'settings-cat-del';
          delBtn.textContent = '✕';
          delBtn.title = `${cat.name}を削除`;
          delBtn.addEventListener('click', () => {
            if (!window.confirm(`「${cat.name}」を削除しますか？（既存の記録は「その他」に移動します）`)) return;
            S.deleteCategory(cat.id);
            refreshAll();
            showToast(`カテゴリー「${cat.name}」を削除しました`);
          });
          tag.appendChild(delBtn);
        }

        elSettingsCatList.appendChild(tag);
      });

      const settings = S.getSettings();
      elApiKeyInput.value = settings.geminiApiKey || '';
      elApiKeyStatus.textContent = settings.geminiApiKey
        ? '✅ AI高精度モードが有効です（レシート写真でGeminiを使用します）'
        : 'ℹ️ 現在は標準のブラウザ内OCRモード（無料・設定不要）です';
    }

    elAddCatForm.addEventListener('submit', (e) => {
      e.preventDefault();
      const emoji = document.getElementById('new-cat-emoji').value.trim() || '🎁';
      const nameInput = document.getElementById('new-cat-name');
      const color = document.getElementById('new-cat-color').value || '#FFB74D';
      const name = nameInput.value.trim();
      if (!name) return;

      S.addCategory({ name, emoji, color });
      nameInput.value = '';
      refreshAll();
      showToast(`🏷️ 「${emoji} ${name}」を追加しました！`);
    });

    document.getElementById('btn-save-api-key').addEventListener('click', async () => {
      const val = elApiKeyInput.value.trim();
      S.saveSettings({ geminiApiKey: val });
      updateReceiptModeBadge();

      if (!val) {
        renderSettingsView();
        showToast('🔄 標準OCRモードに戻しました');
        return;
      }

      elApiKeyStatus.textContent = '🧪 Gemini AIの接続をテスト中...';
      const check = await Receipt.testGeminiApiKey(val);
      if (check.ok) {
        elApiKeyStatus.textContent = `✅ ${check.message}`;
        showToast(`✨ ${check.message}`);
      } else {
        elApiKeyStatus.textContent = `⚠️ ${check.message}`;
        showToast(`⚠️ 接続エラー: ${check.message}`);
      }
    });

    document.getElementById('btn-load-demo').addEventListener('click', () => {
      const added = S.loadDemoData();
      refreshAll();
      switchTab('calendar');
      showToast(`🎀 お試しデータを${added}件入れました！`);
    });

    document.getElementById('btn-export-json').addEventListener('click', () => {
      const json = S.exportAllData();
      const blob = new Blob([json], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `chokinbako-backup-${S.toDateKey(new Date())}.json`;
      a.click();
      URL.revokeObjectURL(url);
      showToast('📤 バックアップファイルを書き出しました');
    });

    document.getElementById('input-import-json').addEventListener('change', (e) => {
      const file = e.target.files?.[0];
      if (!file) return;
      const reader = new FileReader();
      reader.onload = () => {
        try {
          const count = S.importAllData(String(reader.result));
          refreshAll();
          showToast(`📥 ${count}件のデータを読み込みました！`);
        } catch (err) {
          showToast(`⚠️ 読み込みに失敗しました: ${err.message}`);
        }
      };
      reader.readAsText(file);
      e.target.value = '';
    });

    document.getElementById('btn-clear-all').addEventListener('click', () => {
      if (!window.confirm('すべての記録データを消去しますか？この操作は元に戻せません。')) return;
      S.clearAllExpenses();
      refreshAll();
      showToast('🗑️ すべての記録を消去しました');
    });

    // ==================== PWA Install & Service Worker ====================
    window.addEventListener('beforeinstallprompt', (e) => {
      e.preventDefault();
      deferredInstallPrompt = e;
      elPwaInstallBtn.classList.remove('hidden');
    });

    elPwaInstallBtn.addEventListener('click', async () => {
      if (!deferredInstallPrompt) return;
      deferredInstallPrompt.prompt();
      const { outcome } = await deferredInstallPrompt.userChoice;
      if (outcome === 'accepted') {
        showToast('🐷 「貯金箱」をホーム画面に追加しました！');
        elPwaInstallBtn.classList.add('hidden');
      }
      deferredInstallPrompt = null;
    });

    if ('serviceWorker' in navigator && location.protocol.startsWith('http')) {
      navigator.serviceWorker.register('./sw.js').catch(() => {});
    }

    // Hide bottom nav while mobile virtual keyboard / text input is focused so it never floats up
    const isTextInputEl = (el) => {
      if (!el) return false;
      const tag = el.tagName;
      if (tag === 'TEXTAREA') return true;
      if (tag !== 'INPUT') return false;
      const t = (el.type || 'text').toLowerCase();
      return ['text', 'password', 'number', 'search', 'email', 'url', 'tel'].includes(t);
    };

    let keyboardBlurTimer = null;

    function updateKeyboardState() {
      const activeIsInput = isTextInputEl(document.activeElement);
      document.body.classList.toggle('keyboard-open', activeIsInput);
    }

    document.addEventListener('focusin', (e) => {
      if (isTextInputEl(e.target)) {
        clearTimeout(keyboardBlurTimer);
        document.body.classList.add('keyboard-open');
      }
    });

    document.addEventListener('focusout', () => {
      clearTimeout(keyboardBlurTimer);
      keyboardBlurTimer = setTimeout(updateKeyboardState, 120);
    });

    // Initial render
    refreshAll();
  });
})();
