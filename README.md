# Yalla, le libanais

Une appli web pour apprendre à parler libanais depuis le français, dix minutes par jour. Elle s'installe sur le téléphone, marche sans réseau et ne demande pas de compte. La progression reste sur l'appareil de chacun.

## Ce que contient le dépôt

| Dossier | Contenu |
| --- | --- |
| `docs/` | Le site en ligne, fabriqué par `build/web.js`. Ne pas modifier à la main. |
| `site/` | Le code de l'appli (HTML, CSS, JavaScript sans dépendance). |
| `web/` | Ce qui ne sert qu'à la version en ligne : icônes, polices, licences, QR code. |
| `build/contenu.js` | **Le cours** : mots, dialogues, verbes, sons, alphabet. |
| `src/phon.js` | Transcription vers phonèmes. Doit rester identique à `site/js/phon.js`. |

## Corriger le cours

1. Modifier `build/contenu.js`.
2. `node build/plan.js` met à jour les données.
3. Si une transcription a changé, régénérer les sons avec `python3 build/sons.py` (il faut le modèle vocal, voir `build/tts.py`).
4. `node build/web.js https://benjaminb17.github.io/yalla/` refait `docs/`.

Les appareils qui ont installé l'appli prennent la nouvelle version à leur prochaine ouverture avec du réseau.

## Limites connues

- Le cours a été écrit avec une IA et n'a pas été relu par un locuteur natif. Le drapeau dans l'appli sert à noter les erreurs.
- Les voix sont artificielles, contrôlées par une reconnaissance vocale libanaise et non à l'oreille.

Éléments tiers et licences : [`docs/LICENCES.txt`](docs/LICENCES.txt).
