/**
 * さしまっぷ データ同期スクリプト (Google Apps Script)
 *
 * スプレッドシートの「スポット一覧」シートの内容を GitHub リポジトリの
 * public/data.json に反映し、GitHub Actions 経由で静的サイトを再デプロイします。
 *
 * セットアップ手順は docs/spreadsheet-sync.md を参照してください。
 */

const CONFIG = {
  SHEET_NAME: "スポット一覧",
  GITHUB_OWNER: "dottedTea",
  GITHUB_REPO: "ibaraki-map",
  GITHUB_BRANCH: "main",
  FILE_PATH: "public/data.json",
  TOKEN_PROPERTY_KEY: "GITHUB_TOKEN",
  COMMIT_MESSAGE: "🔄 スプレッドシートから data.json を更新",
};

const TYPE_MAP = {
  スポット: "spot",
  グルメ: "gourmet",
  アクティビティ: "activity",
  イベント: "event",
  spot: "spot",
  gourmet: "gourmet",
  activity: "activity",
  event: "event",
};

const HEADER_ALIASES = {
  name: ["名前", "スポット名", "name"],
  type: ["種別", "タイプ", "type"],
  lat: ["緯度", "lat", "latitude"],
  lng: ["経度", "lng", "lon", "longitude"],
  address: ["住所", "address"],
  description: ["概要", "説明", "description"],
  videoId: ["動画ID", "videoId", "video_id"],
  videoTitle: ["動画タイトル", "videoTitle", "video_title"],
  videoStartTime: [
    "動画開始時間(秒)",
    "動画開始時間",
    "videoStartTime",
    "video_start_time",
  ],
  url: ["公式サイトURL", "URL", "url"],
};

const YOUTUBE_VIDEO_ID_PATTERN = /^[a-zA-Z0-9_-]{11}$/;
const HTTP_URL_PATTERN = /^https?:\/\/\S+$/;

/**
 * スプレッドシートを開いたときにカスタムメニューを追加する。
 */
// biome-ignore lint/correctness/noUnusedVariables: GAS entry point
function onOpen() {
  SpreadsheetApp.getUi()
    .createMenu("さしまっぷ")
    .addItem("サイトに反映する", "syncPinsToGitHub")
    .addSeparator()
    .addItem("初期設定（GitHubトークン登録）", "setupGitHubToken")
    .addToUi();
}

/**
 * GitHub Fine-grained Personal Access Token をスクリプトプロパティに保存する。
 */
// biome-ignore lint/correctness/noUnusedVariables: GAS entry point
function setupGitHubToken() {
  const ui = SpreadsheetApp.getUi();
  const response = ui.prompt(
    "初期設定（GitHubトークン登録）",
    "ibaraki-map リポジトリの Contents (Read and write) 権限のみを持つ\nFine-grained Personal Access Token を入力してください。",
    ui.ButtonSet.OK_CANCEL,
  );

  if (response.getSelectedButton() !== ui.Button.OK) {
    return;
  }

  const token = response.getResponseText().trim();
  if (!token) {
    ui.alert(
      "エラー",
      "トークンが空です。登録をキャンセルしました。",
      ui.ButtonSet.OK,
    );
    return;
  }

  PropertiesService.getScriptProperties().setProperty(
    CONFIG.TOKEN_PROPERTY_KEY,
    token,
  );
  ui.alert(
    "登録完了",
    "GitHubトークンを保存しました。\nメニューの「さしまっぷ > サイトに反映する」から同期を実行できます。",
    ui.ButtonSet.OK,
  );
}

/**
 * 「スポット一覧」シートの内容を GitHub の public/data.json へ同期する。
 * メニュー・ボタンからの手動実行および時間主導型トリガーからの定期実行の両方に対応。
 */
// biome-ignore lint/correctness/noUnusedVariables: GAS entry point
function syncPinsToGitHub() {
  const token = PropertiesService.getScriptProperties().getProperty(
    CONFIG.TOKEN_PROPERTY_KEY,
  );
  if (!token) {
    notify_(
      "トークン未設定",
      "先にメニューの「さしまっぷ > 初期設定（GitHubトークン登録）」から GitHub トークンを登録してください。",
    );
    return;
  }

  const spreadsheet = SpreadsheetApp.getActiveSpreadsheet();
  const sheet = spreadsheet.getSheetByName(CONFIG.SHEET_NAME);
  if (!sheet) {
    notify_(
      "シートが見つかりません",
      `「${CONFIG.SHEET_NAME}」という名前のシートが見つかりませんでした。シート名を確認してください。`,
    );
    return;
  }

  const values = sheet.getDataRange().getValues();
  const { pins, skippedRows, error } = parseSheetValues_(values);
  if (error) {
    notify_("データ読み込みエラー", error);
    return;
  }

  const jsonText = `${JSON.stringify(pins, null, 2)}\n`;
  const skipNote =
    skippedRows.length > 0
      ? `\n\nスキップした行（必須項目不足・不正）: ${skippedRows.join(", ")} 行目`
      : "";

  const apiUrl = buildContentsApiUrl_();
  const currentFile = fetchCurrentFile_(apiUrl, token);

  if (currentFile.exists && currentFile.content === jsonText) {
    notify_(
      "変更なし",
      `public/data.json に差分はありませんでした（有効データ: ${pins.length} 件）。${skipNote}`,
    );
    return;
  }

  commitFile_(apiUrl, token, jsonText, currentFile.sha);
  notify_(
    "反映完了",
    `GitHub へ ${pins.length} 件のデータを反映しました。\nGitHub Pages の再ビルド・公開まで 1〜2 分ほどかかります。${skipNote}`,
  );
}

/**
 * シートの2次元配列を PinData 相当の配列へ変換する。
 * 必須項目（名前・種別・緯度・経度）が欠ける/不正な行はスキップし、
 * 任意項目は未入力・不正値ならキーごと省略する。
 */
function parseSheetValues_(values) {
  if (!Array.isArray(values) || values.length === 0) {
    return { pins: [], skippedRows: [], error: null };
  }

  const columnMap = resolveColumnMap_(values[0]);
  const missingRequired = ["name", "type", "lat", "lng"].filter(
    (key) => columnMap[key] === undefined,
  );
  if (missingRequired.length > 0) {
    return {
      pins: [],
      skippedRows: [],
      error: `必須のヘッダー列が見つかりません: ${missingRequired.join(", ")}`,
    };
  }

  const pins = [];
  const skippedRows = [];

  for (let i = 1; i < values.length; i += 1) {
    const row = values[i];
    if (!Array.isArray(row) || isEmptyRow_(row)) {
      continue;
    }

    const name = toOptionalString_(row[columnMap.name]);
    const type = normalizePinType_(row[columnMap.type]);
    const lat = toCoordinate_(row[columnMap.lat], -90, 90);
    const lng = toCoordinate_(row[columnMap.lng], -180, 180);

    if (name === null || type === null || lat === null || lng === null) {
      skippedRows.push(i + 1);
      continue;
    }

    const pin = {
      name,
      type,
    };

    const address =
      columnMap.address !== undefined
        ? toOptionalString_(row[columnMap.address])
        : null;
    if (address !== null) {
      pin.address = address;
    }

    const description =
      columnMap.description !== undefined
        ? toOptionalString_(row[columnMap.description])
        : null;
    if (description !== null) {
      pin.description = description;
    }

    const videoId =
      columnMap.videoId !== undefined
        ? extractYouTubeVideoId_(row[columnMap.videoId])
        : null;
    if (videoId !== null) {
      pin.videoId = videoId;
    }

    const videoTitle =
      columnMap.videoTitle !== undefined
        ? toOptionalString_(row[columnMap.videoTitle])
        : null;
    if (videoTitle !== null) {
      pin.videoTitle = videoTitle;
    }

    const videoStartTime =
      columnMap.videoStartTime !== undefined
        ? toOptionalStartTime_(row[columnMap.videoStartTime])
        : null;
    if (videoStartTime !== null) {
      pin.videoStartTime = videoStartTime;
    }

    pin.position = { lat, lng };

    const url =
      columnMap.url !== undefined ? toSafeUrl_(row[columnMap.url]) : null;
    if (url !== null) {
      pin.url = url;
    }

    pins.push(pin);
  }

  return { pins, skippedRows, error: null };
}

function resolveColumnMap_(headerRow) {
  const columnMap = {};
  if (!Array.isArray(headerRow)) {
    return columnMap;
  }

  const normalizedHeaders = headerRow.map((cell) =>
    cell === null || cell === undefined ? "" : String(cell).trim(),
  );

  for (const key of Object.keys(HEADER_ALIASES)) {
    const aliases = HEADER_ALIASES[key];
    const index = normalizedHeaders.findIndex((header) =>
      aliases.some((alias) => alias.toLowerCase() === header.toLowerCase()),
    );
    if (index !== -1) {
      columnMap[key] = index;
    }
  }

  return columnMap;
}

function isEmptyRow_(row) {
  return row.every((cell) => {
    if (cell === null || cell === undefined) {
      return true;
    }
    return String(cell).trim().length === 0;
  });
}

function toOptionalString_(value) {
  if (value === null || value === undefined || typeof value === "boolean") {
    return null;
  }
  const str = String(value).trim();
  return str.length > 0 ? str : null;
}

function normalizePinType_(value) {
  const str = toOptionalString_(value);
  if (str === null) {
    return null;
  }
  return TYPE_MAP[str] || TYPE_MAP[str.toLowerCase()] || null;
}

function toCoordinate_(value, min, max) {
  if (value === null || value === undefined || typeof value === "boolean") {
    return null;
  }
  if (typeof value === "string" && value.trim().length === 0) {
    return null;
  }
  const num = Number(value);
  if (!Number.isFinite(num) || num < min || num > max) {
    return null;
  }
  return num;
}

function toOptionalStartTime_(value) {
  if (value === null || value === undefined || typeof value === "boolean") {
    return null;
  }
  if (typeof value === "string" && value.trim().length === 0) {
    return null;
  }
  const num = Number(value);
  if (!Number.isInteger(num) || num < 0) {
    return null;
  }
  return num;
}

function extractYouTubeVideoId_(value) {
  const str = toOptionalString_(value);
  if (str === null) {
    return null;
  }

  if (YOUTUBE_VIDEO_ID_PATTERN.test(str)) {
    return str;
  }

  const patterns = [
    /[?&]v=([a-zA-Z0-9_-]{11})(?:[&#]|$)/,
    /youtu\.be\/([a-zA-Z0-9_-]{11})(?:[?&#/]|$)/,
    /youtube\.com\/(?:shorts|embed|live)\/([a-zA-Z0-9_-]{11})(?:[?&#/]|$)/,
  ];
  for (const pattern of patterns) {
    const match = str.match(pattern);
    if (match?.[1] && YOUTUBE_VIDEO_ID_PATTERN.test(match[1])) {
      return match[1];
    }
  }

  return null;
}

function toSafeUrl_(value) {
  const str = toOptionalString_(value);
  if (str === null) {
    return null;
  }
  if (!HTTP_URL_PATTERN.test(str)) {
    return null;
  }
  return str;
}

function buildContentsApiUrl_() {
  const encodedPath = CONFIG.FILE_PATH.split("/")
    .map((segment) => encodeURIComponent(segment))
    .join("/");
  return `https://api.github.com/repos/${CONFIG.GITHUB_OWNER}/${CONFIG.GITHUB_REPO}/contents/${encodedPath}`;
}

function buildGitHubHeaders_(token) {
  return {
    Accept: "application/vnd.github+json",
    Authorization: `Bearer ${token}`,
    "X-GitHub-Api-Version": "2022-11-28",
  };
}

function fetchCurrentFile_(apiUrl, token) {
  const url = `${apiUrl}?ref=${encodeURIComponent(CONFIG.GITHUB_BRANCH)}`;
  const response = UrlFetchApp.fetch(url, {
    method: "get",
    headers: buildGitHubHeaders_(token),
    muteHttpExceptions: true,
  });

  const statusCode = response.getResponseCode();
  if (statusCode === 404) {
    return { exists: false, sha: null, content: null };
  }
  if (statusCode < 200 || statusCode >= 300) {
    throw new Error(
      `GitHub から既存ファイルの取得に失敗しました (HTTP ${statusCode}): ${response.getContentText()}`,
    );
  }

  const data = JSON.parse(response.getContentText());
  const rawBase64 =
    typeof data.content === "string" ? data.content.replace(/\s+/g, "") : "";
  const decodedContent = rawBase64
    ? Utilities.newBlob(Utilities.base64Decode(rawBase64)).getDataAsString(
        "UTF-8",
      )
    : "";

  return {
    exists: true,
    sha: data.sha || null,
    content: decodedContent,
  };
}

function commitFile_(apiUrl, token, jsonText, currentSha) {
  const payload = {
    message: CONFIG.COMMIT_MESSAGE,
    content: Utilities.base64Encode(
      Utilities.newBlob(jsonText, "application/json").getBytes(),
    ),
    branch: CONFIG.GITHUB_BRANCH,
  };
  if (currentSha) {
    payload.sha = currentSha;
  }

  const response = UrlFetchApp.fetch(apiUrl, {
    method: "put",
    contentType: "application/json",
    headers: buildGitHubHeaders_(token),
    payload: JSON.stringify(payload),
    muteHttpExceptions: true,
  });

  const statusCode = response.getResponseCode();
  if (statusCode < 200 || statusCode >= 300) {
    throw new Error(
      `GitHub への書き込みに失敗しました (HTTP ${statusCode}): ${response.getContentText()}`,
    );
  }
}

function notify_(title, message) {
  try {
    const ui = SpreadsheetApp.getUi();
    ui.alert(title, message, ui.ButtonSet.OK);
  } catch {
    Logger.log(`[${title}] ${message}`);
  }
}
