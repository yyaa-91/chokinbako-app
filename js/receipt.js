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
    food: ['弁当', 'おにぎり', 'パン', 'カフェ', 'コーヒー', 'ラテ', '茶', '水', '牛乳', '肉', '野菜', '果物', '菓子', 'チョコ', 'アイス', 'ラーメン', 'うどん', 'そば', '寿司', '定食', 'ランチ', 'ディナー', '食品', '食料品', '軽減税率', '8%', 'レストラン', 'ベーカリー', 'スイーツ', 'サラダ', 'サンド', 'ドリンク', 'ジュース', 'ビール', '惣菜', 'バナナ', 'たまご', '卵', '豆腐', '納豆', '米', 'パスタ'],
    play: ['映画', 'チケット', 'カラオケ', 'ゲーム', 'アミューズ', 'ボウリング', 'テーマパーク', '入場', 'ライブ', 'コンサート', 'ガチャ', 'ぬいぐるみ', '遊園地', 'レジャー', 'プリクラ', '観覧', '推し'],
    study: ['書籍', '本', '参考書', '問題集', '辞書', 'ノート', 'ペン', 'シャープ', '消しゴム', 'ファイル', '文具', '教材', '講座', '模試', '検定', '受験', 'コピー', 'ルーズリーフ', '蛍光', '付箋'],
    daily: ['洗剤', 'ティッシュ', 'トイレット', 'シャンプー', 'リンス', '石鹸', '歯ブラシ', '歯みがき', 'マスク', '薬', 'ビタミン', '絆創膏', 'タオル', '日用品', 'ゴミ袋', '電池', '柔軟剤', 'ボディソープ', 'ラップ', 'スポンジ'],
    fashion: ['トップス', 'シャツ', 'パンツ', 'スカート', 'ワンピース', '靴', 'バッグ', 'アクセ', 'ピアス', 'コスメ', 'リップ', '化粧', 'ネイル', '美容', 'ソックス', '靴下', 'ヘア', 'ファンデ', 'マスカラ'],
    transport: ['乗車', '切符', '運賃', 'チャージ', '駐車', 'パーキング', 'ガソリン', '高速', 'タクシー', '電車', 'バス']
  };

  let cachedWorkerPromise = null;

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
    // Common Japanese receipt OCR misreads
    t = t
      .replace(/合\s*言\s*十|合\s*汁|台\s*計|合\s*計/g, '合計')
      .replace(/小\s*汁|小\s*計/g, '小計')
      .replace(/お\s*預\s*り|お\s*預\s*か\s*り/g, 'お預り')
      .replace(/お\s*釣\s*り|釣\s*銭/g, 'お釣り')
      .replace(/現\s*計/g, '現計')
      .replace(/税\s*込/g, '税込')
      .replace(/軽\s*減/g, '軽減')
      // Currency glyph misreads right before digits (e.g. "半1,280", "羊780", "Y780")
      .replace(/(?:^|[\s(])(?:半|羊|夫|キ|Y|￥|\\)\s*(\d{1,3}(?:[,\.\s]\d{3})+|\d{2,6})/g, ' ¥$1')
      // Fix thousands separator misread as dot or space: "1.280" or "¥1 280" -> "1,280"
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

    // 1. YYYY/MM/DD or YYYY年MM月DD日 or YYYY-MM-DD or YYYY.MM.DD
    const fullMatch = normalizedText.match(/(20\d{2})\s*[年\/\-\.]\s*(\d{1,2})\s*[月\/\-\.]\s*(\d{1,2})\s*日?/);
    if (fullMatch) {
      const y = Number(fullMatch[1]);
      const m = Number(fullMatch[2]);
      const d = Number(fullMatch[3]);
      if (y >= 2018 && y <= maxYear && m >= 1 && m <= 12 && d >= 1 && d <= 31) {
        return `${y}-${pad2(m)}-${pad2(d)}`;
      }
    }

    // 2. Reiwa format: R8.12.23 or 令和8年12月23日
    const reiwaMatch = normalizedText.match(/(?:令和|R)\s*(\d{1,2})\s*[年\/\-\.]\s*(\d{1,2})\s*[月\/\-\.]\s*(\d{1,2})/);
    if (reiwaMatch) {
      const y = 2018 + Number(reiwaMatch[1]);
      const m = Number(reiwaMatch[2]);
      const d = Number(reiwaMatch[3]);
      if (y >= 2019 && y <= maxYear && m >= 1 && m <= 12 && d >= 1 && d <= 31) {
        return `${y}-${pad2(m)}-${pad2(d)}`;
      }
    }

    // 3. Short year: 26/12/23 or 26年12月23日
    const shortMatch = normalizedText.match(/(?:^|\D)(2\d)\s*[年\/\-\.]\s*(\d{1,2})\s*[月\/\-\.]\s*(\d{1,2})(?:\D|$)/);
    if (shortMatch) {
      const y = 2000 + Number(shortMatch[1]);
      const m = Number(shortMatch[2]);
      const d = Number(shortMatch[3]);
      if (y >= 2020 && y <= maxYear && m >= 1 && m <= 12 && d >= 1 && d <= 31) {
        return `${y}-${pad2(m)}-${pad2(d)}`;
      }
    }

    // 4. Month/Day only with time nearby: "12月23日 14:20" or "12/23(水)"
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

  function parseAmountsInLine(line) {
    const cleaned = line
      .replace(/20\d{2}[年\/\-\.]\d{1,2}[月\/\-\.]\d{1,2}日?/g, ' ')
      .replace(/\d{1,2}:\d{2}(?::\d{2})?/g, ' ')
      .replace(/0\d{1,4}[-\s]\d{1,4}[-\s]\d{3,4}/g, ' ')
      .replace(/T\d{10,}/gi, ' ')
      .replace(/\d{1,2}\s*%/g, ' ')
      .replace(/\d+\s*[点個本枚]/g, ' ');

    const results = [];
    const regex = /(?:[¥\\*※]\s*)?(\d{1,3}(?:,\d{3})+|\d{2,6})(?:\s*円)?/g;
    let match;
    while ((match = regex.exec(cleaned)) !== null) {
      const rawNum = match[1].replace(/,/g, '');
      const val = Number(rawNum);
      if (val >= 10 && val <= 500000) {
        const hasCurrencyMark = /[¥\\円*※]/.test(match[0]) || match[1].includes(',');
        results.push({ val, hasCurrencyMark, index: match.index });
      }
    }
    return results;
  }

  function extractAmountsAndItems(normalizedText) {
    const lines = normalizedText
      .split(/\r?\n/)
      .map((l) => compactJapaneseSpaces(l).trim())
      .filter(Boolean);

    const POSITIVE_STRONG = /(合計|ご合計|お買上|お買い上げ|領収金額|請求|税込合計|total|総計|お支払)/i;
    const POSITIVE_MED = /(現計|クレジット|paypay|id|quicpay|電子マネー|交通系|suica|pasmo|バーコード|コード決済|小計|税込|支払)/i;
    const NEGATIVE = /(お預|預り|預かり|お釣|釣銭|つり銭|ポイント|残高|tel|電話|fax|登録番号|no\.|番号|会員|消費税|内税|外税|対象|点数|個数|値引|割引|クーポン|〒)/i;
    const ITEM_EXCLUDE = /(合計|小計|税込|税抜|内税|外税|消費税|お預|預り|お釣|釣銭|現計|クレジット|paypay|電子マネー|交通系|ポイント|領収|レシート|お買い上げ|お買上|対象|軽減|登録番号|電話|tel|〒|毎度|ありがとう|担当|レジ|値引|割引|点数|個数)/i;

    const amountCandidates = [];
    const itemNames = [];
    const itemPrices = [];

    lines.forEach((line, idx) => {
      const compact = line.replace(/\s+/g, '');
      const isStrong = POSITIVE_STRONG.test(compact);
      const isMed = POSITIVE_MED.test(compact);
      const isNeg = NEGATIVE.test(compact);

      const amounts = parseAmountsInLine(line);
      amounts.forEach(({ val, hasCurrencyMark }) => {
        let score = 0;
        let tag = '';
        if (isStrong) {
          score += 65;
          tag = '合計';
        } else if (isMed) {
          score += 32;
          tag = /小計/.test(compact) ? '小計' : '支払';
        }
        if (hasCurrencyMark) score += 20;
        if (isNeg) score -= 60;
        if (idx > lines.length * 0.35) score += 8;
        amountCandidates.push({ val, score, tag, line });
      });

      // Handle keyword on one line and amount on next line
      if (isStrong && amounts.length === 0 && idx + 1 < lines.length) {
        const nextAmounts = parseAmountsInLine(lines[idx + 1]);
        nextAmounts.forEach(({ val, hasCurrencyMark }) => {
          amountCandidates.push({
            val,
            score: 60 + (hasCurrencyMark ? 16 : 0),
            tag: '合計',
            line: lines[idx + 1]
          });
        });
      }

      // Extract potential purchased item lines (text + right-side price)
      if (!ITEM_EXCLUDE.test(compact) && amounts.length > 0 && idx >= 1) {
        const priceObj = amounts[amounts.length - 1];
        const leftPart = line
          .slice(0, Math.max(0, priceObj.index))
          .replace(/[¥\\*※軽8%10%\d,\-\.\/:]+$/g, '')
          .replace(/^[\*※・\-\s\d]+/, '')
          .trim();

        const jpMatches = leftPart.match(/[一-龥ぁ-んァ-ヶーa-zA-Z]/g) || [];
        if (leftPart.length >= 2 && leftPart.length <= 24 && jpMatches.length >= 2 && priceObj.val <= 100000) {
          itemNames.push(leftPart);
          itemPrices.push(priceObj.val);
        }
      }
    });

    // Cross-check bonus: if itemPrices sum matches a candidate closely (within tax or exact)
    if (itemPrices.length >= 2) {
      const itemSum = itemPrices.reduce((a, b) => a + b, 0);
      amountCandidates.forEach((c) => {
        if (c.val === itemSum || Math.abs(c.val - Math.round(itemSum * 1.08)) <= 3 || Math.abs(c.val - Math.round(itemSum * 1.1)) <= 3) {
          c.score += 25;
        }
      });
    }

    // Deduplicate candidates keeping highest score per amount
    const bestByVal = new Map();
    amountCandidates.forEach((c) => {
      if (c.score < 0) return;
      const prev = bestByVal.get(c.val);
      if (!prev || c.score > prev.score) {
        bestByVal.set(c.val, c);
      }
    });

    const ranked = Array.from(bestByVal.values()).sort((a, b) =>
      b.score !== a.score ? b.score - a.score : b.val - a.val
    );

    return {
      bestAmount: ranked[0]?.val || null,
      amountCandidates: ranked.slice(0, 4).map((c) => ({ val: c.val, tag: c.tag })),
      itemNames: itemNames.slice(0, 4)
    };
  }

  function guessStoreAndCategory(normalizedText, itemNames, categories) {
    const availableIds = new Set(categories.map((c) => c.id));
    const fallbackCatId = availableIds.has('other') ? 'other' : categories[0]?.id || 'other';
    const compactText = compactJapaneseSpaces(normalizedText);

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

      const skipPattern = /^(領収|レシート|お買い上げ|毎度|いらっしゃい|ありがとう|tel|電話|〒|\d{2,4}[-\/\.]|登録番号|責任者|レジ|担当|ご来店)/i;
      const topCandidate = lines.slice(0, 6).find((l) => !skipPattern.test(l) && !/^[\d\s¥,\\*.\-:]+$/.test(l));
      storeName = topCandidate || '';
    }

    // Build clean title candidates
    const titleCandidates = [];
    const itemSummary = itemNames.length > 0
      ? itemNames.slice(0, 2).join('・') + (itemNames.length > 2 ? ' 他' : '')
      : '';

    if (storeName && itemSummary) {
      titleCandidates.push(`${storeName}（${itemSummary}）`);
    }
    if (storeName) {
      titleCandidates.push(storeName);
    }
    if (itemSummary) {
      titleCandidates.push(itemSummary);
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

  function parseJapaneseReceiptText(rawText, categories) {
    const repaired = repairCommonOcrGlitches(rawText);
    const date = extractDateFromText(repaired);
    const { bestAmount, amountCandidates, itemNames } = extractAmountsAndItems(repaired);
    const { title, titleCandidates, categoryId } = guessStoreAndCategory(repaired, itemNames, categories);

    return {
      date,
      amount: bestAmount,
      amountCandidates,
      title,
      titleCandidates,
      categoryId,
      rawText: compactJapaneseSpaces(repaired).trim(),
      engine: 'ocr'
    };
  }

  function preprocessImageForOcr(file) {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onerror = () => reject(new Error('画像の読み込みに失敗しました'));
      reader.onload = () => {
        const img = new Image();
        img.onerror = () => reject(new Error('画像を開けませんでした'));
        img.onload = () => {
          // 1) Prepare clean compressed JPEG for Gemini AI mode (max 1600px)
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
          const aiCtx = aiCanvas.getContext('2d');
          aiCtx.drawImage(img, 0, 0, aiW, aiH);
          const aiJpegUrl = aiCanvas.toDataURL('image/jpeg', 0.86);
          const aiBase64 = aiJpegUrl.split(',')[1];

          // 2) Prepare high-clarity normalized image for Tesseract OCR
          // Target width ~1400-1800px so small thermal receipt text is crisp
          let ocrW = img.width;
          let ocrH = img.height;
          const maxSide = 1800;
          const minTargetWidth = 1000;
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
          ctx.drawImage(img, 0, 0, ocrW, ocrH);

          // Estimate local background illumination via downscaled blur canvas
          // This removes shadows, dim lighting, and uneven color temperature!
          const bgW = Math.max(16, Math.round(ocrW / 28));
          const bgH = Math.max(16, Math.round(ocrH / 28));
          const smallCanvas = document.createElement('canvas');
          smallCanvas.width = bgW;
          smallCanvas.height = bgH;
          const sCtx = smallCanvas.getContext('2d');
          sCtx.drawImage(canvas, 0, 0, bgW, bgH);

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

          // Illumination division + soft thresholding to keep paper pure white & ink crisp black
          for (let i = 0; i < d.length; i += 4) {
            const gray = 0.299 * d[i] + 0.587 * d[i + 1] + 0.114 * d[i + 2];
            const bgGray = Math.max(40, 0.299 * b[i] + 0.587 * b[i + 1] + 0.114 * b[i + 2]);
            let norm = (gray / bgGray) * 245;

            // Soft S-curve: clean up paper noise (>215 -> 255) and deepen ink (<185)
            if (norm > 218) {
              norm = 255;
            } else if (norm < 120) {
              norm = Math.max(0, norm * 0.65);
            } else {
              norm = Math.max(0, Math.min(255, (norm - 175) * 2.2 + 165));
            }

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

  async function callGeminiModel(modelName, base64Data, mimeType, apiKey, categories) {
    const catListText = categories.map((c) => `${c.id}:${c.name}`).join(', ');
    const prompt = `あなたは日本のレシートを読み取る家計簿アシスタントです。画像を見て、以下のJSONのみを返してください（マークダウンや説明文は一切不要）。
{
  "date": "YYYY-MM-DD形式の購入日（読み取れなければnull）",
  "amount": 実際に支払った合計金額の整数（お預りやお釣りではなく合計。読み取れなければnull）,
  "store": "お店の名前（例：セブン-イレブン、イオンなど。不明なら空文字）",
  "itemsSummary": "主な購入商品を2〜3個で簡潔に（例：おにぎり・カフェラテ他。不明なら空文字）",
  "categoryId": "次の中から最も適切なIDを1つ選択: [${catListText}]"
}`;

    const endpoint = `https://generativelanguage.googleapis.com/v1beta/models/${modelName}:generateContent?key=${encodeURIComponent(apiKey)}`;
    const res = await fetch(endpoint, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        contents: [
          {
            parts: [
              { text: prompt },
              { inline_data: { mime_type: mimeType, data: base64Data } }
            ]
          }
        ],
        generationConfig: {
          responseMimeType: 'application/json',
          temperature: 0.1
        }
      })
    });

    if (!res.ok) {
      const errText = await res.text().catch(() => '');
      throw new Error(`Gemini ${modelName} (${res.status}): ${errText.slice(0, 120)}`);
    }

    const json = await res.json();
    const text = json?.candidates?.[0]?.content?.parts?.[0]?.text || '';
    const cleaned = text.replace(/```json|```/g, '').trim();
    const parsed = JSON.parse(cleaned);
    const validCat = categories.some((c) => c.id === parsed.categoryId)
      ? parsed.categoryId
      : (categories.find((c) => c.id === 'other')?.id || categories[0]?.id);

    const store = String(parsed.store || '').trim();
    const itemsSummary = String(parsed.itemsSummary || '').trim();
    const titleCandidates = [];
    if (store && itemsSummary) titleCandidates.push(`${store}（${itemsSummary}）`);
    if (store) titleCandidates.push(store);
    if (itemsSummary) titleCandidates.push(itemsSummary);
    if (titleCandidates.length === 0) titleCandidates.push('レシートのお買い物');

    const amount = Number(parsed.amount) > 0 ? Math.round(Number(parsed.amount)) : null;

    return {
      date: typeof parsed.date === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(parsed.date) ? parsed.date : null,
      amount,
      amountCandidates: amount ? [{ val: amount, tag: 'AI合計' }] : [],
      title: titleCandidates[0].slice(0, 42),
      titleCandidates: Array.from(new Set(titleCandidates)).slice(0, 3).map((t) => t.slice(0, 42)),
      categoryId: validCat,
      rawText: [store && `店名: ${store}`, itemsSummary && `内容: ${itemsSummary}`].filter(Boolean).join('\n'),
      engine: 'gemini'
    };
  }

  async function analyzeWithGemini(base64Data, mimeType, apiKey, categories) {
    const models = ['gemini-2.5-flash', 'gemini-2.0-flash', 'gemini-2.5-flash-lite'];
    let lastError = null;
    for (const model of models) {
      try {
        return await callGeminiModel(model, base64Data, mimeType, apiKey, categories);
      } catch (err) {
        lastError = err;
        console.warn(`Gemini model ${model} failed:`, err);
      }
    }
    throw lastError || new Error('Gemini APIへの接続に失敗しました');
  }

  async function getOcrWorker(onProgress) {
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

    report('🐷 レシートの影や明るさを補正中...', 14);
    const { processedDataUrl, aiBase64, aiMimeType } = await preprocessImageForOcr(file);

    // Try Gemini AI mode if API key is configured
    if (apiKey && apiKey.trim().length > 10) {
      try {
        report('✨ AIがレシートを読み取り中...', 55);
        const aiResult = await analyzeWithGemini(aiBase64, aiMimeType, apiKey.trim(), categories);
        report('🎉 AI読み取り完了！', 100);
        return aiResult;
      } catch (err) {
        console.warn('Gemini receipt fallback to OCR:', err);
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
        report('🔍 レシートの文字を解析中...', Math.max(55, Math.round(55 + (m.progress || 0) * 40)));
      }
    };

    try {
      const worker = await getOcrWorker(onProgress);
      const result = await worker.recognize(processedDataUrl);
      report('🪙 金額・日付・内容を整理中...', 97);
      const parsed = parseJapaneseReceiptText(result?.data?.text || '', categories);
      report('🎉 読み取り完了！', 100);
      return parsed;
    } finally {
      window.__chokinbakoOcrProgress = null;
    }
  }

  window.Chokinbako.Receipt = {
    analyzeReceiptImage,
    parseJapaneseReceiptText
  };
})();
