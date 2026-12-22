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

  function createCalendarController(callbacks) {
    const S = window.Chokinbako.Storage;
    const today = new Date();
    const todayKey = S.toDateKey(today);

    let viewYear = today.getFullYear();
    let viewMonth = today.getMonth(); // 0-11
    let selectedDateKey = todayKey;

    const elMonthLabel = document.getElementById('cal-month-label');
    const elMonthCaption = document.getElementById('summary-month-caption');
    const elMonthTotal = document.getElementById('summary-month-total');
    const elMonthMeta = document.getElementById('summary-month-meta');
    const elWeekTotal = document.getElementById('summary-week-total');
    const elWeekRange = document.getElementById('summary-week-range');
    const elGrid = document.getElementById('calendar-grid');
    const elWeeklyList = document.getElementById('weekly-list');

    // Day detail modal elements
    const elDetailBackdrop = document.getElementById('day-detail-backdrop');
    const elDetailTitle = document.getElementById('day-detail-title');
    const elDetailTotal = document.getElementById('day-detail-total');
    const elDetailBody = document.getElementById('day-detail-body');

    function getMonthExpenses(expenses, year, month) {
      const prefix = S.toMonthKey(year, month) + '-';
      return expenses.filter((e) => e.date.startsWith(prefix));
    }

    function getRangeSum(expenses, startKey, endKey) {
      let sum = 0;
      let count = 0;
      for (const e of expenses) {
        if (e.date >= startKey && e.date <= endKey) {
          sum += e.amount;
          count += 1;
        }
      }
      return { sum, count };
    }

    function buildMonthCells(year, month) {
      const firstOfMonth = new Date(year, month, 1);
      const lastOfMonth = new Date(year, month + 1, 0);
      const startOffset = (firstOfMonth.getDay() + 6) % 7; // Monday = 0
      const totalDays = lastOfMonth.getDate();
      const totalCells = Math.ceil((startOffset + totalDays) / 7) * 7;

      const cells = [];
      for (let i = 0; i < totalCells; i++) {
        const d = new Date(year, month, 1 - startOffset + i);
        cells.push({
          date: d,
          dateKey: S.toDateKey(d),
          dayNum: d.getDate(),
          inCurrentMonth: d.getMonth() === month,
          colIndex: i % 7 // 0=Mon ... 5=Sat, 6=Sun
        });
      }
      return cells;
    }

    function render() {
      const expenses = S.getExpenses();

      // Build daily sum map
      const dailyTotals = {};
      for (const e of expenses) {
        dailyTotals[e.date] = (dailyTotals[e.date] || 0) + e.amount;
      }

      // Header month label
      elMonthLabel.textContent = `${viewYear}年${viewMonth + 1}月`;
      const isThisMonth = viewYear === today.getFullYear() && viewMonth === today.getMonth();
      elMonthCaption.textContent = isThisMonth ? '今月の合計' : `${viewMonth + 1}月の合計`;

      // Month summary
      const monthItems = getMonthExpenses(expenses, viewYear, viewMonth);
      const monthSum = monthItems.reduce((acc, e) => acc + e.amount, 0);
      elMonthTotal.textContent = S.formatYen(monthSum);
      elMonthMeta.textContent = `${monthItems.length}件のきろく`;

      // Week (Mon-Sun) summary for selectedDateKey
      const weekInfo = S.getWeekRangeMonToSun(selectedDateKey);
      const weekStats = getRangeSum(expenses, weekInfo.startKey, weekInfo.endKey);
      elWeekTotal.textContent = S.formatYen(weekStats.sum);
      elWeekRange.textContent = weekInfo.label;

      // Calendar Grid (Simple: date number + total amount only)
      const cells = buildMonthCells(viewYear, viewMonth);
      elGrid.innerHTML = '';

      cells.forEach((cell) => {
        const amount = dailyTotals[cell.dateKey] || 0;
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'cal-cell';
        if (!cell.inCurrentMonth) btn.classList.add('other-month');
        if (cell.colIndex === 5) btn.classList.add('is-sat');
        if (cell.colIndex === 6) btn.classList.add('is-sun');
        if (cell.dateKey === todayKey) btn.classList.add('is-today');
        if (cell.dateKey === selectedDateKey) btn.classList.add('is-selected');
        if (cell.dateKey >= weekInfo.startKey && cell.dateKey <= weekInfo.endKey) {
          btn.classList.add('in-selected-week');
        }
        if (amount > 0) btn.classList.add('has-expense');

        btn.setAttribute('aria-label', `${cell.dateKey} ${amount > 0 ? S.formatYen(amount) : '記録なし'}`);

        const daySpan = document.createElement('span');
        daySpan.className = 'cal-day-num';
        daySpan.textContent = String(cell.dayNum);
        btn.appendChild(daySpan);

        if (amount > 0) {
          const amtSpan = document.createElement('span');
          amtSpan.className = 'cal-amount';
          amtSpan.textContent = S.formatCompactYen(amount);
          btn.appendChild(amtSpan);
        } else {
          const spacer = document.createElement('span');
          spacer.className = 'cal-amount-empty';
          btn.appendChild(spacer);
        }

        btn.addEventListener('click', () => {
          selectedDateKey = cell.dateKey;
          if (!cell.inCurrentMonth) {
            viewYear = cell.date.getFullYear();
            viewMonth = cell.date.getMonth();
          }
          render();
          openDayDetail(cell.dateKey);
        });

        elGrid.appendChild(btn);
      });

      // Weekly breakdown rows (every Mon-Sun row visible in the month grid)
      renderWeeklyRows(cells, expenses, weekInfo.startKey);
    }

    function renderWeeklyRows(cells, expenses, activeWeekStartKey) {
      elWeeklyList.innerHTML = '';
      const weekCount = cells.length / 7;

      for (let w = 0; w < weekCount; w++) {
        const monCell = cells[w * 7];
        const sunCell = cells[w * 7 + 6];
        const stats = getRangeSum(expenses, monCell.dateKey, sunCell.dateKey);
        const isCurrent = monCell.dateKey === activeWeekStartKey;

        const row = document.createElement('div');
        row.className = 'weekly-row' + (isCurrent ? ' active-week' : '');
        row.innerHTML = `
          <div class="weekly-row-left">
            <span class="weekly-range-label">${monCell.date.getMonth() + 1}/${monCell.date.getDate()}(月) 〜 ${sunCell.date.getMonth() + 1}/${sunCell.date.getDate()}(日)</span>
            <span class="weekly-sub">${stats.count}件のきろく</span>
          </div>
          <div class="weekly-amount">${S.formatYen(stats.sum)}</div>
        `;
        row.addEventListener('click', () => {
          // Select Monday (or first day in this month of that week)
          const targetCell = cells.slice(w * 7, w * 7 + 7).find((c) => c.inCurrentMonth) || monCell;
          selectedDateKey = targetCell.dateKey;
          render();
        });
        elWeeklyList.appendChild(row);
      }
    }

    function openDayDetail(dateKey) {
      selectedDateKey = dateKey;
      const expenses = S.getExpenses().filter((e) => e.date === dateKey);
      const total = expenses.reduce((acc, e) => acc + e.amount, 0);

      elDetailTitle.textContent = S.formatJapaneseDate(dateKey);
      elDetailTotal.textContent = `合計 ${S.formatYen(total)}`;

      if (expenses.length === 0) {
        elDetailBody.innerHTML = `
          <div class="empty-inline">
            <span class="empty-emoji">🐷🪙</span>
            <p>この日はまだお金のきろくがありません</p>
          </div>
        `;
      } else {
        // Group by category
        const grouped = new Map();
        expenses.forEach((exp) => {
          const cat = S.getCategoryById(exp.categoryId);
          if (!grouped.has(cat.id)) {
            grouped.set(cat.id, { category: cat, items: [], subtotal: 0 });
          }
          const g = grouped.get(cat.id);
          g.items.push(exp);
          g.subtotal += exp.amount;
        });

        const groupsSorted = Array.from(grouped.values()).sort((a, b) => b.subtotal - a.subtotal);
        elDetailBody.innerHTML = '';

        groupsSorted.forEach(({ category, items, subtotal }) => {
          const groupEl = document.createElement('div');
          groupEl.className = 'day-cat-group';

          const headEl = document.createElement('div');
          headEl.className = 'day-cat-group-head';
          headEl.innerHTML = `
            <span class="day-cat-badge">
              <span class="cat-dot" style="background:${escapeHtml(category.color)}"></span>
              <span>${escapeHtml(category.emoji)} ${escapeHtml(category.name)}</span>
            </span>
            <span class="day-cat-subtotal">${S.formatYen(subtotal)}</span>
          `;
          groupEl.appendChild(headEl);

          items.forEach((item) => {
            const row = document.createElement('div');
            row.className = 'day-entry-row';
            row.innerHTML = `
              <span class="day-entry-title">${escapeHtml(item.title)}</span>
              <span class="day-entry-right">
                <span class="day-entry-amount">${S.formatYen(item.amount)}</span>
                <span class="day-entry-edit-hint">✎</span>
              </span>
            `;
            row.addEventListener('click', () => {
              closeDayDetail();
              callbacks.onEditExpense(item);
            });
            groupEl.appendChild(row);
          });

          elDetailBody.appendChild(groupEl);
        });
      }

      elDetailBackdrop.classList.remove('hidden');
      elDetailBackdrop.setAttribute('aria-hidden', 'false');
    }

    function closeDayDetail() {
      elDetailBackdrop.classList.add('hidden');
      elDetailBackdrop.setAttribute('aria-hidden', 'true');
    }

    function moveMonth(delta) {
      const next = new Date(viewYear, viewMonth + delta, 1);
      viewYear = next.getFullYear();
      viewMonth = next.getMonth();
      // Keep selectedDateKey inside the viewed month for clear weekly summary
      const isCurrentMonth = viewYear === today.getFullYear() && viewMonth === today.getMonth();
      selectedDateKey = isCurrentMonth ? todayKey : S.toDateKey(new Date(viewYear, viewMonth, 1));
      render();
    }

    function jumpToDate(dateKey) {
      const d = S.parseDateKey(dateKey);
      viewYear = d.getFullYear();
      viewMonth = d.getMonth();
      selectedDateKey = dateKey;
      render();
    }

    // Wire events
    document.getElementById('cal-prev-month').addEventListener('click', () => moveMonth(-1));
    document.getElementById('cal-next-month').addEventListener('click', () => moveMonth(1));
    document.getElementById('cal-today-btn').addEventListener('click', () => jumpToDate(todayKey));

    document.getElementById('btn-close-day-detail').addEventListener('click', closeDayDetail);
    elDetailBackdrop.addEventListener('click', (e) => {
      if (e.target === elDetailBackdrop) closeDayDetail();
    });

    document.getElementById('btn-day-add-manual').addEventListener('click', () => {
      closeDayDetail();
      callbacks.onAddForDate(selectedDateKey, 'manual');
    });

    document.getElementById('btn-day-add-receipt').addEventListener('click', () => {
      closeDayDetail();
      callbacks.onAddForDate(selectedDateKey, 'receipt');
    });

    return {
      render,
      jumpToDate,
      openDayDetail,
      closeDayDetail,
      getSelectedDateKey: () => selectedDateKey
    };
  }

  window.Chokinbako.Calendar = { createCalendarController };
})();
