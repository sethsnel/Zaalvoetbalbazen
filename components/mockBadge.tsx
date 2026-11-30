import { resetMockData } from "../lib/mock/mockDb"

/** Klein label zodat je altijd ziet dat je op testdata zit, met een knop om die terug te zetten. */
const MockBadge = () => (
  <div
    style={{
      position: "fixed", top: "calc(4px + env(safe-area-inset-top, 0px))", right: 4, zIndex: 20000, display: "flex", alignItems: "center", gap: 6,
      padding: "2px 4px 2px 10px", borderRadius: 999, background: "rgba(255,193,7,.92)", color: "#000",
      fontSize: 11, fontWeight: 600, boxShadow: "0 1px 4px rgba(0,0,0,.2)",
    }}
    title="Mock-modus: alles wat je hier doet blijft in deze browser"
  >
    Testdata
    <button
      type="button"
      onClick={() => {
        if (window.confirm("Testdata terugzetten naar de beginstand?")) resetMockData()
      }}
      style={{ border: 0, borderRadius: 999, background: "rgba(0,0,0,.12)", padding: "1px 8px", fontSize: 12, cursor: "pointer" }}
    >
      Reset
    </button>
  </div>
)

export default MockBadge
