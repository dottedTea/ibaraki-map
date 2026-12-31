/** ピンの種別 */
export const PIN_TYPE = {
  /** 観光スポット */
  SPOT: "spot",
  /** グルメ */
  GOURMET: "gourmet",
  /** アクティビティ */
  ACTIVITY: "activity",
  /** イベント */
  EVENT: "event",
} as const;

/** ピンの種別の型 */
export type PinType = (typeof PIN_TYPE)[keyof typeof PIN_TYPE];

/** すべてのピン種別の一覧 */
export const PIN_TYPES: readonly PinType[] = [
  PIN_TYPE.SPOT,
  PIN_TYPE.GOURMET,
  PIN_TYPE.ACTIVITY,
  PIN_TYPE.EVENT,
] as const;

/** ピン種別のメタ情報 */
export type PinCategoryMeta = {
  readonly type: PinType;
  readonly label: string;
  readonly pinColor: string;
  readonly iconColorClass: string;
};

/** ピン種別ごとの表示定義（単一の情報源） */
export const PIN_CATEGORY_META: Readonly<Record<PinType, PinCategoryMeta>> = {
  [PIN_TYPE.SPOT]: {
    type: PIN_TYPE.SPOT,
    label: "スポット",
    pinColor: "#879A6B",
    iconColorClass: "text-[#879A6B]",
  },
  [PIN_TYPE.GOURMET]: {
    type: PIN_TYPE.GOURMET,
    label: "グルメ",
    pinColor: "#9A6B70",
    iconColorClass: "text-[#9A6B70]",
  },
  [PIN_TYPE.ACTIVITY]: {
    type: PIN_TYPE.ACTIVITY,
    label: "アクティビティ",
    pinColor: "#6B9A96",
    iconColorClass: "text-[#6B9A96]",
  },
  [PIN_TYPE.EVENT]: {
    type: PIN_TYPE.EVENT,
    label: "イベント",
    pinColor: "#7E6B9A",
    iconColorClass: "text-[#7E6B9A]",
  },
};

/** 表示順のピン種別メタ情報一覧 */
export const PIN_CATEGORY_LIST: readonly PinCategoryMeta[] = PIN_TYPES.map(
  (type) => PIN_CATEGORY_META[type],
);

/** ピンの座標 */
export type PinPosition = {
  readonly lat: number;
  readonly lng: number;
};

/** ピン情報 */
export type PinData = {
  /** 名前 */
  readonly name: string;
  /** ピンの種別 */
  readonly type: PinType;
  /** 住所 */
  readonly address?: string;
  /** 概要 */
  readonly description?: string;
  /** 動画ID */
  readonly videoId?: string;
  /** 動画タイトル */
  readonly videoTitle?: string;
  /** 動画の開始時間(秒) */
  readonly videoStartTime?: number;
  /** 座標 */
  readonly position: PinPosition;
  /** 公式サイトURL */
  readonly url?: string;
};

/** 値が PinType かどうかを判定する型ガード */
export const isPinType = (value: unknown): value is PinType => {
  return (
    value === PIN_TYPE.SPOT ||
    value === PIN_TYPE.GOURMET ||
    value === PIN_TYPE.ACTIVITY ||
    value === PIN_TYPE.EVENT
  );
};
