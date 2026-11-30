import { ChevronLeftIcon } from "lucide-react"
import * as DialogPrimitive from "@radix-ui/react-dialog"

import { colorFor, initialsFor } from "./playerAvatar"

type AvatarDialogProps = { name: string; src?: string | null; open: boolean; onOpenChange: (open: boolean) => void }

/** Tik op een avatar: de foto groot op zwart, zoals in WhatsApp. Sluit met de terugknop, Esc of een tik. */
const AvatarDialog = ({ name, src, open, onOpenChange }: AvatarDialogProps) => (
  <DialogPrimitive.Root open={open} onOpenChange={onOpenChange}>
    <DialogPrimitive.Portal>
      <DialogPrimitive.Content
        className="fixed inset-0 z-[60] flex flex-col items-center justify-center bg-black text-white outline-none data-[state=open]:animate-in data-[state=open]:fade-in-0 data-[state=closed]:animate-out data-[state=closed]:fade-out-0 duration-200"
        onClick={() => onOpenChange(false)}
      >
        <div className="absolute inset-x-0 top-0 flex items-center gap-1.5 p-2 pt-[calc(8px+env(safe-area-inset-top,0px))] font-semibold">
          <DialogPrimitive.Close className="inline-flex size-11 cursor-pointer items-center justify-center rounded-full border-0 bg-transparent text-white" aria-label="Sluiten">
            <ChevronLeftIcon className="size-6" />
          </DialogPrimitive.Close>
          <DialogPrimitive.Title className="m-0 text-base font-semibold">{name}</DialogPrimitive.Title>
        </div>
        <DialogPrimitive.Description className="sr-only">Profielfoto van {name}</DialogPrimitive.Description>
        {src ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={src} alt={`Foto van ${name}`} className="aspect-square max-h-[70vh] w-full max-w-[600px] object-cover animate-in zoom-in-95 duration-200" />
        ) : (
          <div
            className="flex aspect-square max-h-[70vh] w-full max-w-[600px] items-center justify-center text-8xl font-semibold animate-in zoom-in-95 duration-200"
            style={{ background: colorFor(name) }}
          >
            {initialsFor(name)}
          </div>
        )}
      </DialogPrimitive.Content>
    </DialogPrimitive.Portal>
  </DialogPrimitive.Root>
)

export default AvatarDialog
