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
      window.scrollTo({ top: 0, behavior: 'smooth' });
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

    function resetReceiptUi() {
      elReceiptInput.value = '';
      elReceiptPreview.src = '';
      elReceiptPreview.classList.add('hidden');
      elReceiptPlaceholder.classList.remove('hidden');
      elReceiptProgressBox.classList.add('hidden');
      elReceiptBanner.classList.add('hidden');
      elReceiptBanner.className = 'receipt-result-banner hidden';
      elReceiptBanner.textContent = '';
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

    // Receipt image selected -> auto analyze and populate form
    elReceiptInput.addEventListener('change', async (e) => {
      const file = e.target.files?.[0];
      if (!file) return;

      // Show preview immediately
      const previewUrl = URL.createObjectURL(file);
      elReceiptPreview.src = previewUrl;
      elReceiptPreview.classList.remove('hidden');
      elReceiptPlaceholder.classList.add('hidden');

      elReceiptProgressBox.classList.remove('hidden');
      elReceiptBanner.classList.add('hidden');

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

        if (result.amount) {
          const engineText = result.engine === 'gemini' ? 'AI' : '自動読取';
          elReceiptBanner.className = 'receipt-result-banner success';
          elReceiptBanner.textContent = `✨ ${engineText}で自動反映しました！（${foundFields.join(' / ')}）内容を確認して「貯金箱にきろく！」を押してね。`;
        } else {
          elReceiptBanner.className = 'receipt-result-banner warn';
          elReceiptBanner.textContent = '👀 一部の文字が読み取れませんでした。金額や内容を少し整えて保存してね！';
        }
      } catch (err) {
        console.error(err);
        elReceiptProgressBox.classList.add('hidden');
        elReceiptBanner.className = 'receipt-result-banner warn';
        elReceiptBanner.classList.remove('hidden');
        elReceiptBanner.textContent = `⚠️ レシートを読み取れませんでした（${err.message || 'エラー'}）。手入力で修正して保存できます。`;
      }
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

    document.getElementById('btn-save-api-key').addEventListener('click', () => {
      const val = elApiKeyInput.value.trim();
      S.saveSettings({ geminiApiKey: val });
      renderSettingsView();
      showToast(val ? '✨ AI読取キーを保存しました！' : '🔄 標準OCRモードに戻しました');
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

    // Initial render
    refreshAll();
  });
})();
