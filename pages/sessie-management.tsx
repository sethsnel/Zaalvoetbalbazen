import type { NextPage } from "next";
import Link from "next/link";
import dayjs from "dayjs";
import { useState } from "react";
import { EllipsisIcon, PlusIcon } from "lucide-react";
import { toast } from "sonner";

import { useProfiles, useSeasonDatesManagement, useSessions } from "../lib/seasonDBO";
import { useAppSettings } from "../lib/appSettingsDBO";
import { useAnimatedList } from "../lib/useAnimatedList";
import { countHistoricSessionsJoined } from "./aanwezigheid";
import { countPresent } from "../lib/sessionCounts";
import PageShell from "../components/pageShell";
import BeheerNav from "../components/beheerNav";
import ResponsiveDialog from "../components/responsiveDialog";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { cn } from "@/lib/utils";

const SessionManagement: NextPage = () => {
  const { appSettings } = useAppSettings("");
  const activeSeason = appSettings?.activeSeason || "";
  const limit = appSettings?.sessionLimit || 0;
  const { seasonDates, addSessionDate, removeSessionDate, restoreSessionDate } = useSeasonDatesManagement(activeSeason);
  const { sessions, historicSessions } = useSessions(activeSeason);
  const { profiles } = useProfiles();
  const [addOpen, setAddOpen] = useState(false);

  const filteredDates = Object.values(seasonDates || {})
    .filter((date) => date > dayjs().unix())
    .sort((a, b) => a - b);
  const rows = useAnimatedList(filteredDates, String);
  const activePlayers = Object.keys(profiles).filter((id) => countHistoricSessionsJoined(id, historicSessions) > 0);

  const allDates = Object.values(seasonDates || {}).sort((a, b) => a - b);
  const last = allDates.length ? dayjs.unix(allDates[allDates.length - 1]) : dayjs().hour(20).minute(30).second(0);
  // Een week na de laatste datum, op dezelfde tijd. Ligt die in het verleden: de eerstvolgende
  // dag met dezelfde weekdag na vandaag. Tijd altijd van de laatste datum, seconden 0.
  const nextDay = last.isBefore(dayjs()) ? dayjs().add(((last.day() - dayjs().day() + 7) % 7) || 7, "day") : last.add(7, "day");
  const suggested = nextDay.hour(last.hour()).minute(last.minute()).second(0).millisecond(0);

  const stats = (date: number) => {
    const session = sessions[date] || {};
    const present = countPresent(session);
    const notReacted = activePlayers.filter((id) => !(id in session)).length;
    return { present, notReacted, reactions: Object.keys(session).length };
  };

  const remove = (date: number) => {
    const saved = sessions[date];
    const { reactions } = stats(date);
    removeSessionDate(date);
    toast(`${dayjs.unix(date).format("D MMMM")} verwijderd${reactions ? ` (${reactions} ${reactions === 1 ? "reactie" : "reacties"})` : ""}`, {
      action: { label: "Ongedaan maken", onClick: () => restoreSessionDate(date, saved) },
    });
  };

  return (
    <PageShell>
      <BeheerNav />

      <div className="mt-4 mb-1 flex items-center justify-between">
        <h3 className="page-title m-0 text-xl font-bold">Sessies</h3>
        <Button size="sm" className="max-md:rounded-full" onClick={() => setAddOpen(true)}>
          <PlusIcon /> Sessie
        </Button>
      </div>
      <p className="mut m-0 mb-2 text-[12.5px] text-muted-foreground">
        {filteredDates.length} komende speeldatums · {last.format("dddd HH:mm")}
      </p>

      {filteredDates.length > 0 && (
        <div className="adm-list">
          {rows.map(({ item: date, key, enter, leaving }) => {
            const s = stats(date);
            return (
              <div key={key} className={cn("week-row adm-row min-h-[60px]", enter && "row-enter", leaving && "row-leave")}>
                <Link href={`/${activeSeason}/${date}`} className="flex flex-1 flex-col py-2">
                  <span>{dayjs.unix(date).format("dd D MMMM")}</span>
                  <span className="meta mut text-[12.5px] text-muted-foreground">
                    {s.present}/{limit} aanwezig · {s.notReacted} nog niet gereageerd
                  </span>
                </Link>
                <span className="rr flex items-center gap-3">
                <Badge variant={s.present < 6 ? "red" : s.present < 10 ? "amber" : "green"} className="cnt w-[3.2rem]">
                  {s.present}/{limit}
                </Badge>
                <DropdownMenu modal={false}>
                  <DropdownMenuTrigger asChild>
                    <Button variant="ghost" size="icon" className="-mr-2" aria-label={`Acties voor ${dayjs.unix(date).format("D MMMM")}`}>
                      <EllipsisIcon className="size-5" />
                    </Button>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent align="end" className="menu2">
                    <DropdownMenuItem asChild>
                      <Link href={`/${activeSeason}/${date}`}>Bekijk sessie</Link>
                    </DropdownMenuItem>
                    <DropdownMenuItem variant="destructive" asChild onSelect={() => remove(date)}>
                      <a role="menuitem">Verwijderen</a>
                    </DropdownMenuItem>
                  </DropdownMenuContent>
                </DropdownMenu>
                </span>
              </div>
            );
          })}
        </div>
      )}

      <AddSessionDialog
        open={addOpen}
        onOpenChange={setAddOpen}
        suggested={suggested}
        existing={allDates}
        onAdd={(date) => {
          addSessionDate(date);
          toast(`${dayjs.unix(date).format("dd D MMMM HH:mm")} toegevoegd`);
        }}
      />
    </PageShell>
  );
};

type AddSessionDialogProps = {
  open: boolean
  onOpenChange: (open: boolean) => void
  suggested: dayjs.Dayjs
  existing: number[]
  onAdd: (date: number) => void
}

/** Sessie toevoegen: datum (een week na de laatste) en tijd (zelfde als de laatste) staan al ingevuld. */
const AddSessionDialog = ({ open, onOpenChange, suggested, existing, onAdd }: AddSessionDialogProps) => {
  const [date, setDate] = useState("");
  const [time, setTime] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [wasOpen, setWasOpen] = useState(false);

  if (open && !wasOpen) {
    setWasOpen(true);
    setDate(suggested.format("YYYY-MM-DD"));
    setTime(suggested.format("HH:mm"));
    setError(null);
  }
  if (!open && wasOpen) setWasOpen(false);

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    const value = dayjs(`${date}T${time}`);
    if (!date || !time || !value.isValid()) return setError("Geen geldige datum, zijn datum en tijd goed ingevoerd?");
    if (existing.includes(value.unix())) return setError("Deze sessie bestaat al.");
    onAdd(value.unix());
    onOpenChange(false);
  };

  return (
    <ResponsiveDialog open={open} onOpenChange={onOpenChange} title="Sessie toevoegen" description="Standaard een week na de laatste speeldatum, op dezelfde tijd.">
      <form onSubmit={submit} className="flex flex-col gap-3">
        <div className="flex flex-col gap-1.5">
          <Label htmlFor="new-date">Datum</Label>
          <Input id="new-date" type="date" value={date} onChange={(e) => setDate(e.target.value)} />
        </div>
        <div className="flex flex-col gap-1.5">
          <Label htmlFor="new-time">Tijd</Label>
          <Input id="new-time" type="time" value={time} onChange={(e) => setTime(e.target.value)} />
        </div>
        {error && <p className="m-0 text-sm text-destructive animate-in fade-in-0">{error}</p>}
        <div className="flex gap-2 pt-1">
          <Button type="button" variant="outline" size="lg" className="flex-1" onClick={() => onOpenChange(false)}>Annuleren</Button>
          <Button type="submit" size="lg" className="flex-1">Toevoegen</Button>
        </div>
      </form>
    </ResponsiveDialog>
  );
};

export default SessionManagement;
