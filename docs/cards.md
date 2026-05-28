# Cartes DEADLINE

Les clients affichent les cartes, mais le serveur reste l'autorite pour valider les effets. Chaque carte expose un champ `asset` pret pour les futurs PNG places dans `apps/web/public/assets/cards/`.

Le champ `i18n` prepare les prochaines langues. La version affichee par defaut est le francais.

## Dangers

| Nom | Code | Effet serveur | Asset |
| --- | --- | --- | --- |
| Crash | `hazard-crash` | `accident` | `/assets/cards/crash.png` |
| Controle routier | `hazard-road-control` | `speed-limited` | `/assets/cards/controle-routier.png` |
| Embouteillage | `hazard-traffic-jam` | `stopped` | `/assets/cards/traffic-jam.png` |
| Reservoir vide | `hazard-empty-tank` | `out-of-fuel` | `/assets/cards/reservoir-vide.png` |
| Court-circuit | `hazard-short-circuit` | `flat-tire` | `/assets/cards/court-circuit.png` |

## Reparations

| Nom | Code | Annule | Asset |
| --- | --- | --- | --- |
| Plein express | `repair-refill` | `out-of-fuel` | `/assets/cards/refill.png` |
| Garage | `repair-garage` | `accident` | `/assets/cards/garage.png` |
| Quick Fix | `repair-quick-fix` | `flat-tire` | `/assets/cards/quick-fix.png` |
| Deviation | `repair-deviation` | `stopped` | `/assets/cards/deviation.png` |
| Documents OK | `repair-documents-ok` | `speed-limited` | `/assets/cards/documents-ok.png` |

## Boucliers

| Nom | Code | Immunise contre | Asset |
| --- | --- | --- | --- |
| VIP Pass | `shield-vip-pass` | `speed-limited` | `/assets/cards/vip-pass.png` |
| Reserve Nitro | `shield-reserve-nitro` | `out-of-fuel` | `/assets/cards/reserve-nitro.png` |
| Pneus RunFlat | `shield-pneus-runflat` | `flat-tire` | `/assets/cards/pneus-runflat.png` |
| Mode reflexe | `shield-reflex-mode` | `accident` | `/assets/cards/reflex-mode.png` |
| Voie d'urgence | `shield-emergency-lane` | `stopped` | `/assets/cards/emergency-lane.png` |

## Distances

| Nom | Valeur | Code | Asset |
| --- | ---: | --- | --- |
| Sprint | 25 | `distance-sprint` | `/assets/cards/sprint.png` |
| Croisiere | 50 | `distance-cruise` | `/assets/cards/cruise.png` |
| Depassement | 75 | `distance-overtake` | `/assets/cards/overtake.png` |
| Plein Gaz | 100 | `distance-full-speed` | `/assets/cards/full-speed.png` |
| Boost Nitro | 200 | `distance-nitro-boost` | `/assets/cards/nitro-boost.png` |

## Boosts

| Nom | Code | Effet serveur | Asset |
| --- | --- | --- | --- |
| Raccourci | `boost-shortcut` | `gps` | `/assets/cards/shortcut.png` |
| Double relais | `boost-double-shift` | `clear-status` | `/assets/cards/double-shift.png` |
| Aspiration | `boost-drafting` | `toll` | `/assets/cards/drafting.png` |
| Depart turbo | `boost-turbo-start` | `nitro` | `/assets/cards/turbo-start.png` |

## Evenements

| Nom | Code | Effet serveur | Asset |
| --- | --- | --- | --- |
| Verglas surprise | `event-black-ice` | `roadworks` | `/assets/cards/black-ice.png` |
| Travaux | `event-roadworks` | `roadworks` | `/assets/cards/roadworks.png` |
| Heure de pointe | `event-rush-hour` | `toll` | `/assets/cards/rush-hour.png` |
| Derniere ligne droite | `event-final-stretch` | `nitro` | `/assets/cards/final-stretch.png` |
