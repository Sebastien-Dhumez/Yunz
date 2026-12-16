# Yunz 0.3 · Les Cendres de Vesper

## Première partie

Ouvrir `dist/index.html` dans un navigateur moderne, ou jouer depuis le site sur téléphone. Tous les décors, les personnages, la police et la bande-son sont intégrés au document. Le premier geste lance l’audio si le navigateur l’autorise. Après le chargement, l’expédition fonctionne sans requête réseau. Pour une ouverture à froid sans réseau, conserver le fichier HTML et l’ouvrir dans un navigateur qui exécute les fichiers locaux.

- Au toucher, diriger Néri avec le stick, maintenir le bouton rouge pour enchaîner les frappes, esquiver avec le bouton violet et lancer le sort avec le bouton orange.
- Au clavier, utiliser les flèches, ZQSD ou WASD, puis J pour frapper, Espace pour esquiver et K pour le sort et M pour la carte. Échap ouvre la pause.
- Esquiver dans les 1,2 seconde après une frappe pour laisser un double à l’emplacement de départ. Le troisième coup est le plus puissant. Une esquive parfaite donne à l’Écho toute sa puissance. Attaquer le gardien de deux côtés avec Néri et son Écho pour l’étourdir.
- Le bouton Grimoire ouvre le guide et le bestiaire animé. En pleine expédition, les mêmes pages sont accessibles via Pause puis Guide.

## Explorer les trois secteurs

La caméra suit Néri dans les deux axes sur une surface de 3 840 × 2 160 unités par secteur. Seule la partie visible du décor et ses abords sont dessinés. Après chaque affrontement, suivre la flèche dorée jusqu’au site suivant. La vitesse augmente pendant le trajet. On peut traverser les éléments du décor, qui s’estompent au passage du personnage.

Toucher la mini-carte ou appuyer sur **M** pour ouvrir la carte du secteur. Le losange cyan représente Néri. La carte montre les cinq lieux, la zone visible et les six coffres. Entre les combats, le bouton **Rejoindre le lieu** active la marche guidée. Toucher un coffre fermé sur la carte dirige Néri vers lui. Le stick, une touche de déplacement ou une attaque rend le contrôle manuel. Entrer dans le prochain lieu ouvre le combat et arrête le guidage.

Chaque coffre s’ouvre au contact une seule fois par expédition. Il rend jusqu’à 12 PV et ajoute 10 fragments au bilan. Les trajets et les coffres ouverts sont conservés dans la sauvegarde. La marche guidée doit être relancée après une pause.

## Campagne et sanctuaire

Chaque secteur relie cinq lieux de combat sur une seule carte. Vaincre son gardien ouvre le suivant. L’écran Campagne permet de revenir dans un secteur déjà exploré entre deux expéditions. Les deux choix de pouvoirs de chaque partie sont temporaires. En troisième salle, prendre le soin de 25 PV ou défier l’Autel du sang. La voie dangereuse ajoute une horde et accorde un tirage d’équipement et une relique qui renforce les Échos.

Les salles franchies rapportent chacune 20 fragments. La deuxième garantit un tirage d’équipement et la victoire en ajoute un. Une fois les trois pièces du secteur obtenues, les récompenses suivantes donnent des fragments. Le bilan crédite aussi les gains de la partie en cas de défaite. Le niveau de Néri monte jusqu’à 20.

Dans Sanctuaire puis Équipement, toucher une pièce pour la comparer, l’équiper, la protéger du recyclage ou la renforcer jusqu’à +3. L’autel débloque quatre rangs de bénédictions. Au rang 4, choisir entre Brasier et Nova funèbre dans Sort actif. Les modifications d’équipement, de rang et de sort s’appliquent à l’expédition suivante.

Le reliquaire s’ouvre après la première salle. Il recueille un fragment par heure d’absence et une rune toutes les six heures, dans la limite de douze heures. Revenir au sanctuaire pour les récupérer. Deux runes débloquent une écharpe bleue.

## Sauvegarde

La progression est locale à chaque navigateur et adresse. Pour changer d’appareil ou passer du fichier HTML au site, choisir **Réglages → Exporter** dans la version de départ, puis **Réglages → Importer** dans la nouvelle. Vérifier le fichier avant de confirmer le remplacement. Une sauvegarde de la 0.1 ou de la 0.2 est convertie au chargement, y compris si un combat est suspendu. L’ancien jeu ne sait pas lire la nouvelle sauvegarde. Certains navigateurs refusent le stockage des fichiers locaux. Utiliser alors l’export manuel avant de fermer.

## Déploiement automatique sur Vercel

Le projet est statique et la configuration est versionnée dans `vercel.json`. Le projet Vercel doit être relié au dépôt GitHub à sa racine avec `main` comme branche de production. Aucune clé, variable d’environnement ou base de données n’est nécessaire.

| Réglage | Valeur |
| --- | --- |
| Racine | `.` |
| Framework | Other |
| Installation | Ignorée |
| Construction | `node tools/build.mjs` |
| Dossier publié | `dist` |

La construction régénère `dist/index.html` depuis les sources, contrôle la syntaxe du script embarqué et intègre toutes les ressources. Garder les tests en dehors de `dist`. Les sauvegardes ne sont pas partagées entre deux domaines. Pour conserver sa progression, utiliser l’adresse de production stable ou le transfert JSON.

## Reconstruction et tests

Utiliser Node.js 20 ou plus récent. Aucun paquet à télécharger. Depuis la racine du dossier, lancer les contrôles et la reconstruction.

```sh
sh tools/check.sh
```

Sous Windows, exécuter séparément les quatre dernières commandes du script. Pour une simple reconstruction, `node tools/build.mjs` suffit. Le script historique `python3 tools/build.py` reproduit également le document. Le résultat est `dist/index.html`. Pour examiner les tailles d’écran, copier ce fichier sous le nom `tests/play.html` puis ouvrir `tests/mobile.html`. Le simulateur facultatif `tests/economie.html` est indépendant. Il ne modifie aucun profil et ne déclenche aucun achat.

- `src/world.js` décrit les lieux et les trajets. `src/terrain.js`, `src/monuments.js` et `src/atlas.js` dessinent le paysage et les cartes.
- `src/voyage.js` gère les combats, les tirages par graine et les choix de salle à 60 pas par seconde.
- `src/rpg.js` définit campagne, caractéristiques, butin, progression et forge.
- `src/scenery.js`, `src/sprites.js` et `src/effects.js` dessinent en mémoire les arènes, les personnages et les effets.
- `src/audio.js` synthétise musique, ambiances et bruitages via Web Audio.
- `src/main.js` traite les commandes, les écrans et le rendu. `src/ui.js` contient les menus et le bestiaire.
- `src/profile.js` gère le reliquaire et la sauvegarde locale de schéma 2 sous la clé historique `yunz.profile.v1`, avec copie de secours.
- `assets/manifest.json` décrit les ressources. La licence de la police Nunito est incluse dans le dossier.

Cette version est un prototype solo. Il n’y a ni compte de jeu, ni synchronisation en ligne, ni paiement, ni publicité intégrée.
