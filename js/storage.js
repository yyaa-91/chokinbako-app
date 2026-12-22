(function () {
  window.Chokinbako = window.Chokinbako || {};

  const KEYS = {
    EXPENSES: 'chokinbako_expenses_v1',
    CATEGORIES: 'chokinbako_categories_v1',
    SETTINGS: 'chokinbako_settings_v1'
  };

  const DEFAULT_CATEGORIES = [
    { id: 'food', name: '食費', emoji: '🍙', color: '#FF8A80' },
    { id: 'play', name: '遊び', emoji: '🎡', color: '#FFD54F' },
    { id: 'study', name: '勉強', emoji: '📚', color: '#64B5F6' },
    { id: 'daily', name: '日用品', emoji: '🧴', color: '#81C784' },
    { id: 'fashion', name: 'おしゃれ', emoji: '🎀', color: '#CE93D8' },
    { id: 'transport', name: '交通費', emoji: '🚃', color: '#4DD0E1' },
    { id: 'other', name: 'その他', emoji: '🪙', color: '#BCAAA4' }
  ];

  function safeParse(raw, fallback) {
    try {
      return raw ? JSON.parse(raw) : fallback;
    } catch {
      return fallback;
    }
  }

  function pad2(n) {
    return String(n).padStart(2, '0');
  }

  function toDateKey(date) {
    return `${date.getFullYear()}-${pad2(date.getMonth() + 1)}-${pad2(date.getDate())}`;
  }

  function parseDateKey(dateKey) {
    const [y, m, d] = dateKey.split('-').map(Number);
    return new Date(y, m - 1, d);
  }

  function toMonthKey(year, monthIndex) {
    return `${year}-${pad2(monthIndex + 1)}`;
  }

  function formatYen(amount) {
    const num = Math.round(Number(amount) || 0);
    return `¥${num.toLocaleString('ja-JP')}`;
  }

  function formatCompactYen(amount) {
    const num = Math.round(Number(amount) || 0);
    if (num >= 100000) {
      const man = (num / 10000).toFixed(1).replace(/\.0$/, '');
      return `¥${man}万`;
    }
    return `¥${num.toLocaleString('ja-JP')}`;
  }

  function formatJapaneseDate(dateKey) {
    const d = parseDateKey(dateKey);
    const wdays = ['日', '月', '火', '水', '木', '金', '土'];
    return `${d.getMonth() + 1}月${d.getDate()}日（${wdays[d.getDay()]}）`;
  }

  function getWeekRangeMonToSun(dateKey) {
    const base = parseDateKey(dateKey);
    const dayOfWeek = base.getDay(); // 0=Sun, 1=Mon, ..., 6=Sat
    const diffToMon = (dayOfWeek + 6) % 7;

    const start = new Date(base.getFullYear(), base.getMonth(), base.getDate() - diffToMon);
    const end = new Date(start.getFullYear(), start.getMonth(), start.getDate() + 6);

    const startKey = toDateKey(start);
    const endKey = toDateKey(end);
    const label = `${start.getMonth() + 1}/${start.getDate()}(月)〜${end.getMonth() + 1}/${end.getDate()}(日)`;

    return { start, end, startKey, endKey, label };
  }

  function getCategories() {
    const saved = safeParse(localStorage.getItem(KEYS.CATEGORIES), null);
    if (Array.isArray(saved) && saved.length > 0) {
      return saved;
    }
    localStorage.setItem(KEYS.CATEGORIES, JSON.stringify(DEFAULT_CATEGORIES));
    return [...DEFAULT_CATEGORIES];
  }

  function saveCategories(list) {
    localStorage.setItem(KEYS.CATEGORIES, JSON.stringify(list));
  }

  function getCategoryById(id) {
    const cats = getCategories();
    return cats.find((c) => c.id === id) || cats[cats.length - 1] || DEFAULT_CATEGORIES[DEFAULT_CATEGORIES.length - 1];
  }

  function addCategory({ name, emoji, color }) {
    const cats = getCategories();
    const id = 'cat_' + Date.now().toString(36);
    const newCat = {
      id,
      name: name.trim(),
      emoji: (emoji || '🪙').trim() || '🪙',
      color: color || '#FFB74D'
    };
    cats.push(newCat);
    saveCategories(cats);
    return newCat;
  }

  function deleteCategory(id) {
    const cats = getCategories();
    if (cats.length <= 1) return false;
    const filtered = cats.filter((c) => c.id !== id);
    if (filtered.length === cats.length) return false;
    saveCategories(filtered);

    // Reassign deleted category items to fallback
    const fallbackId = filtered.find((c) => c.id === 'other')?.id || filtered[0].id;
    const expenses = getExpenses().map((e) => (e.categoryId === id ? { ...e, categoryId: fallbackId } : e));
    saveExpenses(expenses);
    return true;
  }

  function getExpenses() {
    const list = safeParse(localStorage.getItem(KEYS.EXPENSES), []);
    return Array.isArray(list) ? list : [];
  }

  function saveExpenses(list) {
    localStorage.setItem(KEYS.EXPENSES, JSON.stringify(list));
  }

  function upsertExpense(entry) {
    const list = getExpenses();
    const clean = {
      id: entry.id || ('exp_' + Date.now().toString(36) + Math.random().toString(36).slice(2, 6)),
      date: entry.date,
      amount: Math.max(1, Math.round(Number(entry.amount) || 0)),
      title: String(entry.title || '').trim() || 'お買い物',
      categoryId: entry.categoryId || 'other',
      createdAt: entry.createdAt || Date.now()
    };

    const idx = list.findIndex((item) => item.id === clean.id);
    if (idx >= 0) {
      list[idx] = { ...list[idx], ...clean };
    } else {
      list.push(clean);
    }

    list.sort((a, b) => (a.date === b.date ? b.createdAt - a.createdAt : b.date.localeCompare(a.date)));
    saveExpenses(list);
    return clean;
  }

  function deleteExpense(id) {
    const list = getExpenses().filter((item) => item.id !== id);
    saveExpenses(list);
  }

  function clearAllExpenses() {
    saveExpenses([]);
  }

  function getSettings() {
    return safeParse(localStorage.getItem(KEYS.SETTINGS), { geminiApiKey: '' });
  }

  function saveSettings(partial) {
    const next = { ...getSettings(), ...partial };
    localStorage.setItem(KEYS.SETTINGS, JSON.stringify(next));
    return next;
  }

  function exportAllData() {
    return JSON.stringify(
      {
        app: '貯金箱',
        version: 1,
        exportedAt: new Date().toISOString(),
        categories: getCategories(),
        expenses: getExpenses()
      },
      null,
      2
    );
  }

  function importAllData(jsonText) {
    const parsed = JSON.parse(jsonText);
    if (!parsed || !Array.isArray(parsed.expenses)) {
      throw new Error('データの形式が正しくありません');
    }
    if (Array.isArray(parsed.categories) && parsed.categories.length > 0) {
      saveCategories(parsed.categories);
    }
    const sanitized = parsed.expenses
      .filter((e) => e && e.date && Number(e.amount) > 0)
      .map((e) => ({
        id: e.id || ('exp_' + Date.now().toString(36) + Math.random().toString(36).slice(2, 6)),
        date: String(e.date),
        amount: Math.round(Number(e.amount)),
        title: String(e.title || 'お買い物'),
        categoryId: String(e.categoryId || 'other'),
        createdAt: Number(e.createdAt) || Date.now()
      }));
    saveExpenses(sanitized);
    return sanitized.length;
  }

  function loadDemoData() {
    const today = new Date();
    const baseYear = today.getFullYear();
    const baseMonth = today.getMonth();

    const samplesByMonthOffset = [
      // Current month (offset 0)
      { offset: 0, day: Math.min(today.getDate(), 2), amount: 680, title: 'セブン-イレブン ランチ', categoryId: 'food' },
      { offset: 0, day: Math.min(today.getDate(), 4), amount: 1850, title: '英語の参考書', categoryId: 'study' },
      { offset: 0, day: Math.min(today.getDate(), 6), amount: 2400, title: '映画館＆ポップコーン', categoryId: 'play' },
      { offset: 0, day: Math.min(today.getDate(), 9), amount: 1320, title: 'スーパーで食材まとめ買い', categoryId: 'food' },
      { offset: 0, day: Math.min(today.getDate(), 11), amount: 950, title: 'ドラッグストア 日用品', categoryId: 'daily' },
      { offset: 0, day: Math.min(today.getDate(), 14), amount: 3200, title: '友達とカフェ＆スイーツ', categoryId: 'play' },
      { offset: 0, day: Math.min(today.getDate(), 16), amount: 540, title: '電車代チャージ', categoryId: 'transport' },
      { offset: 0, day: Math.min(today.getDate(), 18), amount: 2980, title: 'かわいいヘアアクセ', categoryId: 'fashion' },
      { offset: 0, day: Math.max(1, today.getDate() - 2), amount: 890, title: 'パン屋さん', categoryId: 'food' },
      { offset: 0, day: Math.max(1, today.getDate() - 1), amount: 1480, title: 'ノートとカラーペン', categoryId: 'study' },
      { offset: 0, day: today.getDate(), amount: 620, title: 'スターバックス ラテ', categoryId: 'food' },
      { offset: 0, day: today.getDate(), amount: 1100, title: 'ガチャ＆雑貨', categoryId: 'play' },

      // 1 month ago
      { offset: -1, day: 3, amount: 4200, title: 'スーパーまとめ買い', categoryId: 'food' },
      { offset: -1, day: 7, amount: 3800, title: 'カラオケ＆ごはん', categoryId: 'play' },
      { offset: -1, day: 12, amount: 2200, title: '資格の問題集', categoryId: 'study' },
      { offset: -1, day: 15, amount: 1650, title: 'シャンプー＆洗剤', categoryId: 'daily' },
      { offset: -1, day: 20, amount: 5400, title: '秋服ニット', categoryId: 'fashion' },
      { offset: -1, day: 24, amount: 2900, title: 'ファミレスランチ＆お菓子', categoryId: 'food' },
      { offset: -1, day: 26, amount: 1200, title: 'バス・電車', categoryId: 'transport' },

      // 2 months ago
      { offset: -2, day: 5, amount: 3600, title: '食材・お弁当', categoryId: 'food' },
      { offset: -2, day: 10, amount: 5200, title: 'テーマパーク遊び', categoryId: 'play' },
      { offset: -2, day: 14, amount: 1500, title: 'オンライン教材', categoryId: 'study' },
      { offset: -2, day: 19, amount: 1100, title: '100均・日用品', categoryId: 'daily' },
      { offset: -2, day: 25, amount: 2100, title: 'カフェごはん', categoryId: 'food' },

      // 3 months ago
      { offset: -3, day: 4, amount: 4800, title: 'スーパー・コンビニ', categoryId: 'food' },
      { offset: -3, day: 11, amount: 2900, title: 'ボウリング＆プリクラ', categoryId: 'play' },
      { offset: -3, day: 18, amount: 3400, title: '専門書2冊', categoryId: 'study' },
      { offset: -3, day: 22, amount: 1800, title: 'コスメ雑貨', categoryId: 'fashion' },

      // 4 months ago
      { offset: -4, day: 6, amount: 3900, title: 'ごはん・スイーツ', categoryId: 'food' },
      { offset: -4, day: 13, amount: 4100, title: 'ライブグッズ＆遊び', categoryId: 'play' },
      { offset: -4, day: 20, amount: 1200, title: '文房具セット', categoryId: 'study' },
      { offset: -4, day: 26, amount: 980, title: '日用消耗品', categoryId: 'other' },

      // 5 months ago
      { offset: -5, day: 8, amount: 4400, title: 'スーパーお買い物', categoryId: 'food' },
      { offset: -5, day: 15, amount: 2600, title: 'カフェ巡り', categoryId: 'play' },
      { offset: -5, day: 21, amount: 2700, title: '英語アプリ・本', categoryId: 'study' },
      { offset: -5, day: 27, amount: 1400, title: '交通費', categoryId: 'transport' }
    ];

    const demoExpenses = samplesByMonthOffset.map((s, i) => {
      const targetMonthDate = new Date(baseYear, baseMonth + s.offset, 1);
      const lastDay = new Date(targetMonthDate.getFullYear(), targetMonthDate.getMonth() + 1, 0).getDate();
      const clampedDay = Math.min(Math.max(1, s.day), lastDay);
      const d = new Date(targetMonthDate.getFullYear(), targetMonthDate.getMonth(), clampedDay);
      return {
        id: 'demo_' + i + '_' + Date.now().toString(36),
        date: toDateKey(d),
        amount: s.amount,
        title: s.title,
        categoryId: s.categoryId,
        createdAt: Date.now() - i * 1000
      };
    });

    const existing = getExpenses().filter((e) => !String(e.id).startsWith('demo_'));
    const merged = [...existing, ...demoExpenses].sort((a, b) =>
      a.date === b.date ? b.createdAt - a.createdAt : b.date.localeCompare(a.date)
    );
    saveExpenses(merged);
    return demoExpenses.length;
  }

  window.Chokinbako.Storage = {
    DEFAULT_CATEGORIES,
    toDateKey,
    parseDateKey,
    toMonthKey,
    formatYen,
    formatCompactYen,
    formatJapaneseDate,
    getWeekRangeMonToSun,
    getCategories,
    saveCategories,
    getCategoryById,
    addCategory,
    deleteCategory,
    getExpenses,
    upsertExpense,
    deleteExpense,
    clearAllExpenses,
    getSettings,
    saveSettings,
    exportAllData,
    importAllData,
    loadDemoData
  };
})();
