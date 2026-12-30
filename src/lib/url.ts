const YOUTUBE_VIDEO_ID_PATTERN = /^[a-zA-Z0-9_-]{11}$/;

/**
 * 外部リンクとして安全な URL（http / https のみ）を返す。
 * 不正な URL や危険なスキーム（javascript: / data: など）の場合は null を返す。
 */
export const getSafeExternalUrl = (rawUrl: string): string | null => {
  try {
    const parsed = new URL(rawUrl);
    if (parsed.protocol === "https:" || parsed.protocol === "http:") {
      return parsed.href;
    }
    return null;
  } catch {
    return null;
  }
};

/** YouTube の動画 ID 形式（11文字の英数字・ハイフン・アンダースコア）かを検証する */
export const isValidYouTubeVideoId = (videoId: string): boolean => {
  return YOUTUBE_VIDEO_ID_PATTERN.test(videoId);
};
