"use client";

import type { DialogRootProps } from "@base-ui/react/dialog";
import { YouTubeEmbed } from "@next/third-parties/google";
import { useEffect, useRef, useState } from "react";
import { RiFileCopyLine, RiLink } from "react-icons/ri";
import { GlobalButton } from "@/components/GlobalButton";
import { GlobalModal } from "@/components/GlobalModal";
import { getSafeExternalUrl, isValidYouTubeVideoId } from "@/lib/url";
import type { PinData } from "@/types/pin";

type CopyFeedback = {
  readonly address: string;
  readonly status: "copied" | "failed";
} | null;

type MapDetailModalProps = DialogRootProps & {
  readonly pin: PinData | null;
};

export const MapDetailModal = ({ pin, ...restProps }: MapDetailModalProps) => {
  const [copyFeedback, setCopyFeedback] = useState<CopyFeedback>(null);
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    return () => {
      if (timerRef.current !== null) {
        clearTimeout(timerRef.current);
      }
    };
  }, []);

  /** 住所をクリップボードにコピーする */
  const handleCopyAddress = async (address: string) => {
    if (timerRef.current !== null) {
      clearTimeout(timerRef.current);
    }

    try {
      await navigator.clipboard.writeText(address);
      setCopyFeedback({ address, status: "copied" });
    } catch {
      setCopyFeedback({ address, status: "failed" });
    }

    timerRef.current = setTimeout(() => {
      setCopyFeedback(null);
      timerRef.current = null;
    }, 3000);
  };

  const safeUrl = pin ? getSafeExternalUrl(pin.url) : null;
  const hasValidVideo = pin ? isValidYouTubeVideoId(pin.videoId) : false;
  const feedbackMessage =
    pin?.address !== undefined && copyFeedback?.address === pin.address
      ? copyFeedback.status === "copied"
        ? "住所をコピーしました"
        : "住所のコピーに失敗しました"
      : null;

  return (
    <GlobalModal title={pin?.name ?? ""} {...restProps}>
      {pin && (
        <div>
          {pin.address !== undefined && pin.address !== "" && (
            <div className="flex flex-wrap items-center gap-1">
              <p className="text-xs text-black/65">{pin.address}</p>
              <GlobalButton
                type="button"
                aria-label="住所をコピー"
                onClick={() => handleCopyAddress(pin.address ?? "")}
              >
                <RiFileCopyLine
                  className="text-black/65 w-4 h-4"
                  aria-hidden="true"
                />
              </GlobalButton>
              <span
                role="status"
                aria-live="polite"
                className="text-xs text-black/75"
              >
                {feedbackMessage}
              </span>
            </div>
          )}
          <p className="py-4 text-black/75">{pin.description}</p>
          {hasValidVideo && (
            <div>
              <YouTubeEmbed
                videoid={pin.videoId}
                params={
                  pin.videoStartTime !== undefined && pin.videoStartTime > 0
                    ? `start=${pin.videoStartTime}`
                    : undefined
                }
                style="margin: 0 auto;"
              />
              <p className="md:text-center mt-1 text-xs text-black/65">
                {pin.videoTitle}
              </p>
            </div>
          )}
          {safeUrl !== null && (
            <div className="flex justify-center mt-2">
              <GlobalButton type="a" href={safeUrl} target="_blank">
                <RiLink className="w-5 h-5 text-[#4F5F3A]" aria-hidden="true" />
                <span className="text-sm text-[#4F5F3A]">ウェブサイト</span>
                <span className="sr-only">（新しいタブで開く）</span>
              </GlobalButton>
            </div>
          )}
        </div>
      )}
    </GlobalModal>
  );
};
