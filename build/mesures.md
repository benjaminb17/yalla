# Mesures

## Correction de la prononciation (`site/js/juge.js`)

L'oreille est ZIPA, un modèle qui écrit les sons entendus. Le juge aligne la phrase attendue sur ce qui a été entendu.
`ecart` = distance moyenne par son entre « ce que l'oreille aurait écrit » et la phrase attendue ; 0 = parfait.

Voix d'essai : les sons du cours (artificiels), des mots isolés en arabe standard dits par 20 personnes, 50 répliques palestiniennes spontanées. Ces deux derniers jeux ont servi à mesurer, ils ne sont pas dans ce dépôt.

| Essai | Cas | bon | presque | autre phrase | non |
| --- | --- | --- | --- | --- | --- |
| Cours, bonne phrase | 262 | 96,2 % | 1,5 % | 0,8 % | 1,5 % |
| Cours, phrase très courte | 43 | 88,4 % | 2,3 % | | 9,3 % |
| Cours, phrase jumelle attendue (kîfak / kîfik) | 299 | 4,7 % | 0,3 % | 87,6 % | 7,4 % |
| Cours, autre phrase au hasard | 1043 | 0 % | 0,8 % | 0,2 % | 99,0 % |
| Mots humains, bon mot | 210 | 94,3 % | 4,8 % | | 1,0 % |
| Mots humains, autre mot | 840 | 1,2 % | 6,4 % | | 92,4 % |
| Répliques humaines, bonne | 50 | 94,0 % | 2,0 % | | 4,0 % |
| Répliques humaines, autre | 194 | 1,0 % | 9,3 % | | 89,7 % |

Son par son (voix du cours, un son changé dans la phrase attendue) : 78 % des sons faux signalés ; 1,7 % de lettres signalées à tort sur le cours, 2,6 % sur les mots humains, 9,2 % sur les répliques rapides.

Le r au fond de la gorge à la place du r roulé : 16 signalés sur 22 (voix du cours, un `gh` jugé comme un `r`).

### Ce que l'oreille ne sépare pas

Aire sous la courbe sur mots humains, 1 = parfait, 0,5 = hasard. Trop faible ou trop instable pour juger un élève, donc l'appli dit « pas jugé ».

| Paire | Voix du cours | Mots humains |
| --- | --- | --- |
| 7 / h | 0,59 | 0,92 |
| 7 / kh | 0,97 | 0,81 |
| s / ṣ | 0,90 | 0,60 |
| t / ṭ | 0,81 | 0,86 |
| 3 / 2 | 0,40 | pas assez de cas |

Un 7 dit « kh » n'est pas signalé non plus. Aucun enregistrement d'élève francophone n'était disponible : le comportement sur un vrai élève n'est pas mesuré.

## Réentraîner la voix du cours

Le modèle (5,73 millions de paramètres, Apache 2.0) est publié avec ses poids réentraînables. Essai du 25 décembre 2026 sur 4 cœurs, sans carte graphique, avec une voix cible simulée (la voix de femme décalée de 14 % en hauteur et en timbre), et 40 phrases jamais vues pour mesurer :

| Phrases | Durée de voix | Écart avant | Écart après 45 s |
| --- | --- | --- | --- |
| 60 | 77 s | 0,666 | 0,555 |
| 400 | 550 s | 0,666 | 0,526 |

Script : `build/essai_voix.py`. Le réentraînement tourne donc ici (0,4 s par pas). Ce que cela ne montre pas : une vraie voix est plus difficile (il faut aligner chaque son sur l'enregistrement), et un écart plus petit ne garantit pas une meilleure prononciation. Avant de remplacer la voix, comparer à l'aveugle avec la personne qui relit.

## Voix du cours, après la première relecture (26 décembre 2026)

La première relecture par une oreille libanaise a surtout mis en cause la voix, et d'abord celle d'homme.

**Le « -ik » disait « -ak ».** Dans les deux voix, « kîfik ? » (à une femme) sortait « kîfak ». Mesure physique, deuxième résonance de la voyelle finale, tous les mots d'un seul tenant du cours :

| Voix | -ak | -ik, avant | -ik, après | -ik qui sonnent comme -ak |
| --- | --- | --- | --- | --- |
| Femme | 1724 Hz | 1729 Hz | 2148 Hz | 9 sur 11, puis 0 |
| Homme | 1419 Hz | 1543 Hz | 1889 Hz | 8 sur 11, puis 2 |

Correction : le modèle reçoit `ɪ` au lieu de `i` dans la dernière syllabe fermée (`pourVoix` dans `src/phon.js`, `coder` dans `build/choix.py`).

Contrôle sur 120 sons tirés au hasard, avec une transcription libanaise qui n'a pas servi au réglage : lettres fausses 7,3 puis 7,8 % (homme), 4,5 puis 4,8 % (femme). Soit une ou deux lettres d'écart : pas de changement visible hors des « -ik », que cette transcription ne peut pas distinguer (même orthographe arabe).

**Ce qui n'a pas marché.** Le même code dans tout le mot : la même transcription passe de 4,5 à 6,7 % de lettres fausses sur la voix de femme (bi7ké tire vers bî7ké). Dire le mot dans une phrase puis le découper : pas mieux.

**Pas prouvé.** L'oreille automatique entend « éy » pour « ê », la mesure physique ne le confirme pas. Le nouveau code du ê n'est donc posé que sur six mots signalés, en attendant l'avis de la relecture.

**Voix d'homme.** Rapport harmoniques/bruit sur douze mots : 9,6 dB, contre 17,2 pour la voix de femme. La voix de femme rendue grave donne 16,0 dB. Aucune mesure ne dit laquelle est la plus agréable : comparaison à l'aveugle dans la relecture. D'ici là, la voix de femme est celle par défaut, sauf pour les personnages masculins.

**Limite de l'oreille du correcteur.** Elle jugeait « bons » presque tous les mots signalés. Elle sert à corriger un élève, pas à valider la voix du cours.
