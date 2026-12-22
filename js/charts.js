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

  function createChartsController() {
    const S = window.Chokinbako.Storage;
    const today = new Date();

    let pieYear = today.getFullYear();
    let pieMonth = today.getMonth();
    let barSelectedCategory = 'all'; // 'all' or categoryId
    let barRangeMonths = 6;

    let pieChartInstance = null;
    let barChartInstance = null;

    const elPieLabel = document.getElementById('pie-month-label');
    const elPieTotal = document.getElementById('pie-center-total');
    const elPieCenterOverlay = document.getElementById('pie-center-overlay');
    const elPieEmpty = document.getElementById('pie-empty-state');
    const elBreakdownList = document.getElementById('category-breakdown-list');
    const elPieCanvas = document.getElementById('category-pie-chart');

    const elBarChips = document.getElementById('bar-category-chips');
    const elBarRange = document.getElementById('bar-range-select');
    const elBarCanvas = document.getElementById('monthly-bar-chart');
    const elStatAvg = document.getElementById('bar-stat-avg');
    const elStatMax = document.getElementById('bar-stat-max');
    const elStatDiff = document.getElementById('bar-stat-diff');

    function renderPieSection() {
      const expenses = S.getExpenses();
      const categories = S.getCategories();
      const monthKey = S.toMonthKey(pieYear, pieMonth);
      elPieLabel.textContent = `${pieYear}年${pieMonth + 1}月`;

      const monthExpenses = expenses.filter((e) => e.date.startsWith(monthKey + '-'));
      const total = monthExpenses.reduce((acc, e) => acc + e.amount, 0);
      elPieTotal.textContent = S.formatYen(total);

      // Sum per category
      const sums = new Map();
      const counts = new Map();
      monthExpenses.forEach((e) => {
        const cat = S.getCategoryById(e.categoryId);
        sums.set(cat.id, (sums.get(cat.id) || 0) + e.amount);
        counts.set(cat.id, (counts.get(cat.id) || 0) + 1);
      });

      const rows = categories
        .map((cat) => ({
          cat,
          amount: sums.get(cat.id) || 0,
          count: counts.get(cat.id) || 0
        }))
        .filter((r) => r.amount > 0)
        .sort((a, b) => b.amount - a.amount);

      const hasData = rows.length > 0;
      elPieEmpty.classList.toggle('hidden', hasData);
      elPieCenterOverlay.classList.toggle('hidden', !hasData);
      elPieCanvas.parentElement.style.display = hasData ? 'block' : 'none';

      if (pieChartInstance) {
        pieChartInstance.destroy();
        pieChartInstance = null;
      }

      if (hasData && typeof window.Chart !== 'undefined') {
        pieChartInstance = new window.Chart(elPieCanvas.getContext('2d'), {
          type: 'doughnut',
          data: {
            labels: rows.map((r) => `${r.cat.emoji} ${r.cat.name}`),
            datasets: [
              {
                data: rows.map((r) => r.amount),
                backgroundColor: rows.map((r) => r.cat.color),
                borderColor: '#FFFFFF',
                borderWidth: 3,
                hoverOffset: 6
              }
            ]
          },
          options: {
            responsive: true,
            maintainAspectRatio: true,
            cutout: '64%',
            plugins: {
              legend: { display: false },
              tooltip: {
                backgroundColor: 'rgba(74, 52, 46, 0.92)',
                padding: 10,
                cornerRadius: 12,
                callbacks: {
                  label: (ctx) => {
                    const val = ctx.parsed || 0;
                    const pct = total > 0 ? Math.round((val / total) * 100) : 0;
                    return ` ${S.formatYen(val)} (${pct}%)`;
                  }
                }
              }
            }
          }
        });
      }

      // Render detailed breakdown list
      elBreakdownList.innerHTML = '';
      rows.forEach(({ cat, amount, count }) => {
        const pct = total > 0 ? Math.round((amount / total) * 1000) / 10 : 0;
        const item = document.createElement('div');
        item.className = 'breakdown-item';
        item.innerHTML = `
          <div class="breakdown-top">
            <span class="breakdown-cat">
              <span class="cat-dot" style="background:${escapeHtml(cat.color)}"></span>
              <span>${escapeHtml(cat.emoji)} ${escapeHtml(cat.name)}</span>
              <span class="breakdown-pct">(${count}件)</span>
            </span>
            <span class="breakdown-right">
              <span>${S.formatYen(amount)}</span>
              <span class="breakdown-pct">${pct}%</span>
            </span>
          </div>
          <div class="breakdown-bar-bg">
            <div class="breakdown-bar-fill" style="width:${Math.min(100, pct)}%; background:${escapeHtml(cat.color)};"></div>
          </div>
        `;
        elBreakdownList.appendChild(item);
      });
    }

    function renderBarCategoryChips() {
      const categories = S.getCategories();
      if (barSelectedCategory !== 'all' && !categories.some((c) => c.id === barSelectedCategory)) {
        barSelectedCategory = 'all';
      }

      elBarChips.innerHTML = '';
      const allChip = document.createElement('button');
      allChip.type = 'button';
      allChip.className = 'cat-chip' + (barSelectedCategory === 'all' ? ' active' : '');
      allChip.textContent = '🪙 すべて（内訳つき）';
      allChip.addEventListener('click', () => {
        barSelectedCategory = 'all';
        renderBarSection();
      });
      elBarChips.appendChild(allChip);

      categories.forEach((cat) => {
        const chip = document.createElement('button');
        chip.type = 'button';
        chip.className = 'cat-chip' + (barSelectedCategory === cat.id ? ' active' : '');
        chip.textContent = `${cat.emoji} ${cat.name}`;
        if (barSelectedCategory === cat.id) {
          chip.style.background = cat.color;
          chip.style.borderColor = cat.color;
          chip.style.color = '#FFFFFF';
        }
        chip.addEventListener('click', () => {
          barSelectedCategory = cat.id;
          renderBarSection();
        });
        elBarChips.appendChild(chip);
      });
    }

    function renderBarSection() {
      renderBarCategoryChips();

      const expenses = S.getExpenses();
      const categories = S.getCategories();
      const count = barRangeMonths;

      // Build recent N months ending at current pieYear/pieMonth
      const months = [];
      for (let i = count - 1; i >= 0; i--) {
        const d = new Date(pieYear, pieMonth - i, 1);
        months.push({
          year: d.getFullYear(),
          month: d.getMonth(),
          key: S.toMonthKey(d.getFullYear(), d.getMonth()),
          label: `${d.getMonth() + 1}月`
        });
      }

      const labels = months.map((m) => m.label);
      let datasets = [];
      let monthlyTotals = [];

      if (barSelectedCategory === 'all') {
        // Stacked bar by category so user sees both total ups/downs and category share
        monthlyTotals = months.map(() => 0);
        datasets = categories.map((cat) => {
          const data = months.map((m, idx) => {
            const sum = expenses
              .filter((e) => e.date.startsWith(m.key + '-') && S.getCategoryById(e.categoryId).id === cat.id)
              .reduce((acc, e) => acc + e.amount, 0);
            monthlyTotals[idx] += sum;
            return sum;
          });
          return {
            label: `${cat.emoji} ${cat.name}`,
            data,
            backgroundColor: cat.color,
            borderRadius: 6,
            maxBarThickness: 32
          };
        });
      } else {
        const selectedCat = S.getCategoryById(barSelectedCategory);
        monthlyTotals = months.map((m) =>
          expenses
            .filter((e) => e.date.startsWith(m.key + '-') && S.getCategoryById(e.categoryId).id === selectedCat.id)
            .reduce((acc, e) => acc + e.amount, 0)
        );
        datasets = [
          {
            label: `${selectedCat.emoji} ${selectedCat.name}`,
            data: monthlyTotals,
            backgroundColor: selectedCat.color,
            borderRadius: 10,
            maxBarThickness: 36
          }
        ];
      }

      if (barChartInstance) {
        barChartInstance.destroy();
        barChartInstance = null;
      }

      if (typeof window.Chart !== 'undefined') {
        barChartInstance = new window.Chart(elBarCanvas.getContext('2d'), {
          type: 'bar',
          data: { labels, datasets },
          options: {
            responsive: true,
            maintainAspectRatio: false,
            interaction: { mode: 'index', intersect: false },
            scales: {
              x: {
                stacked: barSelectedCategory === 'all',
                grid: { display: false },
                ticks: {
                  color: '#8A6F67',
                  font: { family: "'Zen Maru Gothic', sans-serif", weight: '700', size: 11 }
                }
              },
              y: {
                stacked: barSelectedCategory === 'all',
                beginAtZero: true,
                grid: { color: 'rgba(235, 215, 205, 0.45)' },
                ticks: {
                  color: '#8A6F67',
                  font: { family: "'Zen Maru Gothic', sans-serif", weight: '700', size: 10 },
                  callback: (val) => (val >= 10000 ? `${val / 10000}万` : `¥${Number(val).toLocaleString('ja-JP')}`)
                }
              }
            },
            plugins: {
              legend: { display: false },
              tooltip: {
                backgroundColor: 'rgba(74, 52, 46, 0.92)',
                padding: 10,
                cornerRadius: 12,
                callbacks: {
                  label: (ctx) => {
                    if (!ctx.parsed.y) return null;
                    return ` ${ctx.dataset.label}: ${S.formatYen(ctx.parsed.y)}`;
                  }
                }
              }
            }
          }
        });
      }

      // Stats pills
      const sumAll = monthlyTotals.reduce((a, b) => a + b, 0);
      const avg = Math.round(sumAll / months.length);
      elStatAvg.textContent = S.formatYen(avg);

      let maxVal = 0;
      let maxIdx = -1;
      monthlyTotals.forEach((v, i) => {
        if (v > maxVal) {
          maxVal = v;
          maxIdx = i;
        }
      });
      elStatMax.textContent = maxIdx >= 0 ? `${months[maxIdx].label} ${S.formatCompactYen(maxVal)}` : '-';

      const latest = monthlyTotals[monthlyTotals.length - 1] || 0;
      const prev = monthlyTotals[monthlyTotals.length - 2] || 0;
      const diff = latest - prev;
      elStatDiff.classList.remove('up', 'down');
      if (diff > 0) {
        elStatDiff.textContent = `+${S.formatYen(diff)}`;
        elStatDiff.classList.add('up');
      } else if (diff < 0) {
        elStatDiff.textContent = `-${S.formatYen(Math.abs(diff))}`;
        elStatDiff.classList.add('down');
      } else {
        elStatDiff.textContent = '±¥0';
      }
    }

    function render() {
      renderPieSection();
      renderBarSection();
    }

    function movePieMonth(delta) {
      const next = new Date(pieYear, pieMonth + delta, 1);
      pieYear = next.getFullYear();
      pieMonth = next.getMonth();
      render();
    }

    document.getElementById('pie-prev-month').addEventListener('click', () => movePieMonth(-1));
    document.getElementById('pie-next-month').addEventListener('click', () => movePieMonth(1));
    elBarRange.addEventListener('change', () => {
      barRangeMonths = Number(elBarRange.value) || 6;
      renderBarSection();
    });

    return { render };
  }

  window.Chokinbako.Charts = { createChartsController };
})();
