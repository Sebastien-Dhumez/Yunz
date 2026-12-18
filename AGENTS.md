# Reprise de Yunz

Lire le brief dans `Prompt_Yunz.md` et les limites dans `CHANGELOG.md`. Conserver la direction gothique de Vesper. Tester la version de départ avec les commandes du README. Préserver les données de sauvegarde existantes, écrire une migration testée si le schéma évolue. Modifier les sources puis reconstruire l’export. Ne pas modifier le HTML compilé à la main.

Garder le moteur déterministe et les effets indépendants. Préserver la compatibilité tactile, tester 360 × 800 et 844 × 390 avec une attention particulière aux encoches. Maintenir le jeu autonome. À chaque jalon, vérifier les cinq secteurs de Vesper, la voie du soin, l’Autel du sang, les 15 paires de pouvoirs et la reprise sans double attribution des gains.

Garder la caméra libre sur les deux axes et les cinq secteurs continus. Contrôler les trajets et les coffres. Préserver les vagues des sauvegardes 0.1 à 0.3 jusqu’au lieu suivant.

Depuis la version 0.4.0, isoler les tirages de cristaux dans `src/shards.js` pour préserver ceux des combats. Vérifier les quatre portées de l’Aimant d’âme, le bonus des deux sorts et la reprise en plein vol avec `node tests/shards.cjs`. Vérifier la construction Vercel depuis la racine avec `node tools/build.mjs` et exécuter `sh tools/check.sh` avant livraison.

Depuis la version 0.4.1, chaque fin de manche doit conserver les commandes et les gains. Vérifier les quatre trajets, les choix automatiques et manuels, les détours vers les coffres et la reprise avec `node tests/transitions.cjs` et `node tests/guide.cjs`.

Depuis la version 0.5.0, vérifier Néri et Orin dans les Forges, les attaques de chaînes, la reprise de la garde d’Orin et le duel libre via `node tests/forge.cjs` et `node tests/campaign.cjs`. Un duel ne doit jamais entrer dans `Profile.data.run`. Le héros d’une partie est celui de `run.loadout`. Conserver les imports des profils de schémas 1 et 2.

Depuis la version 0.6.0, garder les tirages des équipements séparés du combat et des cristaux. Contrôler les cinq plages de valeurs, la comparaison, les bonus en expédition, le recyclage et la reprise avec `node tests/loot.cjs` et `node tests/drops.cjs`. Préserver les profils de schéma 3 et les objets de collection.

Depuis la version 0.6.1, distinguer les pièces au sol ou en vol (`ground`) des pièces ramassées (`finds`). Préserver les portées des cristaux, le guidage jusqu’au butin et la liberté de mouvement après le gardien. Vérifier la reprise en vol et le départ avec et sans la pièce du gardien dans `tests/drops.cjs` ainsi que les retours guidés dans `tests/guide.cjs`.

Depuis la version 0.6.2, comparer les pièces avec les valeurs du combat, en distinguant le prochain départ de l’expédition en cours. Vérifier les écarts, la forge et les réductions de durée avec `node tests/compare.cjs`. Contrôler les filtres, la réserve pleine, le retour à la pièce de départ et les exemples sans modification du profil avec `node tests/armory.cjs`.

Depuis la version 0.6.3, garder les identifiants de Néri (0), d’Orin (1) et de Lyra (2). Vérifier les deux modes de visée, les salves, les Échos et la reprise des étoiles en vol (`run.stars`) avec `node tests/lyra.cjs`. Une salve ne doit toucher chaque ennemi qu’une fois, même après import.

Depuis la version 0.7.0, accepter les profils de schéma 4 avec ou sans données de contrats et de familier. Vérifier les trois maîtrises, les coffres, les corbeaux, la reprise et le déblocage de Corvin avec `node tests/contracts.cjs`. Créditer chaque prime une seule fois au bilan, même en cas de défaite. Exclure les duels. Maintenir le guidage facultatif et son annulation au stick.

Depuis la version 0.8.0, vérifier les deux phases de la Tisseuse d’astres et la reprise de ses attaques avec `node tests/observatory.cjs`. Utiliser la même géométrie pour les marques au sol et les impacts. Garder les duels `#observatoire` et `#duel` accessibles sans déverrouillage de campagne.

Le schéma 5 ajoute le cinquième secteur. Tester la migration des schémas 1 à 4 sans renuméroter le butin. Les 18 pièces fixes occupent les identifiants 0 à 17. Le premier ennemi porte le numéro 1. Conserver les identifiants du butin généré à partir de 18. Le calcul avec `Loot.FIRST` et `Loot.ordinal` doit rester compatible avec la formule historique `15 + 3 * ((lootBase ?? 0) + e.id) + slot`, où `slot` vaut désormais `Loot.kind(o) % 3`.

Depuis la version 0.9.0, garder la Tour des Échos accessible dès l’accueil et via `#tour`. Vérifier les règles des étages et les gardiens avec `node tests/towerbattle.cjs`. Contrôler les pouvoirs, les gains, les records par héros et le Nimbe avec `node tests/tower.cjs`. Une victoire crédite une seule fois les fragments et l’expérience de l’étage, sans faire progresser les contrats ni les secteurs.

Le schéma 6 reprend les schémas 1 à 5. Conserver séparément la campagne (`data.run`), la Tour (`data.tower`) et les records (`data.records`). Tester l’export puis l’import avec les deux parties suspendues, en plein combat et après une victoire dans la Tour. Reprendre chaque mode sans modifier l’autre.

Depuis la version 0.10.0, vérifier les retouches de la Forge des braises avec `node tests/reforge.cjs`. Limiter les retouches au butin généré de la réserve. Préserver la protection, le rang, la rareté et les autres effets. Tester l’aperçu, l’essai contre le Veilleur et l’annulation sans dépense ni gain. Une double confirmation ne doit débiter qu’une fois le prix. Préserver les retouches des sauvegardes de schéma 6 et les deux parties suspendues.

Depuis la version 0.11.0, vérifier les cinq éléments avec `node tests/elements.cjs`. Préserver les dix effets sur les six types de butin et les plages du README. Appliquer le multiplicateur de faiblesse au seul bonus concerné et la résistance après l’armure. Contrôler les cumuls, la comparaison, les filtres par élément, les cinq gardiens à la forge et la reprise sans nouveau tirage.

Depuis la version 0.12.0, vérifier les sept emplacements avec `node tests/gear.cjs` et le sac avec `node tests/armory.cjs`. Garder l’ordre arme, armure, amulette, casque, bottes, anneau I et anneau II. Un même objet ne peut occuper les deux emplacements d’anneau. Tester la comparaison et le remplacement de chaque anneau séparément. Plafonner chaque résistance cumulée à 75 %.

Le schéma 7 reprend les schémas 1 à 6. Les anciens talismans deviennent des amulettes. Ajouter quatre cases vides au profil et aux équipements de campagne, y compris les pièces de départ d’une expédition suspendue. Garder les trois pièces de prêt de la Tour. Utiliser `Loot.kind(o)` pour le type. Les casques, bottes et anneaux portent respectivement `o.kind` égal à 3, 4 ou 5. Les deux emplacements d’anneau acceptent le type 5.

Vérifier sur les trois héros la tenue dans le sac (`#equipement`), l’essayage (`#tenues`), les déplacements, les attaques et les esquives. Le rendu en combat suit `run.loadout.gear`. Un essayage ne modifie ni le profil ni une expédition suspendue.

Depuis la 0.14.0, vérifier les onze entraînements des trois héros, le piqué et la résurrection avec `node tests/bestiary.cjs`. Préserver les anciennes vagues jusqu’au lieu suivant. Une sentinelle ranimée ne donne aucune seconde récompense. Garder la campagne et la Tour indépendantes des entraînements.

Tester les médailles avec `node tests/medals.cjs`. Le champ facultatif `data.hunts[hero][index]` du schéma 7 conserve le meilleur résultat, 0 sans victoire, 1 pour l’argent et 2 pour l’or. Garder les indices 0 à 8 des adversaires historiques, 9 pour la Gargouille et 10 pour le Sonneur.

Depuis la 0.15.0, vérifier les huit raccourcis du village et le retour à la place dans les deux orientations. Changer de héros et de tenue entre deux visites, puis contrôler que la reprise utilise toujours `run.loadout`. Tester aussi le réglage « Réduire les mouvements », le retour du son après mise en veille et la présence de Corvin quand il est activé.

Depuis la 0.16.0, vérifier le Clocher avec `node tests/belfry.cjs`, les records avec `node tests/watch.cjs` et l’accueil avec `node tests/village.cjs`. Garder le héros du défi indépendant de la campagne et de la Tour. Tester le retour du bestiaire et du sac ainsi que la collecte à la fontaine sans double attribution.

Le champ facultatif `data.watch` du schéma 7 contient les meilleurs temps par héros en centièmes, `times` pour toute victoire et `full` pour une victoire réunissant les deux objectifs. Zéro signifie qu’aucun temps n’a été enregistré. Seul le premier succès complet active automatiquement `wings`. Préserver le choix de masquer les ailes aux victoires suivantes.

Depuis la 0.17.0, vérifier les points, les prérequis et les imports avec `node tests/talents.cjs`, les combats avec `node tests/talentbattle.cjs` et le panneau avec `node tests/talentui.cjs`. Garder la sélection du panneau indépendante du héros actif. Un essai avec un talent verrouillé doit laisser intacts les choix du profil, les ressources et les deux parties suspendues.

Le champ facultatif `data.talents` du schéma 7 contient trois masques de neuf bits, dans l’ordre Néri, Orin, Lyra. Les bits 0 à 2 correspondent à l’attaque, 3 à 5 à l’Écho et 6 à 8 au sort. Chaque voie se remplit du premier rang au dernier. Vérifier la limite d’un point par palier atteint aux niveaux 1, 2, 3, 5, 8 et 12 pour chaque héros.

Conserver l’absence de ce champ sur les profils qui ne l’ont jamais utilisé. Figer les choix du héros dans `run.loadout.talents` au départ de la campagne. Une partie sans ce champ reste sans talents à la reprise. Ne pas importer les bonus du profil dans la Tour ni sur les tenues d’exemple. Vérifier le second Écho de Lyra en plein vol et le cumul avec Double spectral, qui donne une seconde répétition à 55 % sans en créer une troisième.

Depuis la 0.18.0, vérifier les configurations de talents et les records avec `node tests/talentsets.cjs`, les deux vagues avec `node tests/eclipsebattle.cjs` et les panneaux avec `node tests/eclipseui.cjs`. Contrôler la comparaison et son annulation, puis modifier et activer Crépuscule pendant une campagne suspendue. La reprise doit conserver les talents du départ.

Les champs facultatifs du schéma 7 suivent l’ordre Néri, Orin, Lyra. Garder `data.talents` pour Aube et appliquer les mêmes règles à `data.dusk` pour Crépuscule. Chaque héros reçoit le même nombre de points dans chaque configuration. `data.activeSets` contient trois indices, 0 pour Aube par défaut et 1 pour Crépuscule. `data.eclipse` conserve trois meilleurs temps de victoire en centièmes de seconde, 0 sans victoire. Vérifier l’export et l’import des six répartitions et le retour à un ancien profil sans conserver les valeurs du profil remplacé.

Dans `#eclipse`, passer d’Aube à Crépuscule après la première vague. Conserver les PV et recharger l’esquive et le sort. Vérifier que les prêts des configurations vides restent temporaires. Une défaite, un abandon ou une victoire plus lente préservent le record. Le défi ne modifie ni la campagne ni la Tour.
