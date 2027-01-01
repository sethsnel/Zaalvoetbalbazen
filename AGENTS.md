# AGENTS.md

Lees eerst [CLAUDE.md](CLAUDE.md) voor de bestaande projectspecifieke instructies, waaronder veilig testen in mockmodus, UI-conventies en het beperken van pushes. Die instructies blijven van kracht.

## Repositorycontext en werkwijze

- Lees de [actuele architectuur](docs/architecture.md) en relevante lokale instructies voordat je code aanpast. Controleer de code en manifests als documentatie verouderd blijkt.
- Maak voor grotere features een kort, featurespecifiek plan volgens de [plannenconventie](docs/plans/README.md) in de branch/worktree waarin je de feature ontwikkelt. Eenvoudige, kleine fixes hebben geen apart plan nodig.
- Stel bij wezenlijke architectuurkeuzes een [ADR](docs/adr/README.md) voor. Zet de status pas op Accepted na akkoord van de eigenaar. Verzin geen historische motivatie.
- Houd documentatie actueel bij veranderingen in gedrag, dependencies, interfaces of architectuur. Feiten horen in architectuurdocumentatie, blijvende besluiten in ADR's en tijdelijke voortgang in featureplannen.
- Volg de bestaande package manager en verificatie-instructies; rapporteer uitsluitend daadwerkelijk uitgevoerde controles en eventuele beperkingen.
- Commit geen geheimen, persoonsgegevens of productieconfiguratiewaarden. Werk met veilige testdata; vermeld geen gevoelige informatie in plannen of ADR's.
