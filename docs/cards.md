# DEADLINE Cards

Les clients affichent les cartes, mais le serveur reste l'autorite pour valider les effets. Chaque carte expose un champ `asset` pret pour les futurs PNG places dans `apps/web/public/assets/cards/`.

## Hazards

| Nom | Code | Effet serveur | Asset |
| --- | --- | --- | --- |
| Crash | `hazard-crash` | `accident` | `/assets/cards/crash.png` |
| Controle routier | `hazard-road-control` | `speed-limited` | `/assets/cards/controle-routier.png` |
| Traffic Jam | `hazard-traffic-jam` | `stopped` | `/assets/cards/traffic-jam.png` |
| Reservoir vide | `hazard-empty-tank` | `out-of-fuel` | `/assets/cards/reservoir-vide.png` |
| Court-circuit | `hazard-short-circuit` | `flat-tire` | `/assets/cards/court-circuit.png` |

## Repairs

| Nom | Code | Annule | Asset |
| --- | --- | --- | --- |
| Refill | `repair-refill` | `out-of-fuel` | `/assets/cards/refill.png` |
| Garage | `repair-garage` | `accident` | `/assets/cards/garage.png` |
| Quick Fix | `repair-quick-fix` | `flat-tire` | `/assets/cards/quick-fix.png` |
| Deviation | `repair-deviation` | `stopped` | `/assets/cards/deviation.png` |
| Documents OK | `repair-documents-ok` | `speed-limited` | `/assets/cards/documents-ok.png` |

## Shields

| Nom | Code | Immunise contre | Asset |
| --- | --- | --- | --- |
| VIP Pass | `shield-vip-pass` | `speed-limited` | `/assets/cards/vip-pass.png` |
| Reserve Nitro | `shield-reserve-nitro` | `out-of-fuel` | `/assets/cards/reserve-nitro.png` |
| Pneus RunFlat | `shield-pneus-runflat` | `flat-tire` | `/assets/cards/pneus-runflat.png` |
| Reflex Mode | `shield-reflex-mode` | `accident` | `/assets/cards/reflex-mode.png` |
| Emergency Lane | `shield-emergency-lane` | `stopped` | `/assets/cards/emergency-lane.png` |

## Distances

| Nom | Valeur | Code | Asset |
| --- | ---: | --- | --- |
| Sprint | 25 | `distance-sprint` | `/assets/cards/sprint.png` |
| Cruise | 50 | `distance-cruise` | `/assets/cards/cruise.png` |
| Overtake | 75 | `distance-overtake` | `/assets/cards/overtake.png` |
| Full Speed | 100 | `distance-full-speed` | `/assets/cards/full-speed.png` |
| Nitro Boost | 200 | `distance-nitro-boost` | `/assets/cards/nitro-boost.png` |

## Boosts

| Nom | Code | Effet serveur | Asset |
| --- | --- | --- | --- |
| Shortcut | `boost-shortcut` | `gps` | `/assets/cards/shortcut.png` |
| Double Shift | `boost-double-shift` | `clear-status` | `/assets/cards/double-shift.png` |
| Drafting | `boost-drafting` | `toll` | `/assets/cards/drafting.png` |
| Turbo Start | `boost-turbo-start` | `nitro` | `/assets/cards/turbo-start.png` |

## Events

| Nom | Code | Effet serveur | Asset |
| --- | --- | --- | --- |
| Black Ice | `event-black-ice` | `roadworks` | `/assets/cards/black-ice.png` |
| Roadworks | `event-roadworks` | `roadworks` | `/assets/cards/roadworks.png` |
| Rush Hour | `event-rush-hour` | `toll` | `/assets/cards/rush-hour.png` |
| Final Stretch | `event-final-stretch` | `nitro` | `/assets/cards/final-stretch.png` |
