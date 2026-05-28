# Cartes DEADLINE - mode classique

Le mode classique utilise uniquement le deck de base ci-dessous. Les clients affichent les cartes, mais le serveur reste l'autorite pour valider les effets.

Chaque carte expose un champ `asset` pret pour les futurs PNG places dans `apps/web/public/assets/cards/`. Le champ `i18n` prepare les prochaines langues.

## Demarrage

| Quantite | Ancien nom | Nom DEADLINE | Code | Effet serveur | Asset |
| ---: | --- | --- | --- | --- | --- |
| 14 | Feu vert | Ignition | `defense-ignition` | `stopped` | `/assets/cards/ignition.png` |

## Dangers

| Quantite | Ancien nom | Nom DEADLINE | Code | Effet serveur | Asset |
| ---: | --- | --- | --- | --- | --- |
| 5 | Feu rouge | Cale | `hazard-stalled` | `stopped` | `/assets/cards/cale.png` |
| 4 | Limite de vitesse | Embouteillage | `hazard-traffic-jam` | `speed-limited` | `/assets/cards/embouteillage.png` |
| 3 | Panne d'essence | A sec | `hazard-empty-tank` | `out-of-fuel` | `/assets/cards/a-sec.png` |
| 5 | Accident | Breakdown | `hazard-breakdown` | `accident` | `/assets/cards/breakdown.png` |
| 3 | Creve | Crevaison | `hazard-flat-tire` | `flat-tire` | `/assets/cards/crevaison.png` |

## Reparations

| Quantite | Ancien nom | Nom DEADLINE | Code | Annule | Asset |
| ---: | --- | --- | --- | --- | --- |
| 6 | Reparation | Garage | `repair-garage` | `accident` | `/assets/cards/garage.png` |
| 6 | Roue de secours | Quick Fix | `repair-quick-fix` | `flat-tire` | `/assets/cards/quick-fix.png` |
| 6 | Essence | Refill | `repair-refill` | `out-of-fuel` | `/assets/cards/refill.png` |
| 6 | Fin de limitation | Back on Track | `repair-back-on-track` | `speed-limited` | `/assets/cards/back-on-track.png` |

## Distances

| Quantite | Ancien nom | Nom DEADLINE | Valeur | Code | Asset |
| ---: | --- | --- | ---: | --- | --- |
| 10 | 25 km | Sprint | 25 | `distance-sprint` | `/assets/cards/sprint.png` |
| 10 | 50 km | Cruise | 50 | `distance-cruise` | `/assets/cards/cruise.png` |
| 10 | 75 km | Overtake | 75 | `distance-overtake` | `/assets/cards/overtake.png` |
| 12 | 100 km | Full Speed | 100 | `distance-full-speed` | `/assets/cards/full-speed.png` |
| 4 | 200 km | Nitro Boost | 200 | `distance-nitro-boost` | `/assets/cards/nitro-boost.png` |

## Boucliers

| Quantite | Ancien nom | Nom DEADLINE | Code | Immunise contre | Asset |
| ---: | --- | --- | --- | --- | --- |
| 1 | Botte citerne | Reserve Nitro | `shield-reserve-nitro` | `out-of-fuel` | `/assets/cards/reserve-nitro.png` |
| 1 | Increvable | Pneus RunFlat | `shield-pneus-runflat` | `flat-tire` | `/assets/cards/pneus-runflat.png` |
| 1 | As du volant | Reflex Mode | `shield-reflex-mode` | `accident` | `/assets/cards/reflex-mode.png` |
| 1 | Vehicule prioritaire | VIP Pass | `shield-vip-pass` | `stopped` | `/assets/cards/vip-pass.png` |
