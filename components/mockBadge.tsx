import { Button } from "@/components/ui/button"
import { resetMockData } from "../lib/mock/mockDb"

/**
 * Klein label zodat je altijd ziet dat je op testdata zit, met een knop om die terug te zetten.
 * Alleen in mock-modus; bewust in elk thema hetzelfde (amber), dus geen thema-component.
 */
const MockBadge = () => (
  <div
    className="fixed top-[45%] right-0 z-[20000] flex items-center gap-1.5 rounded-l-full bg-[rgba(255,193,7,.92)] py-0.5 pr-1 pl-2.5 text-[11px] font-semibold text-black shadow-[0_1px_4px_rgba(0,0,0,.2)]"
    title="Mock-modus: alles wat je hier doet blijft in deze browser"
  >
    Testdata
    <Button
      variant="tint"
      size="xs"
      onClick={() => {
        if (window.confirm("Testdata terugzetten naar de beginstand?")) resetMockData()
      }}
    >
      Reset
    </Button>
  </div>
)

export default MockBadge
