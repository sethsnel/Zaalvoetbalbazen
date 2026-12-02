import { NextPage } from "next";
import { useRef, useState } from "react";

import { useAppSettings } from "../lib/appSettingsDBO";
import PageShell from "../components/pageShell"
import BeheerNav from "../components/beheerNav";
import { Button } from "@/components/ui/button";
import { Card, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { PageTitle } from "@/components/ui/page-title";

const SeizoenenBeheer: NextPage = () => {
  const newSeasonInput = useRef<HTMLInputElement | null>(null);
  const [newSeason, setNewSeason] = useState("");
  const { appSettings, addSeason, setCurrentSeason } = useAppSettings("");

  return (
    <PageShell>
      <BeheerNav />
      <PageTitle className="mt-4 mb-3">Seizoenen</PageTitle>
      <Card className="flex flex-col gap-2 p-4">
        <Label htmlFor="current-season">Huidige seizoen</Label>
        <select
          id="current-season"
          className="h-11 w-full rounded-md border border-input bg-background px-3 text-base text-foreground shadow-xs outline-none focus-visible:ring-[3px] focus-visible:ring-ring dark:bg-input/30"
          value={appSettings.activeSeason}
          onChange={(season) => setCurrentSeason(season.currentTarget.value)}
        >
          {Object.keys(appSettings.seasons).map((season) => (
            <option key={season} value={season}>
              {decodeURI(season)}
            </option>
          ))}
        </select>
      </Card>

      <Card className="mt-4 flex flex-col gap-2 p-4">
        <CardTitle className="page-section-title">Seizoen toevoegen</CardTitle>
        <Input ref={newSeasonInput} aria-label="Naam van het seizoen" placeholder="bv. 2027-2028" value={newSeason} onChange={(e) => setNewSeason(e.target.value)} />
        <Button
          size="lg"
          className="mt-1"
          onClick={() => {
            if (newSeason.trim()) {
              addSeason(newSeason.trim());
              setNewSeason("");
            }
          }}
          disabled={!newSeason.trim()}
        >
          Seizoen toevoegen
        </Button>
      </Card>
    </PageShell>
  );
};

export default SeizoenenBeheer;
