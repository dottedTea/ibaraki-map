import { Dialog, type DialogRootProps } from "@base-ui/react/dialog";
import type { ReactNode } from "react";
import { RiCloseLine } from "react-icons/ri";

type GlobalModalProps = DialogRootProps & {
  /** タイトル */
  readonly title: string;
  /** 子要素 */
  readonly children: ReactNode;
};

export const GlobalModal = ({
  children,
  title,
  ...restProps
}: GlobalModalProps) => {
  return (
    <Dialog.Root {...restProps}>
      <Dialog.Portal>
        <Dialog.Backdrop className="fixed inset-0 z-40 bg-black dialog-backdrop" />
        <Dialog.Popup
          className="
            fixed inset-0 m-4 p-4 z-50 dialog-popup
            bg-white rounded-lg overflow-hidden
            flex flex-col
          "
        >
          <div className="grid grid-cols-[1fr_40px] items-center shrink-0">
            <Dialog.Title className="text-lg">{title}</Dialog.Title>
            <Dialog.Close
              aria-label="閉じる"
              className="
                w-10 h-10 grid place-items-center rounded-full
                hover:bg-black/10 transition-colors cursor-pointer
                focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-black/80
              "
            >
              <RiCloseLine
                className="text-black/70 w-5 h-5"
                aria-hidden="true"
              />
            </Dialog.Close>
          </div>
          <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain touch-pan-y">
            {children}
          </div>
        </Dialog.Popup>
      </Dialog.Portal>
    </Dialog.Root>
  );
};
