import type { ComponentProps, ReactNode } from "react";
import { getSafeExternalUrl } from "@/lib/url";

type AProps = {
  /** aタグモード */
  readonly type: "a";
  /** 遷移先URL（http / https のみ許可） */
  readonly href: string;
  /** 子要素 */
  readonly children: ReactNode;
} & Omit<ComponentProps<"a">, "className" | "href" | "rel" | "type">;

type ButtonProps = {
  /** buttonタグモード */
  readonly type: "button";
  /** HTML button 要素の type 属性 */
  readonly buttonType?: "button" | "submit" | "reset";
  /** 子要素 */
  readonly children: ReactNode;
} & Omit<ComponentProps<"button">, "className" | "type">;

type GlobalButtonProps = AProps | ButtonProps;

const FOCUS_RING_CLASS =
  "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-black/80";

/**
 * グローバルボタン
 * - type="a" の場合はaタグで、アイコンとテキストが並ぶスタイル
 * - type="button" の場合はbuttonタグで、アイコンのみのスタイル
 */
export const GlobalButton = (props: GlobalButtonProps) => {
  if (props.type === "a") {
    const { children, type: _type, href, ...aProps } = props;
    const safeHref = getSafeExternalUrl(href);

    if (safeHref === null) {
      return null;
    }

    const rel = aProps.target === "_blank" ? "noopener noreferrer" : undefined;

    return (
      <a
        {...aProps}
        href={safeHref}
        rel={rel}
        className={`inline-flex items-center gap-2 rounded-full px-5 py-2 hover:bg-black/10 transition-colors cursor-pointer ${FOCUS_RING_CLASS}`}
      >
        {children}
      </a>
    );
  }

  const {
    children,
    type: _type,
    buttonType = "button",
    ...buttonProps
  } = props;

  return (
    <button
      {...buttonProps}
      type={buttonType}
      className={`w-10 h-10 grid place-items-center rounded-full hover:bg-black/10 transition-colors cursor-pointer ${FOCUS_RING_CLASS}`}
    >
      {children}
    </button>
  );
};
