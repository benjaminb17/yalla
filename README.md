# Yalla, le libanais

Une appli web pour apprendre à parler libanais depuis le français, dix minutes par jour. Elle s'installe sur le téléphone, marche sans réseau et ne demande pas de compte. La progression reste sur l'appareil de chacun.

## Ce que contient le dépôt

| Dossier | Contenu |
| --- | --- |
| `docs/` | Le site en ligne, fabriqué par `build/web.js`. Ne pas modifier à la main. |
| `site/` | Le code de l'appli (HTML, CSS, JavaScript sans dépendance). |
| `web/` | Ce qui ne sert qu'à la version en ligne : icônes, polices, licences, QR code. |
| `build/contenu.js` | **Le cours** : mots, dialogues, verbes, sons, alphabet. |
| `site/js/juge.js` | Le jugement de la prononciation. Mesures et limites : [`build/mesures.md`](build/mesures.md). |
| `site/js/relecture.js` | Le mode relecture (`#relecture`) : avis, notes vocales, enregistrements, envoi. |
| `site/js/boite.js` | L'envoi automatique des relectures vers un dépôt GitHub privé. |
| `web/oreille/` | Le modèle qui écoute l'élève, sur son appareil. |
| `src/phon.js` | Transcription vers phonèmes. Doit rester identique à `site/js/phon.js`. |

## Corriger le cours

1. Modifier `build/contenu.js`.
2. `node build/plan.js` met à jour les données.
3. Si une transcription a changé, chercher les meilleures prises avec `python3 build/choix.py` (environ 4 minutes), puis régénérer les sons avec `python3 build/sons.py` (il faut le modèle vocal, voir `build/tts.py`).
4. `node build/web.js https://benjaminb17.github.io/yalla/` refait `docs/`.

## Recevoir une relecture

**Automatique.** La page `#boite` de l'appli crée un lien d'invitation. Avec ce lien, avis et enregistrements arrivent au fur et à mesure dans le dépôt privé `yalla-retours`, dossier `retours/`. Le lien contient une clé GitHub limitée à ce dépôt : ne le donner qu'à la personne qui relit, et ne jamais l'écrire ici.

```bash
python3 build/relecture.py ../yalla-retours/retours
```

**Poser des questions.** `python3 build/questions.py` fabrique les questions affichées en haut de la relecture : un choix à toucher, et une comparaison de voix à l'aveugle. Les réponses arrivent avec le reste.

**À la main.** Sans ce lien, la personne ouvre `#relecture`, puis envoie un fichier `yalla-relecture-….txt`. Ne pas le mettre dans ce dépôt : il contient sa voix.

```bash
python3 build/relecture.py yalla-relecture-2026-12-25.txt
```

L'une ou l'autre commande liste les corrections, à reporter dans `build/contenu.js`, et contrôle chaque enregistrement. Pour mettre sa voix à la place de la voix de femme (`f`) ou d'homme (`m`), si elle l'a accepté :

```bash
python3 build/relecture.py yalla-relecture-2026-12-25.txt --poser f
```

`python3 build/relecture.py --retirer f` revient à la voix artificielle. Refaire ensuite `docs/`. À noter : `build/sons.py` régénère tous les sons et efface les voix posées.

Il faut `ffmpeg` et les paquets Python `numpy scipy soundfile lameenc onnxruntime kaldi-native-fbank`.

## Mise à jour des appareils

Les appareils qui ont installé l'appli prennent la nouvelle version à leur prochaine ouverture avec du réseau.

## Limites connues

- Le cours a été écrit avec une IA et n'a pas été relu par un locuteur natif. Le mode relecture et le drapeau servent à noter les erreurs.
- Les voix sont artificielles, contrôlées par une reconnaissance vocale libanaise et non à l'oreille.
- La correction orale ne juge ni le `7`, ni le `3`, ni le côté grave de `ṣ ṭ ḍ ẓ`, et n'a pas été essayée sur des élèves francophones.

Éléments tiers et licences : [`docs/LICENCES.txt`](docs/LICENCES.txt).
