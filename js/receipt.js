(function () {
  window.Chokinbako = window.Chokinbako || {};

  const STORE_DICTIONARY = [
    { pattern: /セブン|7-?eleven|ｾﾌﾞﾝ/i, name: 'セブン-イレブン', categoryId: 'food' },
    { pattern: /ファミリーマート|ファミマ|family\s?mart|ﾌｧﾐﾘｰﾏｰﾄ/i, name: 'ファミリーマート', categoryId: 'food' },
    { pattern: /ローソン|lawson|ﾛｰｿﾝ/i, name: 'ローソン', categoryId: 'food' },
    { pattern: /ミニストップ|ministop/i, name: 'ミニストップ', categoryId: 'food' },
    { pattern: /スターバックス|スタバ|starbucks/i, name: 'スターバックス', categoryId: 'food' },
    { pattern: /ドトール|doutor/i, name: 'ドトールコーヒー', categoryId: 'food' },
    { pattern: /タリーズ|tully/i, name: 'タリーズコーヒー', categoryId: 'food' },
    { pattern: /マクドナルド|マック|mcdonald/i, name: 'マクドナルド', categoryId: 'food' },
    { pattern: /サイゼリヤ|saizeriya/i, name: 'サイゼリヤ', categoryId: 'food' },
    { pattern: /ガスト|すかいらーく/i, name: 'ガスト', categoryId: 'food' },
    { pattern: /すき家|吉野家|松屋/i, name: '牛丼・ごはん', categoryId: 'food' },
    { pattern: /スシロー|くら寿司|はま寿司/i, name: '回転寿司', categoryId: 'food' },
    { pattern: /イオン|aeon|まいばすけっと|ライフ|西友|イトーヨーカドー|業務スーパー|マルエツ|オーケー/i, name: 'スーパーお買い物', categoryId: 'food' },
    { pattern: /マツモトキヨシ|ウエルシア|スギ薬局|ツルハ|ココカラ|サンドラッグ|薬局|ドラッグ/i, name: 'ドラッグストア', categoryId: 'daily' },
    { pattern: /ダイソー|daiso|セリア|seria|キャンドゥ|cando/i, name: '100円ショップ', categoryId: 'daily' },
    { pattern: /無印良品|muji|ニトリ|ロフト|loft|東急ハンズ/i, name: '雑貨・日用品', categoryId: 'daily' },
    { pattern: /紀伊國屋|ジュンク堂|丸善|有隣堂|未来屋|蔦屋|tsutaya|書店|ブックオフ/i, name: '書店・本', categoryId: 'study' },
    { pattern: /文具|伊東屋|世界堂/i, name: '文房具', categoryId: 'study' },
    { pattern: /toho|シネマ|映画|イオンシネマ|映画館/i, name: '映画館', categoryId: 'play' },
    { pattern: /カラオケ|まねきねこ|ビッグエコー|ジャンカラ|ラウンドワン|ゲーム/i, name: '遊び・レジャー', categoryId: 'play' },
    { pattern: /ユニクロ|uniqlo|ジーユー|\bgu\b|zara|しまむら|h&m/i, name: 'ファッション', categoryId: 'fashion' },
    { pattern: /jr|メトロ|地下鉄|私鉄|バス|タクシー|suica|pasmo|icoca/i, name: '交通費', categoryId: 'transport' }
  ];

  const CATEGORY_KEYWORDS = {
    food: ['弁当', 'おにぎり', 'パン', 'カフェ', 'コーヒー', 'ラテ', '茶', '水', '牛乳', '肉', '野菜', '果物', '菓子', 'チョコ', 'アイス', 'ラーメン', 'うどん', 'そば', '寿司', '定食', 'ランチ', 'ディナー', '食品', '食料品', '軽減税率', '8%', '８％', 'カフェ', 'レストラン', 'ベーカリー', 'スイーツ'],
    play: ['映画', 'チケット', 'カラオケ', 'ゲーム', 'アミューズ', 'ボウリング', 'テーマパーク', '入場', 'ライブ', 'コンサート', 'ガチャ', 'ぬいぐるみ', '遊園地', 'レジャー', 'カフェ'],
    study: ['書籍', '本', '参考書', '問題集', '辞書', 'ノート', 'ペン', 'シャープ', '消しゴム', 'ファイル', '文具', '教材', '講座', '模試', '検定', '受験', 'コピー'],
    daily: ['洗剤', 'ティッシュ', 'トイレット', 'シャンプー', 'リンス', '石鹸', '歯ブラシ', '歯みがき', 'マスク', '薬', 'ビタミン', '絆創膏', 'タオル', '日用品', 'ゴミ袋', '電池'],
    fashion: ['トップス', 'シャツ', 'パンツ', 'スカート', 'ワンピース', '靴', 'バッグ', 'アクセ', 'ピアス', 'コスメ', 'リップ', '化粧', 'ネイル', '美容'],
    transport: ['乗車', '切符', '運賃', 'チャージ', '駐車', 'パーキング', 'ガソリン', '高速', 'タクシー', '電車', 'バス']
  };

  function toHalfWidth(str) {
    return String(str || '')
      .replace(/[！-～]/g, (ch) => String.fromCharCode(ch.charCodeAt(0) - 0xfee0))
      .replace(/　/g, ' ')
      .replace(/[￥¥]/g, '¥');
  }

  function compactJapaneseSpaces(str) {
    // Tesseract Japanese OCR often inserts spaces between CJK/Kana characters
    let s = String(str || '');
    const jpChar = '[\\u3040-\\u30FF\\u4E00-\\u9FFFー・]';
    const re = new RegExp(`(${jpChar})[ \\t]+(?=${jpChar})`, 'g');
    let prev;
    do {
      prev = s;
      s = s.replace(re, '$1');
    } while (s !== prev);
    // Also remove spaces around hyphens between Japanese chars (e.g. セブン - イレブン)
    s = s.replace(new RegExp(`(${jpChar})[ \\t]*-[ \\t]*(${jpChar})`, 'g'), '$1-$2');
    return s;
  }

  function pad2(n) {
    return String(n).padStart(2, '0');
  }

  function extractDateFromText(normalizedText) {
    const now = new Date();
    const maxYear = now.getFullYear() + 1;

    // 1. YYYY年MM月DD日 or YYYY/MM/DD or YYYY-MM-DD or YYYY.MM.DD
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

    // 3. Short year: 26/12/23 or 26-12-23
    const shortMatch = normalizedText.match(/(?:^|\D)(2\d)\s*[\/\-\.]\s*(\d{1,2})\s*[\/\-\.]\s*(\d{1,2})(?:\D|$)/);
    if (shortMatch) {
      const y = 2000 + Number(shortMatch[1]);
      const m = Number(shortMatch[2]);
      const d = Number(shortMatch[3]);
      if (y >= 2020 && y <= maxYear && m >= 1 && m <= 12 && d >= 1 && d <= 31) {
        return `${y}-${pad2(m)}-${pad2(d)}`;
      }
    }

    return null;
  }

  function extractTotalAmountFromText(normalizedText) {
    const lines = normalizedText
      .split(/\r?\n/)
      .map((l) => l.trim())
      .filter(Boolean);

    const candidates = [];

    const POSITIVE_STRONG = /(合計|ご合計|お買上|お買い上げ|領収金額|請求|税込合計|total|総計)/i;
    const POSITIVE_MED = /(現計|クレジット|paypay|id|quicpay|電子マネー|交通系|小計|税込|支払)/i;
    const NEGATIVE = /(お預|預り|預かり|お釣|釣銭|つり銭|ポイント|残高|tel|電話|fax|登録番号|no\.|番号|会員|消費税|内税|外税|対象|点数|個数)/i;

    function parseAmountsInLine(line) {
      // Remove dates, times, phone numbers, long IDs first
      const cleaned = line
        .replace(/20\d{2}[年\/\-\.]\d{1,2}[月\/\-\.]\d{1,2}日?/g, ' ')
        .replace(/\d{1,2}:\d{2}(?::\d{2})?/g, ' ')
        .replace(/0\d{1,4}-\d{1,4}-\d{3,4}/g, ' ')
        .replace(/T\d{10,}/gi, ' ');

      const results = [];
      const regex = /(?:[¥\\*]\s*)?(\d{1,3}(?:,\d{3})+|\d{2,6})(?:\s*円)?/g;
      let match;
      while ((match = regex.exec(cleaned)) !== null) {
        const rawNum = match[1].replace(/,/g, '');
        const val = Number(rawNum);
        if (val >= 10 && val <= 500000) {
          const hasCurrencyMark = /[¥\\円*]/.test(match[0]) || match[1].includes(',');
          results.push({ val, hasCurrencyMark });
        }
      }
      return results;
    }

    lines.forEach((line, idx) => {
      const compact = line.replace(/\s+/g, '');
      const isStrong = POSITIVE_STRONG.test(compact);
      const isMed = POSITIVE_MED.test(compact);
      const isNeg = NEGATIVE.test(compact);

      const amounts = parseAmountsInLine(line);
      amounts.forEach(({ val, hasCurrencyMark }) => {
        let score = 0;
        if (isStrong) score += 60;
        else if (isMed) score += 30;
        if (hasCurrencyMark) score += 18;
        if (isNeg) score -= 55;
        // Total usually appears in middle-to-lower half of receipt
        if (idx > lines.length * 0.35) score += 8;
        candidates.push({ val, score, line });
      });

      // Sometimes the keyword "合計" is on one line and the amount is on the next line
      if (isStrong && amounts.length === 0 && idx + 1 < lines.length) {
        const nextAmounts = parseAmountsInLine(lines[idx + 1]);
        nextAmounts.forEach(({ val, hasCurrencyMark }) => {
          candidates.push({ val, score: 55 + (hasCurrencyMark ? 15 : 0), line: lines[idx + 1] });
        });
      }
    });

    if (candidates.length === 0) return null;

    candidates.sort((a, b) => (b.score !== a.score ? b.score - a.score : b.val - a.val));
    return candidates[0].val;
  }

  function guessStoreAndCategory(normalizedText, categories) {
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

    // Score category keywords across entire text if store didn't determine it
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

    // If no known store matched, pick first clean line near top of receipt
    if (!storeName) {
      const lines = compactText
        .split(/\r?\n/)
        .map((l) => l.trim())
        .filter((l) => l.length >= 2 && l.length <= 26);

      const skipPattern = /^(領収|レシート|お買い上げ|毎度|いらっしゃい|ありがとう|tel|電話|〒|\d{2,4}[-\/\.]|登録番号|責任者|レジ|担当)/i;
      const topCandidate = lines.slice(0, 6).find((l) => !skipPattern.test(l) && !/^[\d\s¥,\\*.\-:]+$/.test(l));
      storeName = topCandidate || 'レシートのお買い物';
    }

    return { title: storeName, categoryId: matchedCatId };
  }

  function parseJapaneseReceiptText(rawText, categories) {
    const normalized = toHalfWidth(rawText);
    const date = extractDateFromText(normalized);
    const amount = extractTotalAmountFromText(normalized);
    const { title, categoryId } = guessStoreAndCategory(normalized, categories);

    return {
      date,
      amount,
      title,
      categoryId,
      rawText: normalized,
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
          const maxSide = 1500;
          let { width, height } = img;
          if (width > maxSide || height > maxSide) {
            const ratio = Math.min(maxSide / width, maxSide / height);
            width = Math.round(width * ratio);
            height = Math.round(height * ratio);
          }

          const canvas = document.createElement('canvas');
          canvas.width = width;
          canvas.height = height;
          const ctx = canvas.getContext('2d');
          ctx.drawImage(img, 0, 0, width, height);

          // Grayscale & mild contrast enhancement for thermal receipt paper
          const imgData = ctx.getImageData(0, 0, width, height);
          const data = imgData.data;
          const contrast = 1.32;
          for (let i = 0; i < data.length; i += 4) {
            const gray = 0.299 * data[i] + 0.587 * data[i + 1] + 0.114 * data[i + 2];
            const boosted = Math.max(0, Math.min(255, (gray - 128) * contrast + 128));
            data[i] = boosted;
            data[i + 1] = boosted;
            data[i + 2] = boosted;
          }
          ctx.putImageData(imgData, 0, 0);

          resolve({
            processedDataUrl: canvas.toDataURL('image/png'),
            originalBase64: String(reader.result).split(',')[1],
            mimeType: file.type || 'image/jpeg'
          });
        };
        img.src = reader.result;
      };
      reader.readAsDataURL(file);
    });
  }

  async function analyzeWithGemini(base64Data, mimeType, apiKey, categories) {
    const catListText = categories.map((c) => `${c.id}:${c.name}`).join(', ');
    const prompt = `あなたは日本のレシートを読み取る家計簿アシスタントです。画像から以下のJSONのみを返してください（マークダウンや説明文は不要）。
{
  "date": "YYYY-MM-DD形式の日付（読み取れなければnull）",
  "amount": 支払合計金額の整数（読み取れなければnull）,
  "title": "お店の名前や主な購入内容（日本語20文字以内）",
  "categoryId": "次の中から最も適切なIDを1つ選択: [${catListText}]"
}`;

    const endpoint = `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${encodeURIComponent(apiKey)}`;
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
      throw new Error(`Gemini API Error (${res.status})`);
    }
    const json = await res.json();
    const text = json?.candidates?.[0]?.content?.parts?.[0]?.text || '';
    const cleaned = text.replace(/```json|```/g, '').trim();
    const parsed = JSON.parse(cleaned);
    const validCat = categories.some((c) => c.id === parsed.categoryId)
      ? parsed.categoryId
      : (categories.find((c) => c.id === 'other')?.id || categories[0]?.id);

    return {
      date: typeof parsed.date === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(parsed.date) ? parsed.date : null,
      amount: Number(parsed.amount) > 0 ? Math.round(Number(parsed.amount)) : null,
      title: parsed.title ? String(parsed.title).slice(0, 40) : 'レシートのお買い物',
      categoryId: validCat,
      engine: 'gemini'
    };
  }

  async function analyzeReceiptImage(file, categories, apiKey, onProgress) {
    const report = (label, pct) => {
      if (typeof onProgress === 'function') onProgress(label, pct);
    };

    report('🐷 レシート画像をきれいに調整中...', 12);
    const { processedDataUrl, originalBase64, mimeType } = await preprocessImageForOcr(file);

    // Try Gemini AI mode if API key is configured
    if (apiKey && apiKey.trim().length > 10) {
      try {
        report('✨ AIがレシートを読み取り中...', 55);
        const aiResult = await analyzeWithGemini(originalBase64, mimeType, apiKey.trim(), categories);
        report('🎉 AI読み取り完了！', 100);
        return aiResult;
      } catch (err) {
        console.warn('Gemini receipt fallback to OCR:', err);
        report('🔄 標準OCRに切り替えて読み取り中...', 25);
      }
    }

    if (typeof window.Tesseract === 'undefined') {
      throw new Error('OCRライブラリを読み込めませんでした。インターネット接続を確認してください。');
    }

    const result = await window.Tesseract.recognize(processedDataUrl, 'jpn+eng', {
      logger: (m) => {
        if (m.status === 'loading tesseract core' || m.status === 'loading language traineddata') {
          report('📖 日本語辞書を準備中（初回のみ少し待ちます）...', Math.max(20, Math.round((m.progress || 0) * 55)));
        } else if (m.status === 'recognizing text') {
          report('🔍 レシートの文字を読み取り中...', Math.max(55, Math.round(55 + (m.progress || 0) * 42)));
        }
      }
    });

    report('🪙 金額と日付を整理中...', 98);
    const parsed = parseJapaneseReceiptText(result?.data?.text || '', categories);
    report('🎉 読み取り完了！', 100);
    return parsed;
  }

  window.Chokinbako.Receipt = {
    analyzeReceiptImage,
    parseJapaneseReceiptText
  };
})();
