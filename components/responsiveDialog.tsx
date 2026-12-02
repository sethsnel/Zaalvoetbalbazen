import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { Drawer, DrawerContent, DrawerDescription, DrawerHeader, DrawerTitle } from "@/components/ui/drawer"
import { useIsDesktop } from "../lib/useMediaQuery"

type ResponsiveDialogProps = {
  open: boolean
  onOpenChange: (open: boolean) => void
  title: string
  description?: React.ReactNode
  children: React.ReactNode
}

/** Formulier op mobiel als bottom sheet (onder 768px), op desktop als dialog. */
const ResponsiveDialog = ({ open, onOpenChange, title, description, children }: ResponsiveDialogProps) => {
  const isDesktop = useIsDesktop()

  if (isDesktop) {
    return (
      <Dialog open={open} onOpenChange={onOpenChange}>
        <DialogContent className="sheet">
          <DialogHeader>
            <DialogTitle asChild><h4>{title}</h4></DialogTitle>
            {description && <DialogDescription asChild><p>{description}</p></DialogDescription>}
          </DialogHeader>
          {children}
        </DialogContent>
      </Dialog>
    )
  }

  return (
    <Drawer open={open} onOpenChange={onOpenChange}>
      <DrawerContent>
        <DrawerHeader>
          <DrawerTitle asChild><h4>{title}</h4></DrawerTitle>
          {description && <DrawerDescription asChild><p>{description}</p></DrawerDescription>}
        </DrawerHeader>
        <div className="px-4 pb-[calc(22px+env(safe-area-inset-bottom,0px))]">{children}</div>
      </DrawerContent>
    </Drawer>
  )
}

export default ResponsiveDialog
