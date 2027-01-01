# Featureplannen

Maak voor grotere wijzigingen een `docs/plans/<feature-slug>.md` in de eigen featurebranch/worktree. Elke parallelle feature heeft een eigen plan; gebruik niet één gedeelde globale `plan.md`. Een worktree is een aparte werkdirectory voor zijn branch.

Houd het plan beknopt en vink de stappen af naarmate het werk vordert. Commit het plan in de featurebranch wanneer review, continuïteit of overdracht ermee geholpen is. Kleine, eenvoudige wijzigingen hebben geen apart plan nodig.

Verwijder het tijdelijke plan bij afronding vóór de merge, of archiveer het uitdrukkelijk in `docs/plans/archive/` wanneer de geschiedenis waarde heeft. Leg blijvende architectuurbesluiten vast als ADR en werk geverifieerde architectuurwijzigingen bij in het architectuurdocument. Neem geen geheimen of gevoelige gegevens op.

## Sjabloon

```markdown
# Featurenaam

## Doelen
- ...

## Buiten scope
- ...

## Stappen
- [ ] Onderzoeken en aannames controleren
- [ ] De afgesproken wijziging implementeren
- [ ] Acceptatiecriteria verifiëren en documentatie bijwerken

## Acceptatiecriteria
- ...

## Verificatie
- Uitgevoerde commando's/controles, werkelijke uitkomsten en wat niet geverifieerd is.

## Open vragen
- ...
```
