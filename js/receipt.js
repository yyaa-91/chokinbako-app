(function () {
  window.Chokinbako = window.Chokinbako || {};

  const STORE_DICTIONARY = [
    { pattern: /セブン|7-?eleven|7eleven/i, name: 'セブン-イレブン', categoryId: 'food' },
    { pattern: /ファミリーマート|ファミマ|family\s?mart/i, name: 'ファミリーマート', categoryId: 'food' },
    { pattern: /ローソン|lawson/i, name: 'ローソン', categoryId: 'food' },
    { pattern: /ミニストップ|ministop/i, name: 'ミニストップ', categoryId: 'food' },
    { pattern: /ニューデイズ|newdays/i, name: 'NewDays', categoryId: 'food' },
    { pattern: /デイリーヤマザキ/i, name: 'デイリーヤマザキ', categoryId: 'food' },
    { pattern: /スターバックス|スタバ|starbucks/i, name: 'スターバックス', categoryId: 'food' },
    { pattern: /ドトール|doutor/i, name: 'ドトールコーヒー', categoryId: 'food' },
    { pattern: /タリーズ|tully/i, name: 'タリーズコーヒー', categoryId: 'food' },
    { pattern: /コメダ珈琲|コメダ/i, name: 'コメダ珈琲店', categoryId: 'food' },
    { pattern: /サンマルクカフェ|サンマルク/i, name: 'サンマルクカフェ', categoryId: 'food' },
    { pattern: /マクドナルド|マック|mcdonald/i, name: 'マクドナルド', categoryId: 'food' },
    { pattern: /モスバーガー/i, name: 'モスバーガー', categoryId: 'food' },
    { pattern: /ケンタッキー|kfc/i, name: 'ケンタッキー', categoryId: 'food' },
    { pattern: /ミスタードーナツ|ミスド/i, name: 'ミスタードーナツ', categoryId: 'food' },
    { pattern: /サイゼリヤ|saizeriya/i, name: 'サイゼリヤ', categoryId: 'food' },
    { pattern: /ガスト|バーミヤン|ジョナサン|すかいらーく/i, name: 'ファミレス', categoryId: 'food' },
    { pattern: /すき家|吉野家|松屋|なか卯/i, name: '牛丼・ごはん', categoryId: 'food' },
    { pattern: /丸亀製麺|はなまるうどん/i, name: 'うどん', categoryId: 'food' },
    { pattern: /スシロー|くら寿司|はま寿司|かっぱ寿司/i, name: '回転寿司', categoryId: 'food' },
    { pattern: /イオン|aeon|まいばすけっと|ライフ|西友|seiyu|イトーヨーカドー|業務スーパー|マルエツ|オーケー|サミット|ヤオコー|コープ|生協|マックスバリュ|成城石井|カルディ|kaldi/i, name: 'スーパー', categoryId: 'food' },
    { pattern: /マツモトキヨシ|マツキヨ|ウエルシア|スギ薬局|ツルハ|ココカラ|サンドラッグ|トモズ|クリエイト|薬局|ドラッグ/i, name: 'ドラッグストア', categoryId: 'daily' },
    { pattern: /ダイソー|daiso|セリア|seria|キャンドゥ|cando|スリーコインズ|3coins/i, name: '100均・雑貨', categoryId: 'daily' },
    { pattern: /無印良品|muji|ニトリ|ロフト|loft|ハンズ|hands|ドン・?キホーテ|ドンキ/i, name: '雑貨・日用品', categoryId: 'daily' },
    { pattern: /紀伊國屋|ジュンク堂|丸善|有隣堂|未来屋|蔦屋|tsutaya|くまざわ書店|ブックオフ|bookoff|書店/i, name: '書店', categoryId: 'study' },
    { pattern: /文具|伊東屋|世界堂/i, name: '文房具', categoryId: 'study' },
    { pattern: /toho|シネマ|映画|イオンシネマ|映画館/i, name: '映画館', categoryId: 'play' },
    { pattern: /カラオケ|まねきねこ|ビッグエコー|ジャンカラ|ラウンドワン|ゲーム|ナムコ|タイトー|セガ|gigo/i, name: '遊び・レジャー', categoryId: 'play' },
    { pattern: /ユニクロ|uniqlo|ジーユー|\bgu\b|zara|しまむら|h&m|wego|グローバルワーク|ローリーズ|アットコスメ|プラザ|plaza/i, name: 'ファッション・コスメ', categoryId: 'fashion' },
    { pattern: /ヨドバシ|ビックカメラ|ヤマダ電機|ケーズデンキ|エディオン/i, name: '家電・ガジェット', categoryId: 'other' },
    { pattern: /jr|メトロ|地下鉄|私鉄|バス|タクシー|suica|pasmo|icoca/i, name: '交通費', categoryId: 'transport' }
  ];

  const CATEGORY_KEYWORDS = {
    food: ['弁当', 'おにぎり', 'パン', 'カフェ', 'コーヒー', 'ラテ', '茶', '水', '牛乳', '肉', '野菜', '果物', '菓子', 'チョコ', 'アイス', 'ラーメン', 'うどん', 'そば', '寿司', '定食', 'ランチ', 'ディナー', '食品', '食料品', '軽減税率', '8%', 'レストラン', 'ベーカリー', 'スイーツ', 'サラダ', 'サンド', 'ドリンク', 'ジュース', 'ビール', '惣菜', 'バナナ', 'たまご', '卵', '豆腐', '納豆', '米', 'パスタ', 'チキン', 'バーガー', 'ドーナツ'],
    play: ['映画', 'チケット', 'カラオケ', 'ゲーム', 'アミューズ', 'ボウリング', 'テーマパーク', '入場', 'ライブ', 'コンサート', 'ガチャ', 'ぬいぐるみ', '遊園地', 'レジャー', 'プリクラ', '観覧', '推し'],
    study: ['書籍', '本', '参考書', '問題集', '辞書', 'ノート', 'ペン', 'シャープ', '消しゴム', 'ファイル', '文具', '教材', '講座', '模試', '検定', '受験', 'コピー', 'ルーズリーフ', '蛍光', '付箋'],
    daily: ['洗剤', 'ティッシュ', 'トイレット', 'シャンプー', 'リンス', '石鹸', '歯ブラシ', '歯みがき', 'マスク', '薬', 'ビタミン', '絆創膏', 'タオル', '日用品', 'ゴミ袋', '電池', '柔軟剤', 'ボディソープ', 'ラップ', 'スポンジ'],
    fashion: ['トップス', 'シャツ', 'パンツ', 'スカート', 'ワンピース', '靴', 'バッグ', 'アクセ', 'ピアス', 'コスメ', 'リップ', '化粧', 'ネイル', '美容', 'ソックス', '靴下', 'ヘア', 'ファンデ', 'マスカラ'],
    transport: ['乗車', '切符', '運賃', 'チャージ', '駐車', 'パーキング', 'ガソリン', '高速', 'タクシー', '電車', 'バス']
  };

  let cachedWorkerPromise = null;
  let cachedGeminiModel = null;

  function toHalfWidth(str) {
    return String(str || '')
      .replace(/[！-～]/g, (ch) => String.fromCharCode(ch.charCodeAt(0) - 0xfee0))
      .replace(/　/g, ' ')
      .replace(/[￥¥]/g, '¥');
  }

  function compactJapaneseSpaces(str) {
    let s = String(str || '');
    const jpChar = '[\\u3040-\\u30FF\\u4E00-\\u9FFFー・]';
    const re = new RegExp(`(${jpChar})[ \\t]+(?=${jpChar})`, 'g');
    let prev;
    do {
      prev = s;
      s = s.replace(re, '$1');
    } while (s !== prev);
    s = s.replace(new RegExp(`(${jpChar})[ \\t]*-[ \\t]*(${jpChar})`, 'g'), '$1-$2');
    return s;
  }

  function repairCommonOcrGlitches(text) {
    let t = toHalfWidth(text);
    t = t
      .replace(/合\s*言\s*十|合\s*汁|台\s*計|合\s*計|舎\s*計|合\s*許/g, '合計')
      .replace(/小\s*汁|小\s*計|少\s*計/g, '小計')
      .replace(/お\s*預\s*り|お\s*預\s*か\s*り|預\s*り/g, 'お預り')
      .replace(/お\s*釣\s*り|釣\s*銭|お\s*つ\s*り/g, 'お釣り')
      .replace(/お\s*買\s*上|お\s*買\s*い\s*上\s*げ/g, 'お買上')
      .replace(/現\s*計/g, '現計')
      .replace(/税\s*込/g, '税込')
      .replace(/軽\s*減/g, '軽減')
      .replace(/(?:^|[\s(])(?:半|羊|夫|キ|Y|￥|\\)\s*(\d{1,3}(?:[,\.\s]\d{3})+|\d{2,6})/g, ' ¥$1')
      .replace(/(¥\s*)(\d{1,3})[\.\s](\d{3})(?!\d)/g, '$1$2,$3')
      .replace(/(^|\s)(\d{1,3})\.(\d{3})(?=\s*円|\s|$)/gm, '$1$2,$3');
    return t;
  }

  function pad2(n) {
    return String(n).padStart(2, '0');
  }

  function extractDateFromText(normalizedText) {
    const now = new Date();
    const maxYear = now.getFullYear() + 1;

    const fullMatch = normalizedText.match(/(20\d{2})\s*[年\/\-\.]\s*(\d{1,2})\s*[月\/\-\.]\s*(\d{1,2})\s*日?/);
    if (fullMatch) {
      const y = Number(fullMatch[1]);
      const m = Number(fullMatch[2]);
      const d = Number(fullMatch[3]);
      if (y >= 2018 && y <= maxYear && m >= 1 && m <= 12 && d >= 1 && d <= 31) {
        return `${y}-${pad2(m)}-${pad2(d)}`;
      }
    }

    const reiwaMatch = normalizedText.match(/(?:令和|R)\s*(\d{1,2})\s*[年\/\-\.]\s*(\d{1,2})\s*[月\/\-\.]\s*(\d{1,2})/);
    if (reiwaMatch) {
      const y = 2018 + Number(reiwaMatch[1]);
      const m = Number(reiwaMatch[2]);
      const d = Number(reiwaMatch[3]);
      if (y >= 2019 && y <= maxYear && m >= 1 && m <= 12 && d >= 1 && d <= 31) {
        return `${y}-${pad2(m)}-${pad2(d)}`;
      }
    }

    const shortMatch = normalizedText.match(/(?:^|\D)(2\d)\s*[年\/\-\.]\s*(\d{1,2})\s*[月\/\-\.]\s*(\d{1,2})(?:\D|$)/);
    if (shortMatch) {
      const y = 2000 + Number(shortMatch[1]);
      const m = Number(shortMatch[2]);
      const d = Number(shortMatch[3]);
      if (y >= 2020 && y <= maxYear && m >= 1 && m <= 12 && d >= 1 && d <= 31) {
        return `${y}-${pad2(m)}-${pad2(d)}`;
      }
    }

    const mdMatch = normalizedText.match(/(?:^|\D)(1[0-2]|0?[1-9])\s*[月\/]\s*([12]\d|3[01]|0?[1-9])\s*日?\s*(?:\([月火水木金土日]\)|\d{1,2}:\d{2})/);
    if (mdMatch) {
      const m = Number(mdMatch[1]);
      const d = Number(mdMatch[2]);
      let y = now.getFullYear();
      if (m > now.getMonth() + 2) y -= 1;
      return `${y}-${pad2(m)}-${pad2(d)}`;
    }

    return null;
  }

  // Reconstruct physical horizontal rows using Tesseract word bounding boxes!
  // On receipts, "合計" (left) and "¥1,280" (right) are often split into separate blocks by OCR;
  // merging tokens on the same vertical row fixes this dramatically.
  function reconstructLinesFromTesseractData(data) {
    const words = Array.isArray(data?.words) ? data.words : [];
    const validWords = words.filter((w) => w && w.text && w.text.trim() && w.bbox);
    if (validWords.length === 0) {
      return String(data?.text || '')
        .split(/\r?\n/)
        .map((l) => l.trim())
        .filter(Boolean);
    }

    // Sort top-to-bottom
    const sorted = [...validWords].sort((a, b) => {
      const ay = (a.bbox.y0 + a.bbox.y1) / 2;
      const by = (b.bbox.y0 + b.bbox.y1) / 2;
      return ay - by;
    });

    const rows = [];
    for (const w of sorted) {
      const cy = (w.bbox.y0 + w.bbox.y1) / 2;
      const h = Math.max(10, w.bbox.y1 - w.bbox.y0);
      let targetRow = null;
      let bestDist = Infinity;

      for (const row of rows) {
        const tol = Math.max(h, row.avgH) * 0.62;
        const dist = Math.abs(cy - row.avgY);
        if (dist <= tol && dist < bestDist) {
          bestDist = dist;
          targetRow = row;
        }
      }

      if (targetRow) {
        targetRow.words.push(w);
        targetRow.avgY =
          targetRow.words.reduce((s, item) => s + (item.bbox.y0 + item.bbox.y1) / 2, 0) /
          targetRow.words.length;
        targetRow.avgH =
          targetRow.words.reduce((s, item) => s + Math.max(10, item.bbox.y1 - item.bbox.y0), 0) /
          targetRow.words.length;
      } else {
        rows.push({ avgY: cy, avgH: h, words: [w] });
      }
    }

    rows.sort((a, b) => a.avgY - b.avgY);

    return rows.map((row) => {
      row.words.sort((a, b) => a.bbox.x0 - b.bbox.x0);
      let line = '';
      for (let i = 0; i < row.words.length; i++) {
        const cur = row.words[i];
        const prev = i > 0 ? row.words[i - 1] : null;
        if (prev) {
          const gap = cur.bbox.x0 - prev.bbox.x1;
          const charW = Math.max(6, (prev.bbox.x1 - prev.bbox.x0) / Math.max(1, prev.text.length));
          if (gap > charW * 1.4) {
            line += '   '; // wide column separator (left label -> right price)
          } else if (gap > charW * 0.35) {
            line += ' ';
          }
        }
        line += cur.text.trim();
      }
      return line.trim();
    }).filter(Boolean);
  }

  function parseAmountsInSegment(segment) {
    const cleaned = segment
      .replace(/20\d{2}[年\/\-\.]\d{1,2}[月\/\-\.]\d{1,2}日?/g, ' ')
      .replace(/\d{1,2}:\d{2}(?::\d{2})?/g, ' ')
      .replace(/0\d{1,4}[-\s]\d{1,4}[-\s]\d{3,4}/g, ' ')
      .replace(/T\d{10,}/gi, ' ')
      .replace(/\d{7,}/g, ' ') // barcodes / IDs
      .replace(/\d{1,2}\s*%/g, ' ')
      .replace(/\d+\s*[点個本枚名杯]/g, ' ');

    const results = [];
    const regex = /(?:[¥\\*※]\s*)?(\d{1,3}(?:,\d{3})+|\d{2,6})(?:\s*円)?/g;
    let match;
    while ((match = regex.exec(cleaned)) !== null) {
      const rawNum = match[1].replace(/,/g, '');
      // Ignore leading-zero codes like 0012 or 0120
      if (/^0\d+/.test(rawNum)) continue;
      const val = Number(rawNum);
      if (val >= 10 && val <= 300000) {
        const hasCurrencyMark = /[¥\\円*※]/.test(match[0]) || match[1].includes(',');
        results.push({ val, hasCurrencyMark, index: match.index, raw: match[0] });
      }
    }
    return results;
  }

  function cleanProductName(rawLeft) {
    let name = compactJapaneseSpaces(rawLeft)
      .replace(/^[\*※・\-\s\d\(\)（）軽内外単割●▲■◇◎]+/, '')
      .replace(/[\*※軽8%10%\d,\-\.\/:円¥\\\(\)（）]+$/g, '')
      .replace(/[^\u3040-\u30FF\u4E00-\u9FFFa-zA-Z0-9ー・＆&＋+]/g, ' ')
      .replace(/\s+/g, ' ')
      .trim();

    // Must contain meaningful Japanese characters (at least 2 kana/kanji) to avoid OCR garbage
    const jpChars = name.match(/[\u3040-\u30FF\u4E00-\u9FFF]/g) || [];
    if (jpChars.length < 2) return '';
    if (name.length > 22) name = name.slice(0, 22);
    return name;
  }

  function extractAmountsAndItems(repairedLines) {
    const lines = repairedLines
      .map((l) => compactJapaneseSpaces(repairCommonOcrGlitches(l)).trim())
      .filter(Boolean);

    // Strict "合計" (Total) keyword matching — we want ONLY the number to the right of these first!
    const TOTAL_KEYWORD_RE = /(税込合計|お買上合計|買上合計|合計金額|お支払合計|ご合計|合計|お買い上げ|お買上|領収金額|請求金額|総計|TOTAL)/i;
    const SECONDARY_TOTAL_RE = /(現計|小計|クレジット|paypay|ペイペイ|id|quicpay|電子マネー|交通系|suica|pasmo|コード決済|バーコード決済|お支払)/i;
    const EXCLUDE_LINE_RE = /(お預|預り|預かり|お釣|釣銭|つり銭|ポイント|残高|tel|電話|fax|登録番号|no\.|番号|会員|消費税|内税|外税|税額|対象|軽減税率|8%対象|10%対象|値引|割引|クーポン|〒|レジ|担当|責任|伝票|取引|承認|端末|カード番号)/i;
    const ITEM_EXCLUDE_RE = /(合計|小計|税込|税抜|内税|外税|消費税|税額|お預|預り|お釣|釣銭|現計|クレジット|paypay|電子マネー|交通系|ポイント|領収|レシート|お買い上げ|お買上|対象|軽減|登録番号|電話|tel|〒|毎度|ありがとう|担当|レジ|値引|割引|点数|個数|バーコード|店|株式会社|支店|営業|支払|現金|カード|残高)/i;

    const tier1Totals = []; // Directly to the right of "合計"
    const tier2Totals = []; // Directly to the right of "小計 / 支払 / PayPay"
    const itemEntries = []; // { name, price }

    lines.forEach((line, idx) => {
      const compact = line.replace(/\s+/g, '');
      const isExcluded = EXCLUDE_LINE_RE.test(compact);

      if (!isExcluded) {
        // Tier 1: Look strictly to the RIGHT of the "合計" keyword on the same physical row!
        const totalMatch = line.match(TOTAL_KEYWORD_RE);
        if (totalMatch) {
          const rightSide = line.slice(totalMatch.index + totalMatch[0].length);
          const rightAmounts = parseAmountsInSegment(rightSide);
          if (rightAmounts.length > 0) {
            // Pick the rightmost amount on the "合計" row (avoids "合計 3点 ¥780" -> picks 780!)
            const picked = rightAmounts[rightAmounts.length - 1];
            tier1Totals.push({
              val: picked.val,
              score: 200 + (picked.hasCurrencyMark ? 30 : 0) + (idx > lines.length * 0.35 ? 10 : 0),
              tag: '合計'
            });
          } else if (idx + 1 < lines.length && !EXCLUDE_LINE_RE.test(lines[idx + 1].replace(/\s+/g, ''))) {
            // Fallback only if the right side was empty and next line has a standalone price
            const nextAmts = parseAmountsInSegment(lines[idx + 1]);
            if (nextAmts.length === 1) {
              tier1Totals.push({
                val: nextAmts[0].val,
                score: 170 + (nextAmts[0].hasCurrencyMark ? 20 : 0),
                tag: '合計'
              });
            }
          }
        } else {
          // Tier 2: Secondary payment/subtotal lines (only right side of keyword)
          const secMatch = line.match(SECONDARY_TOTAL_RE);
          if (secMatch) {
            const rightSide = line.slice(secMatch.index + secMatch[0].length);
            const rightAmounts = parseAmountsInSegment(rightSide);
            if (rightAmounts.length > 0) {
              const picked = rightAmounts[rightAmounts.length - 1];
              const isSub = /小計/.test(secMatch[0]);
              tier2Totals.push({
                val: picked.val,
                score: (isSub ? 95 : 105) + (picked.hasCurrencyMark ? 20 : 0),
                tag: isSub ? '小計' : '支払'
              });
            }
          }
        }
      }

      // Extract clean Japanese product items (left name + right price)
      if (!ITEM_EXCLUDE_RE.test(compact) && idx >= 1) {
        const lineAmts = parseAmountsInSegment(line);
        if (lineAmts.length > 0) {
          const priceObj = lineAmts[lineAmts.length - 1];
          // Must have currency mark OR be clearly on the right half of the line
          const leftPart = line.slice(0, Math.max(0, priceObj.index));
          const cleanedName = cleanProductName(leftPart);
          if (cleanedName && priceObj.val >= 20 && priceObj.val <= 50000) {
            itemEntries.push({ name: cleanedName, price: priceObj.val });
          }
        }
      }
    });

    // Cross-check with item sum if we detected >= 2 items
    const itemSum = itemEntries.reduce((s, it) => s + it.price, 0);
    const applyItemSumBonus = (list) => {
      if (itemEntries.length < 2 || itemSum <= 0) return;
      list.forEach((c) => {
        if (
          c.val === itemSum ||
          Math.abs(c.val - Math.round(itemSum * 1.08)) <= 4 ||
          Math.abs(c.val - Math.round(itemSum * 1.1)) <= 4
        ) {
          c.score += 35;
        }
      });
    };
    applyItemSumBonus(tier1Totals);
    applyItemSumBonus(tier2Totals);

    // Strictly prioritize Tier 1 ("合計" right-side numbers) -> then Tier 2 -> then item sum
    // Never pollute the top selection with unrelated random numbers!
    const combined = [...tier1Totals, ...tier2Totals];
    if (combined.length === 0 && itemSum > 0) {
      combined.push({ val: itemSum, score: 60, tag: '明細計' });
    }

    const bestByVal = new Map();
    combined.forEach((c) => {
      const prev = bestByVal.get(c.val);
      if (!prev || c.score > prev.score) bestByVal.set(c.val, c);
    });

    const ranked = Array.from(bestByVal.values()).sort((a, b) =>
      b.score !== a.score ? b.score - a.score : b.val - a.val
    );

    return {
      bestAmount: ranked[0]?.val || null,
      amountCandidates: ranked.slice(0, 4).map((c) => ({ val: c.val, tag: c.tag })),
      itemNames: itemEntries.map((it) => it.name).slice(0, 4)
    };
  }

  function guessStoreAndCategory(fullText, itemNames, categories) {
    const availableIds = new Set(categories.map((c) => c.id));
    const fallbackCatId = availableIds.has('other') ? 'other' : categories[0]?.id || 'other';
    const compactText = compactJapaneseSpaces(fullText);

    let storeName = '';
    let matchedCatId = null;

    for (const entry of STORE_DICTIONARY) {
      if (entry.pattern.test(compactText)) {
        storeName = entry.name;
        if (availableIds.has(entry.categoryId)) {
          matchedCatId = entry.categoryId;
        }
        break;
      }
    }

    if (!matchedCatId) {
      let bestCat = null;
      let bestScore = 0;
      for (const [catId, words] of Object.entries(CATEGORY_KEYWORDS)) {
        if (!availableIds.has(catId)) continue;
        let score = 0;
        for (const w of words) {
          if (compactText.includes(w)) score += 1;
        }
        if (score > bestScore) {
          bestScore = score;
          bestCat = catId;
        }
      }
      matchedCatId = bestCat || fallbackCatId;
    }

    if (!storeName) {
      const lines = compactText
        .split(/\r?\n/)
        .map((l) => l.trim())
        .filter((l) => l.length >= 2 && l.length <= 24);

      const skipPattern = /^(領収|レシート|お買い上げ|お買上|毎度|いらっしゃい|ありがとう|tel|電話|〒|\d{2,4}[-\/\.]|登録番号|責任者|レジ|担当|ご来店)/i;
      const topCandidate = lines.slice(0, 6).find((l) => {
        if (skipPattern.test(l)) return false;
        const jpCount = (l.match(/[\u3040-\u30FF\u4E00-\u9FFF]/g) || []).length;
        return jpCount >= 2;
      });
      storeName = topCandidate || '';
    }

    const titleCandidates = [];
    const itemSummary = itemNames.length > 0
      ? itemNames.slice(0, 2).join('・') + (itemNames.length > 2 ? ' 他' : '')
      : '';

    if (storeName && itemSummary) {
      titleCandidates.push(`${storeName}（${itemSummary}）`);
    }
    if (itemSummary) {
      titleCandidates.push(itemSummary);
    }
    if (storeName) {
      titleCandidates.push(storeName);
    }
    if (titleCandidates.length === 0) {
      titleCandidates.push('レシートのお買い物');
    }

    const uniqueTitles = Array.from(new Set(titleCandidates)).map((t) => t.slice(0, 42));

    return {
      title: uniqueTitles[0],
      titleCandidates: uniqueTitles.slice(0, 3),
      categoryId: matchedCatId
    };
  }

  function parseJapaneseReceiptFromTesseract(data, categories) {
    const reconstructedLines = reconstructLinesFromTesseractData(data);
    const joinedText = repairCommonOcrGlitches(reconstructedLines.join('\n'));
    const date = extractDateFromText(joinedText);
    const { bestAmount, amountCandidates, itemNames } = extractAmountsAndItems(reconstructedLines);
    const { title, titleCandidates, categoryId } = guessStoreAndCategory(joinedText, itemNames, categories);

    return {
      date,
      amount: bestAmount,
      amountCandidates,
      title,
      titleCandidates,
      categoryId,
      rawText: compactJapaneseSpaces(joinedText).trim(),
      engine: 'ocr'
    };
  }

  function parseJapaneseReceiptText(rawText, categories) {
    const lines = String(rawText || '').split(/\r?\n/).filter(Boolean);
    return parseJapaneseReceiptFromTesseract({ text: rawText, words: [] }, categories);
  }

  // Gentle grayscale illumination normalization + auto-crop dark desk borders
  // Preserves Japanese kana/kanji stroke gradations instead of harsh thresholding!
  function preprocessImageForOcr(file) {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onerror = () => reject(new Error('画像の読み込みに失敗しました'));
      reader.onload = () => {
        const img = new Image();
        img.onerror = () => reject(new Error('画像を開けませんでした'));
        img.onload = () => {
          // 1) Clean JPEG for Gemini AI mode (max 1600px)
          const aiMax = 1600;
          let aiW = img.width;
          let aiH = img.height;
          if (aiW > aiMax || aiH > aiMax) {
            const r = Math.min(aiMax / aiW, aiMax / aiH);
            aiW = Math.round(aiW * r);
            aiH = Math.round(aiH * r);
          }
          const aiCanvas = document.createElement('canvas');
          aiCanvas.width = aiW;
          aiCanvas.height = aiH;
          aiCanvas.getContext('2d').drawImage(img, 0, 0, aiW, aiH);
          const aiBase64 = aiCanvas.toDataURL('image/jpeg', 0.88).split(',')[1];

          // 2) Auto-detect bright receipt region to crop dark desk margins (if significant)
          const probeW = Math.min(320, img.width);
          const probeH = Math.round((img.height / img.width) * probeW);
          const probeCanvas = document.createElement('canvas');
          probeCanvas.width = probeW;
          probeCanvas.height = probeH;
          const pCtx = probeCanvas.getContext('2d', { willReadFrequently: true });
          pCtx.drawImage(img, 0, 0, probeW, probeH);
          const pData = pCtx.getImageData(0, 0, probeW, probeH).data;

          // Compute mean brightness per column to detect dark desk left/right margins
          const colMean = new Float32Array(probeW);
          for (let x = 0; x < probeW; x++) {
            let sum = 0;
            for (let y = 0; y < probeH; y++) {
              const idx = (y * probeW + x) * 4;
              sum += 0.299 * pData[idx] + 0.587 * pData[idx + 1] + 0.114 * pData[idx + 2];
            }
            colMean[x] = sum / probeH;
          }
          const centerStart = Math.floor(probeW * 0.35);
          const centerEnd = Math.ceil(probeW * 0.65);
          let centerAvg = 0;
          for (let x = centerStart; x < centerEnd; x++) centerAvg += colMean[x];
          centerAvg /= Math.max(1, centerEnd - centerStart);

          let cropLeft = 0;
          let cropRight = probeW - 1;
          const darkThreshold = centerAvg * 0.72;
          while (cropLeft < probeW * 0.28 && colMean[cropLeft] < darkThreshold) cropLeft++;
          while (cropRight > probeW * 0.72 && colMean[cropRight] < darkThreshold) cropRight--;

          const sx = Math.floor((cropLeft / probeW) * img.width);
          const sw = Math.max(Math.floor(img.width * 0.4), Math.ceil(((cropRight - cropLeft + 1) / probeW) * img.width));

          // 3) Scale cropped receipt to crisp resolution for Japanese LSTM OCR
          let ocrW = sw;
          let ocrH = img.height;
          const maxSide = 1800;
          const minTargetWidth = 1100;
          if (ocrW > maxSide || ocrH > maxSide) {
            const r = Math.min(maxSide / ocrW, maxSide / ocrH);
            ocrW = Math.round(ocrW * r);
            ocrH = Math.round(ocrH * r);
          } else if (ocrW < minTargetWidth && ocrH < maxSide) {
            const r = Math.min(minTargetWidth / ocrW, maxSide / ocrH, 2.2);
            ocrW = Math.round(ocrW * r);
            ocrH = Math.round(ocrH * r);
          }

          const canvas = document.createElement('canvas');
          canvas.width = ocrW;
          canvas.height = ocrH;
          const ctx = canvas.getContext('2d', { willReadFrequently: true });
          ctx.drawImage(img, sx, 0, sw, img.height, 0, 0, ocrW, ocrH);

          // Illumination normalization (removes shadows without destroying thin Japanese strokes)
          const bgW = Math.max(14, Math.round(ocrW / 32));
          const bgH = Math.max(14, Math.round(ocrH / 32));
          const smallCanvas = document.createElement('canvas');
          smallCanvas.width = bgW;
          smallCanvas.height = bgH;
          smallCanvas.getContext('2d').drawImage(canvas, 0, 0, bgW, bgH);

          const bgCanvas = document.createElement('canvas');
          bgCanvas.width = ocrW;
          bgCanvas.height = ocrH;
          const bgCtx = bgCanvas.getContext('2d', { willReadFrequently: true });
          bgCtx.imageSmoothingEnabled = true;
          bgCtx.imageSmoothingQuality = 'high';
          bgCtx.drawImage(smallCanvas, 0, 0, ocrW, ocrH);

          const srcData = ctx.getImageData(0, 0, ocrW, ocrH);
          const bgData = bgCtx.getImageData(0, 0, ocrW, ocrH);
          const d = srcData.data;
          const b = bgData.data;

          for (let i = 0; i < d.length; i += 4) {
            const gray = 0.299 * d[i] + 0.587 * d[i + 1] + 0.114 * d[i + 2];
            const bgGray = Math.max(35, 0.299 * b[i] + 0.587 * b[i + 1] + 0.114 * b[i + 2]);
            // Preserve grayscale anti-aliasing for fine Japanese strokes
            let norm = (gray / bgGray) * 242;
            norm = Math.max(0, Math.min(255, (norm - 195) * 1.65 + 205));
            d[i] = norm;
            d[i + 1] = norm;
            d[i + 2] = norm;
          }
          ctx.putImageData(srcData, 0, 0);

          resolve({
            processedDataUrl: canvas.toDataURL('image/png'),
            aiBase64,
            aiMimeType: 'image/jpeg'
          });
        };
        img.src = reader.result;
      };
      reader.readAsDataURL(file);
    });
  }

  // ==================== Gemini AI Engine (Dynamic Model Discovery + Reliable Parsing) ====================
  function extractJsonObject(text) {
    const cleaned = String(text || '').replace(/```json|```/gi, '').trim();
    const first = cleaned.indexOf('{');
    const last = cleaned.lastIndexOf('}');
    if (first >= 0 && last > first) {
      return JSON.parse(cleaned.slice(first, last + 1));
    }
    return JSON.parse(cleaned);
  }

  function formatGeminiErrorReason(status, bodyText) {
    const low = String(bodyText || '').toLowerCase();
    if (status === 400 && (low.includes('api_key_invalid') || low.includes('api key not valid'))) {
      return 'APIキーが正しくありません（コピー漏れがないか確認してください）';
    }
    if (status === 403) {
      return 'APIキーの権限がありません（Google AI Studioで有効なキーか確認してください）';
    }
    if (status === 429) {
      return '無料枠の回数上限に達しています（少し待ってから再試行してください）';
    }
    if (status === 404) {
      return '利用可能なAIモデルが見つかりませんでした';
    }
    return `通信エラー (${status || 'network'})`;
  }

  async function discoverAvailableFlashModels(apiKey) {
    const url = `https://generativelanguage.googleapis.com/v1beta/models?key=${encodeURIComponent(apiKey)}`;
    const res = await fetch(url);
    if (!res.ok) {
      const body = await res.text().catch(() => '');
      throw new Error(formatGeminiErrorReason(res.status, body));
    }
    const json = await res.json();
    const models = Array.isArray(json?.models) ? json.models : [];
    const usable = models
      .filter((m) => Array.isArray(m.supportedGenerationMethods) && m.supportedGenerationMethods.includes('generateContent'))
      .map((m) => String(m.name || '').replace(/^models\//, ''))
      .filter((name) => /^gemini-/i.test(name) && !/embedding|tts|image-generation|veo|robotics|computer-use/i.test(name));

    // Prefer flash models (newest version first), then pro models
    const rank = (name) => {
      let s = 0;
      if (/flash/i.test(name)) s += 100;
      if (/lite/i.test(name)) s -= 5;
      if (/2\.5/.test(name)) s += 30;
      else if (/3(\.|-|$)/.test(name)) s += 35;
      else if (/2\.0/.test(name)) s += 20;
      else if (/1\.5/.test(name)) s += 10;
      if (/latest/.test(name)) s += 15;
      if (/exp|preview/.test(name)) s -= 8;
      return s;
    };

    usable.sort((a, b) => rank(b) - rank(a));
    return usable;
  }

  async function callGeminiModel(modelName, base64Data, mimeType, apiKey, categories) {
    const catListText = categories.map((c) => `${c.id}:${c.name}`).join(', ');
    const prompt = `あなたは日本のレシートを正確に読み取る家計簿アシスタントです。
画像から以下を読み取り、JSONオブジェクトのみを返してください（説明文やマークダウン不要）。
注意：
- amountは必ず「合計」「お買上合計」「税込合計」などの横に書かれた最終支払合計の整数にしてください（お預り・お釣り・ポイント・電話番号・バーコード番号は絶対に入れないでください）。
- itemsSummaryはレシートに書かれた実際の購入商品名を日本語でわかりやすく2〜3個にまとめてください（例：おにぎり・カフェラテ・メロンパン）。
{
  "date": "YYYY-MM-DD形式の購入日（読み取れなければnull）",
  "amount": 合計金額の整数（読み取れなければnull）,
  "store": "お店の名前（例：セブン-イレブン、イオンなど。不明なら空文字）",
  "itemsSummary": "主な購入商品名（例：おにぎり・カフェラテ他。不明なら空文字）",
  "categoryId": "次の中から最も適切なIDを1つ選択: [${catListText}]"
}`;

    const endpoint = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(modelName)}:generateContent?key=${encodeURIComponent(apiKey)}`;

    const payload = {
      contents: [
        {
          parts: [
            { text: prompt },
            { inlineData: { mimeType, data: base64Data } }
          ]
        }
      ],
      generationConfig: {
        temperature: 0.1
      }
    };

    const res = await fetch(endpoint, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload)
    });

    if (!res.ok) {
      const errBody = await res.text().catch(() => '');
      const err = new Error(formatGeminiErrorReason(res.status, errBody));
      err.status = res.status;
      throw err;
    }

    const json = await res.json();
    const text = json?.candidates?.[0]?.content?.parts?.map((p) => p.text || '').join('\n') || '';
    const parsed = extractJsonObject(text);

    const validCat = categories.some((c) => c.id === parsed.categoryId)
      ? parsed.categoryId
      : (categories.find((c) => c.id === 'other')?.id || categories[0]?.id);

    const store = String(parsed.store || '').trim();
    const itemsSummary = String(parsed.itemsSummary || '').trim();
    const titleCandidates = [];
    if (store && itemsSummary) titleCandidates.push(`${store}（${itemsSummary}）`);
    if (itemsSummary) titleCandidates.push(itemsSummary);
    if (store) titleCandidates.push(store);
    if (titleCandidates.length === 0) titleCandidates.push('レシートのお買い物');

    const amount = Number(parsed.amount) > 0 ? Math.round(Number(parsed.amount)) : null;

    return {
      date: typeof parsed.date === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(parsed.date) ? parsed.date : null,
      amount,
      amountCandidates: amount ? [{ val: amount, tag: 'AI合計' }] : [],
      title: titleCandidates[0].slice(0, 42),
      titleCandidates: Array.from(new Set(titleCandidates)).slice(0, 3).map((t) => t.slice(0, 42)),
      categoryId: validCat,
      rawText: [
        `使用AIモデル: ${modelName}`,
        store && `お店: ${store}`,
        itemsSummary && `商品: ${itemsSummary}`
      ].filter(Boolean).join('\n'),
      engine: 'gemini',
      modelUsed: modelName
    };
  }

  async function analyzeWithGemini(base64Data, mimeType, apiKey, categories) {
    const cleanKey = apiKey.trim();
    const defaultCandidates = [
      ...(cachedGeminiModel ? [cachedGeminiModel] : []),
      'gemini-2.5-flash',
      'gemini-2.5-flash-lite',
      'gemini-2.0-flash',
      'gemini-flash-latest'
    ];
    const tried = new Set();
    let lastError = null;

    const tryList = async (modelList) => {
      for (const model of modelList) {
        if (!model || tried.has(model)) continue;
        tried.add(model);
        try {
          const result = await callGeminiModel(model, base64Data, mimeType, cleanKey, categories);
          cachedGeminiModel = model;
          return result;
        } catch (err) {
          lastError = err;
          console.warn(`Gemini model ${model} failed:`, err);
          // Invalid API key or permission error won't be fixed by trying other models
          if (err.status === 400 || err.status === 401 || err.status === 403) {
            throw err;
          }
        }
      }
      return null;
    };

    const firstPass = await tryList(defaultCandidates);
    if (firstPass) return firstPass;

    // Dynamically discover models available to this API key
    const discovered = await discoverAvailableFlashModels(cleanKey);
    const secondPass = await tryList(discovered.slice(0, 4));
    if (secondPass) return secondPass;

    throw lastError || new Error('Gemini APIへの接続に失敗しました');
  }

  async function testGeminiApiKey(apiKey) {
    const cleanKey = String(apiKey || '').trim();
    if (!cleanKey) {
      return { ok: false, message: 'APIキーが空です' };
    }
    try {
      const models = await discoverAvailableFlashModels(cleanKey);
      if (models.length === 0) {
        return { ok: false, message: '利用可能なGeminiモデルが見つかりませんでした' };
      }
      cachedGeminiModel = models[0];
      return { ok: true, model: models[0], message: `接続OK！（使用モデル: ${models[0]}）` };
    } catch (err) {
      return { ok: false, message: err.message || '接続に失敗しました' };
    }
  }

  async function getOcrWorker() {
    if (!cachedWorkerPromise) {
      cachedWorkerPromise = (async () => {
        const worker = await window.Tesseract.createWorker('jpn+eng', 1, {
          logger: (m) => {
            if (typeof window.__chokinbakoOcrProgress === 'function') {
              window.__chokinbakoOcrProgress(m);
            }
          }
        });
        await worker.setParameters({
          tessedit_pageseg_mode: '6',
          preserve_interword_spaces: '1'
        });
        return worker;
      })().catch((err) => {
        cachedWorkerPromise = null;
        throw err;
      });
    }
    return cachedWorkerPromise;
  }

  async function analyzeReceiptImage(file, categories, apiKey, onProgress) {
    const report = (label, pct) => {
      if (typeof onProgress === 'function') onProgress(label, pct);
    };

    report('🐷 レシート画像を整えています...', 14);
    const { processedDataUrl, aiBase64, aiMimeType } = await preprocessImageForOcr(file);

    let aiFallbackReason = '';
    const trimmedKey = String(apiKey || '').trim();

    if (trimmedKey.length > 0) {
      try {
        report('✨ Gemini AIがレシートを読み取り中...', 55);
        const aiResult = await analyzeWithGemini(aiBase64, aiMimeType, trimmedKey, categories);
        report('🎉 AI読み取り完了！', 100);
        return aiResult;
      } catch (err) {
        console.warn('Gemini receipt fallback to OCR:', err);
        aiFallbackReason = err.message || 'AI接続エラー';
        report('🔄 AI接続に失敗したため標準OCRで読み取り中...', 25);
      }
    }

    if (typeof window.Tesseract === 'undefined') {
      throw new Error('OCRライブラリを読み込めませんでした。インターネット接続を確認してください。');
    }

    window.__chokinbakoOcrProgress = (m) => {
      if (m.status === 'loading tesseract core' || m.status === 'loading language traineddata' || m.status === 'initializing api') {
        report('📖 日本語辞書を準備中（初回のみ少し待ちます）...', Math.max(22, Math.round((m.progress || 0) * 52)));
      } else if (m.status === 'recognizing text') {
        report('🔍 レシートの合計と商品名を解析中...', Math.max(55, Math.round(55 + (m.progress || 0) * 40)));
      }
    };

    try {
      const worker = await getOcrWorker();
      const result = await worker.recognize(processedDataUrl);
      report('🪙 合計の横の金額と商品名を整理中...', 97);
      const parsed = parseJapaneseReceiptFromTesseract(result?.data || {}, categories);
      if (aiFallbackReason) {
        parsed.aiFallbackReason = aiFallbackReason;
      }
      report('🎉 読み取り完了！', 100);
      return parsed;
    } finally {
      window.__chokinbakoOcrProgress = null;
    }
  }

  window.Chokinbako.Receipt = {
    analyzeReceiptImage,
    parseJapaneseReceiptText,
    testGeminiApiKey
  };
})();
