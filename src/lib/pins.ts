import { getSafeExternalUrl, isValidYouTubeVideoId } from "@/lib/url";
import { isPinType, type PinData, type PinPosition } from "@/types/pin";
import rawPinData from "$/data.json";

const isRecord = (value: unknown): value is Record<string, unknown> => {
  return typeof value === "object" && value !== null && !Array.isArray(value);
};

const isPinPosition = (value: unknown): value is PinPosition => {
  if (!isRecord(value)) {
    return false;
  }
  return (
    typeof value.lat === "number" &&
    Number.isFinite(value.lat) &&
    value.lat >= -90 &&
    value.lat <= 90 &&
    typeof value.lng === "number" &&
    Number.isFinite(value.lng) &&
    value.lng >= -180 &&
    value.lng <= 180
  );
};

const parsePinEntry = (entry: unknown, index: number): PinData => {
  if (!isRecord(entry)) {
    throw new Error(`data.json[${index}] はオブジェクトである必要があります`);
  }

  const {
    name,
    type,
    address,
    description,
    videoId,
    videoTitle,
    videoStartTime,
    position,
    url,
  } = entry;

  if (typeof name !== "string" || name.length === 0) {
    throw new Error(`data.json[${index}].name が不正です`);
  }
  if (!isPinType(type)) {
    throw new Error(`data.json[${index}].type が不正です`);
  }
  if (address !== undefined && typeof address !== "string") {
    throw new Error(`data.json[${index}].address が不正です`);
  }
  if (typeof description !== "string" || description.length === 0) {
    throw new Error(`data.json[${index}].description が不正です`);
  }
  if (typeof videoId !== "string" || !isValidYouTubeVideoId(videoId)) {
    throw new Error(`data.json[${index}].videoId が不正です`);
  }
  if (typeof videoTitle !== "string" || videoTitle.length === 0) {
    throw new Error(`data.json[${index}].videoTitle が不正です`);
  }
  if (
    videoStartTime !== undefined &&
    (typeof videoStartTime !== "number" ||
      !Number.isInteger(videoStartTime) ||
      videoStartTime < 0)
  ) {
    throw new Error(`data.json[${index}].videoStartTime が不正です`);
  }
  if (!isPinPosition(position)) {
    throw new Error(`data.json[${index}].position が不正です`);
  }
  if (typeof url !== "string") {
    throw new Error(`data.json[${index}].url が不正です`);
  }

  const safeUrl = getSafeExternalUrl(url);
  if (safeUrl === null) {
    throw new Error(
      `data.json[${index}].url は安全な http/https URL である必要があります`,
    );
  }

  return {
    name,
    type,
    address,
    description,
    videoId,
    videoTitle,
    videoStartTime,
    position: {
      lat: position.lat,
      lng: position.lng,
    },
    url: safeUrl,
  };
};

const parsePinData = (input: unknown): readonly PinData[] => {
  if (!Array.isArray(input)) {
    throw new Error("data.json は配列である必要があります");
  }
  return input.map((entry, index) => parsePinEntry(entry, index));
};

/** 実行時バリデーション済みのスポットピン一覧 */
export const PIN_DATA: readonly PinData[] = parsePinData(rawPinData);
