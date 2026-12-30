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

const toOptionalString = (value: unknown): string | undefined => {
  if (typeof value !== "string") {
    return undefined;
  }
  const trimmed = value.trim();
  return trimmed.length > 0 ? trimmed : undefined;
};

const toOptionalVideoStartTime = (value: unknown): number | undefined => {
  if (typeof value !== "number" || !Number.isInteger(value) || value < 0) {
    return undefined;
  }
  return value;
};

const parsePinEntry = (entry: unknown): PinData | null => {
  if (!isRecord(entry)) {
    return null;
  }

  const name = toOptionalString(entry.name);
  const { type, position } = entry;

  if (name === undefined || !isPinType(type) || !isPinPosition(position)) {
    return null;
  }

  const address = toOptionalString(entry.address);
  const description = toOptionalString(entry.description);
  const rawVideoId = toOptionalString(entry.videoId);
  const videoId =
    rawVideoId !== undefined && isValidYouTubeVideoId(rawVideoId)
      ? rawVideoId
      : undefined;
  const videoTitle = toOptionalString(entry.videoTitle);
  const videoStartTime = toOptionalVideoStartTime(entry.videoStartTime);
  const rawUrl = toOptionalString(entry.url);
  const url =
    rawUrl !== undefined
      ? (getSafeExternalUrl(rawUrl) ?? undefined)
      : undefined;

  return {
    name,
    type,
    position: {
      lat: position.lat,
      lng: position.lng,
    },
    ...(address !== undefined ? { address } : {}),
    ...(description !== undefined ? { description } : {}),
    ...(videoId !== undefined ? { videoId } : {}),
    ...(videoTitle !== undefined ? { videoTitle } : {}),
    ...(videoStartTime !== undefined ? { videoStartTime } : {}),
    ...(url !== undefined ? { url } : {}),
  };
};

const parsePinData = (input: unknown): readonly PinData[] => {
  if (!Array.isArray(input)) {
    return [];
  }
  return input.flatMap((entry) => {
    const parsed = parsePinEntry(entry);
    return parsed === null ? [] : [parsed];
  });
};

/** 実行時バリデーション済みのスポットピン一覧 */
export const PIN_DATA: readonly PinData[] = parsePinData(rawPinData);
