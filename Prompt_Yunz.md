# Yunz · Les Cendres de Vesper

**Brief de développement à partir de la version 0.18.0**

Tu poursuis un hack’n’slash roguelite jouable sur navigateur mobile. Lis le README, lance les tests, puis repars des sources existantes. Prends en charge la conception, la programmation, les graphismes, les animations, les effets visuels, les bruitages, la composition musicale, l’interface et l’équilibrage. Travaille en français. Préserve les profils et les expéditions en cours. L’objectif à terme est une sortie sur Google Play et l’App Store. Attends une demande explicite pour engager une publication sur les stores ou activer des transactions.

## 1. Intention

> À Vesper, minuit dure depuis cent ans. Chaque soir, le Veilleur raye un nom du registre des vivants. Cette nuit, Néri a vu la plume s’arrêter sur le sien.

Néri franchit les grilles de Vesper pour arracher son nom au registre. Elle porte une longue écharpe rouge, une lame claire et une lanterne. Lorsqu’elle esquive, un double spectral reste derrière elle et répète sa dernière frappe. Le joueur doit pouvoir raconter comment il a attiré un gardien sur son Écho et l’a frappé dans le dos. Préserve ce geste distinctif à travers les futurs chapitres.

## 2. Déroulé d’une partie

Dès l’ouverture, présente le héros équipé sur la place animée de Vesper. Conserve les huit raccourcis latéraux en portrait et en paysage. Le village reflète les choix du prochain départ. **Reprendre** restaure le héros et la tenue de l’expédition suspendue.

Un appui sur Jouer doit suffire pour se retrouver dans l’arène. Les conseils apparaissent pendant l’action. Vise quelques minutes par expédition. Chaque secteur se joue en cinq salles, avec un choix de pouvoir après les salles 2 et 4. La troisième propose une voie de soin ou le défi de l’Autel du sang. La cinquième accueille un gardien en deux phases. Une victoire déverrouille le secteur suivant. Laisse les lieux déjà vaincus accessibles pour compléter la collection.

Une défaite conserve les fragments des salles terminées, des coffres et des cristaux récupérés, les primes des contrats réussis, le butin acquis et l’expérience. Affiche le temps, les gains et les pièces reçues. Permets de les comparer et de les équiper depuis le bilan. Propose un retour au sanctuaire ou un départ immédiat.

### Continuité du monde depuis la 0.3

Les cinq salles de chaque secteur sont désormais cinq places dans un même monde de 3 840 × 2 160 unités. Maintiens une vraie caméra à défilement dans les deux axes et des commandes fixes. Les chemins et les six coffres de chaque secteur sont reportés sur la carte. Préserve l’exploration libre, la marche guidée facultative, l’absence de téléportation entre les lieux, la sauvegarde des positions et des coffres, ainsi que la génération locale des tuiles. Conserve la construction automatique de la version web par Vercel.

### Hordes et cristaux depuis la 0.4.0

Préserve les vagues de 2, 3 puis 5 monstres du premier combat. Sur la voie du soin, les cinq secteurs comptent respectivement 67, 68, 81, 85 et 92 ennemis hors gardiens. L’Autel du sang en ajoute six. Échelonne les attaques des groupes de sept au maximum. Garde les gardiens seuls.

Dans `src/shards.js`, sépare les tirages aléatoires de cristaux de ceux du combat. Fais voler les cristaux en spirale vers le héros à portée et crédite les fragments à l’arrivée. Un violet vaut 1 fragment, un cyan en vaut 3. Au Sanctuaire, l’Aimant d’âme offre 4 m de portée. Les améliorations permanentes à 15, 45 et 90 fragments portent cette distance à 8, 13 et 20 m. Brasier et Nova funèbre doublent la portée pendant 1,5 s.

### Transitions depuis la 0.4.1

Ne fige pas le héros en fin de manche. Conserve sa direction, ses esquives et les cristaux déjà à portée. Affiche les propositions de pouvoir et de voie pendant les trajets. Le joueur peut les changer ou laisser le premier pouvoir et le soin s’appliquer à l’arrivée. Garde le bouton de guidage direct et les balises lumineuses. Un chemin vers un coffre doit contourner le prochain combat et rester accessible après une reprise.

### Les Forges depuis la 0.5.0

Néri et Orin partagent équipement et expérience. L’Écho d’Orin inflige 15 % de dégâts en moins que celui de Néri. Il lève aussi une garde qui absorbe un coup pendant 1,2 s, toutes les 3,6 s. Conserve le choix du héros pour le prochain départ et le héros d’origine pour l’expédition en cours. Les Forges s’ouvrent après le Roi des Cendres. Le duel libre accessible via `#duel` laisse essayer le Colosse dès le début, sans gain ni écrasement de la campagne.

### L’Observatoire depuis la 0.8.0

Déverrouille l’Observatoire de minuit après la victoire sur le Colosse de fer. Relie la Cour des comètes, le Jardin des lunes, la Galerie du zodiaque, la Flèche sidérale et le Dôme de minuit. Conserve les six coffres, les contrats, les deux voies et les trajets guidés. Le secteur apporte trois pièces de collection, la Lame du zénith, le Manteau de nébuleuse et la Boussole céleste.

Permets d’essayer la Tisseuse d’astres dès le premier lancement avec `#observatoire`. Dans le duel d’entraînement, propose le choix entre les deux gardiens et les trois héros. Préserve l’accès `#duel` au Colosse. Le duel ne modifie ni les gains ni la partie de campagne suspendue.

### La Tour des Échos depuis la 0.9.0

Propose une ascension sans fin dès l’accueil et via `#tour`. Pour comparer les stratégies, garde le même défi pour les trois héros, au niveau 10 avec un équipement de prêt. Alterne les arènes des cinq secteurs et les règles de combat. Prévois trois vagues par étage et un gardien seul tous les cinq étages.

À chaque victoire, crédite une seule fois les cristaux ramassés, la prime en fragments et l’expérience. Permets de rentrer, de choisir un des deux pouvoirs proposés ou de se soigner. Un troisième pouvoir remplace le plus ancien. Laisse les gains des étages terminés au joueur même en cas de défaite. Réserve les contrats, les trouvailles d’équipement et les déblocages de secteurs à la campagne.

Conserve des records locaux pour chaque héros. La victoire à l’étage 5 débloque et active le Nimbe des Échos. Permets de le masquer et garde ses effets strictement visuels.

### Le Clocher de Vesper depuis la 0.16.0

Conserve l’accès par la cloche du village et `#clocher`. Le héros choisi pour ce défi emprunte la tenue du prochain départ. Garde le sac et les deux fiches du bestiaire accessibles entre les essais. Préserve la campagne et la Tour.

Sur le cadran, fais affronter la Gargouille puis le Sonneur au son de *La ronde du guet*. Conserve deux records par héros, toutes victoires confondues et avec les deux objectifs. Éviter le piqué et empêcher la résurrection dans une même victoire débloque les Ailes du guet. Laisse le joueur les masquer au Clocher. Elles restent purement visuelles.

### L’Éclipse de Vesper depuis la 0.18.0

Ouvre le défi depuis **Talents** et `#eclipse`. Chronomètre les deux vagues avec le thème *Les deux visages de l’astre*. À l’Aube, oppose quatre sentinelles d’os et deux vampires ailés au héros. Au Crépuscule, fais entrer le Veilleur et deux sentinelles. Pendant les 1,5 s de transition, conserve les PV, recharge le sort et l’esquive et laisse le joueur se replacer.

Utilise la configuration correspondant à chaque vague. Pour une configuration vide, prête les rangs de Sort puis d’Écho à l’Aube ou d’Attaque puis d’Écho au Crépuscule, dans la limite des points débloqués. Préserve les choix enregistrés et les deux parties suspendues. Le défi est gratuit et seul un meilleur temps de victoire modifie le profil.

## 3. Commandes et sensations

Le pouce gauche dirige le héros, le pouce droit commande trois actions. Un appui déclenche une attaque, un maintien enchaîne les attaques. Le bouton est rouge pour Néri et Orin, turquoise avec une étoile pour Lyra. Le bouton violet esquive dans la direction du mouvement, ou en arrière à l’arrêt. Le bouton orange déclenche le sort actif. Prends en charge les gauchers, le clavier et la visée assistée. Annule les entrées lors d’une perte de visibilité, d’une interruption tactile ou d’une rotation.

L’enchaînement au corps à corps inflige 12, 16 et 26 dégâts de base. Le troisième coup balaie un arc plus large. Une esquive dans les 1,2 seconde après une attaque crée un Écho. Il répète l’attaque 0,55 seconde plus tard à 70 % de sa puissance, ou à 100 % après une esquive parfaite, avant le modificateur propre à Orin. Un Écho ne crée jamais de nouvel Écho. Une frappe et son double sur des côtés opposés du gardien dans un intervalle de 0,4 seconde l’étourdissent pendant 1,8 seconde. Un délai de huit secondes évite les blocages permanents.

### Lyra depuis la 0.6.3

Rends Lyra, mage des astres, disponible dès le premier départ avec le niveau et l’équipement communs. Sa fiche `#lyra` permet de l’essayer en duel ou de la choisir pour la prochaine expédition. La visée assistée cible l’ennemi le plus proche à portée sans imposer de déplacement. Sans assistance, tire dans la direction du personnage.

La portée de base est de 17 m. Le troisième tir lance trois étoiles simultanément. Avec assistance, les deux étoiles latérales privilégient les autres ennemis à portée. Sinon, elles partent en éventail. Chaque étoile disparaît au premier impact et chaque cible subit au plus un impact par salve. L’Écho peut répéter la salve. Applique les bonus de lame et de vitesse de frappe aux tirs. Lame sépulcrale prolonge le troisième tir et son Écho de 40 %.

## 4. Adversaires

La sentinelle d’os charge en ligne droite, le vampire ailé tire en reculant, l’acolyte du néant lance un cercle et le chevalier noir enchaîne deux charges. Limite le nombre de menaces simultanées. Préserve la lisibilité de l’anticipation, du contact et de la récupération. Le bestiaire animé présente les six créatures et les cinq gardiens.

Depuis la 0.14.0, la Gargouille remplace une sentinelle dans la première vague des lieux 2 et 4. Le Sonneur remplace un acolyte dans la deuxième vague des lieux 3 et 4. Garde la cible du piqué fixe pendant 1,22 s. Distingue l’onde de la cloche du lien doré de résurrection. Le Sonneur peut ranimer une seule sentinelle à mi-vie après 1,8 s, sans nouvelle élimination ni second gain. Le troisième coup, son Écho ou un sort direct peut interrompre chaque attaque pendant sa préparation.

Depuis **Grimoire → Bestiaire** ou `#bestiaire`, laisse les trois héros s’entraîner gratuitement avec la tenue du prochain départ. Garde les fiches accessibles en pause. Conserve la meilleure médaille par héros et par adversaire, l’argent pour une victoire et l’or si aucun PV n’a été perdu. Préserve les ressources, la campagne et la Tour.

| Secteur | Gardien | Attaques ennemies | Faiblesse | Enjeu |
| --- | --- | --- | --- | --- |
| Faubourgs de Vesper | Le Veilleur | Terre | Vent | Sortir de la zone rouge et saisir l’ouverture derrière lui |
| Nécropole des voiles | L’Évêque creux | Eau | Foudre | Passer entre les projectiles de ses salves en éventail |
| Cathédrale écarlate | Le Roi des Cendres | Vent | Feu | Quitter le sceau au sol tout en gardant une esquive pour la prochaine onde |
| Forges de l’Éclipse | Le Colosse de fer | Feu | Eau | Éviter les bandes des trois puis cinq chaînes en fusion |
| Observatoire de minuit | La Tisseuse d’astres | Foudre | Terre | Se glisser entre six puis huit rayons. Pour l’anneau, gagner le centre ou dépasser le bord extérieur. |

Pour la Tisseuse, fige les marques rouges au début de l’attaque. Utilise la même géométrie pour dessiner les zones dangereuses et calculer les dégâts. Conserve la direction, le nombre de branches et le temps restant après une sauvegarde.

## 5. Pouvoirs et butin

Le Brasier agit devant le héros. La Nova funèbre touche les ennemis dans toutes les directions. Six pouvoirs modifient ces combats. Double spectral rejoue le coup une seconde fois, Marque impie amplifie les dégâts suivants, Foudre noire relie les ennemis proches, Pacte vermeil soigne une esquive parfaite, Lame sépulcrale allonge la troisième frappe et Poigne du vide rapproche les cibles. Suggère les synergies au deuxième choix. L’Autel du sang donne une horde supplémentaire, un tirage d’équipement et la Griffe du spectre qui renforce les Échos de 15 %.

Fournir au départ une arme, une armure et une amulette. Chaque secteur ajoute trois pièces à trouver. Garantir un tirage dès la fin de la deuxième salle, un autre à la victoire, et convertir les doublons en fragments quand la collection du secteur est complète. Le renforcement coûte successivement 15, 35 et 70 fragments par pièce. Le joueur peut protéger ses pièces. Exclure les objets équipés, protégés ou initiaux du recyclage.

### Équipements aléatoires depuis la 0.6.0

Préserver les 18 pièces de collection. Générer séparément le butin des monstres de campagne. Les cinq raretés normal, magique, rare, légendaire et mythique correspondent à un, deux, trois, quatre et cinq effets distincts. Pour un effet donné, maintenir des plages de valeurs strictement croissantes et sans chevauchement. Appliquer les bonus dans les combats. Garantir une première trouvaille au plus tard à la sixième élimination et une pièce au moins rare à chaque gardien. Conserver les probabilités du README et les exemples du grimoire en accord avec le moteur.

Afficher le butin sans interrompre le joueur. Permettre de comparer les pièces, de les porter en cours de partie et de restaurer la pièce initiale. Conserver les tirages après reprise et ne créditer qu’une fois le bilan. Protéger la collection, les pièces du sac et les sauvegardes antérieures. Vérifier le traitement des 180 emplacements, les bonus, la forge et le recyclage groupé.

### Équipements au sol depuis la 0.6.1

À la chute, conserver la pièce dans le monde et dessiner sa lumière blanche, bleue, dorée, orange ou rose selon la rareté. Montrer un à cinq losanges. Attendre la proximité du héros pour déclencher la même attraction que celle des cristaux avec les quatre portées et les sorts. Ajouter la pièce une seule fois au sac, à son arrivée. Permettre de revenir vers les objets grâce à la carte. Conserver les positions et les vols lors des transitions et des reprises. Après le gardien, laisser le joueur s’approcher ou confirmer son départ sans le butin. Exclure les pièces laissées sur la carte des gains et du recyclage.

### Comparaison depuis la 0.6.2

Séparer la pièce portée des autres objets du même type. Afficher le nombre de gains et de pertes. Le filtre **Sans perte** exige au moins un gain et aucune perte. Dans **Sur le héros**, ne montrer que les caractéristiques modifiées, avec les valeurs avant, après et l’écart. Une durée réduite est un gain. Dans **Effets des pièces**, inclure la forge. Garder les exemples de `#comparaison` indépendants du profil et l’accès direct au sac par `#equipement`.

### La Forge des braises depuis la 0.10.0

Ouvrir l’atelier depuis **Sanctuaire → Forge**, **Gérer → Retoucher un effet** ou `#forge`. Réserver les retouches au butin généré déjà en réserve. Proposer six exemples gratuits, y compris si la réserve est vide. **Graver** remplace un seul effet par une propriété compatible et absente de la pièce. Prendre le milieu de la plage de cette rareté et arrondir à l’entier inférieur. **Polir** maximise l’effet choisi s’il reste une marge.

Afficher le prix du README et comparer le héros portant la même pièce avant et après retouche. **Essayer** prête une copie de l’équipement du prochain départ avec la modification proposée pour un duel sans récompense. Garder le Veilleur pour l’onglet **Classique** et proposer les cinq gardiens dans les six autres onglets. Attendre la confirmation avant de débiter les fragments. Préserver les autres effets, la rareté, le rang et la protection.

### Les cinq éléments depuis la 0.11.0

Sur les six types de butin, tirer aussi des dégâts et des résistances au feu, à l’eau, à la terre, au vent et à la foudre. Garder les plages du README, le nombre d’effets par rareté et l’absence de doublons. Conserver les pièces existantes. Afficher les cumuls et les affinités dans **Sanctuaire → Éléments** et `#elements`. Permettre le filtrage par élément et la comparaison de chaque bonus dans le sac.

Additionner les bonus de dégâts sur les frappes, les tirs, les Échos et les sorts. Multiplier par 1,5 le seul bonus qui exploite la faiblesse du secteur avant l’arrondi final. Cumuler la résistance à l’élément des attaques ennemies sur les sept emplacements, jusqu’à 75 %. L’appliquer après l’armure. Conserver au moins 1 point de dégâts pour un coup reçu avant absorption par le bouclier.

### Les sept emplacements depuis la 0.12.0

Proposer une arme, une armure, une amulette, un casque, des bottes et deux anneaux distincts. Les quatre nouveaux emplacements commencent vides. Tirer les six types de butin à chances égales, avec huit modèles par type. Conserver les plages de rareté, les probabilités élémentaires et les bonus de renforcement du README. Comparer et remplacer chaque anneau indépendamment, au sanctuaire et pendant une expédition.

Montrer les pièces portées sur Néri, Orin et Lyra. Ancrer les objets aux poses de marche, d’attaque et d’esquive. Garder les effets visibles sans masquer les attaques ennemies. Reprendre en combat la tenue de l’expédition en cours. Permettre l’essayage via `#tenues` sans modifier le profil.

### Le grimoire des effets depuis la 0.13.0

Préserver les huit bonus classiques, les dix effets élémentaires et les 39 effets des familles **Attaque**, **Défense**, **Mobilité** et **Altérations**. Pour chaque ligne de butin de campagne, conserver 30 % de chances de tirer un bonus classique, 35 % un effet élémentaire et 35 % un effet des quatre nouvelles familles. Les six types de pièces peuvent recevoir chacun des 39 nouveaux effets. Appliquer les plafonds de la tenue entière avant de comparer deux pièces. Dans la forge, afficher les valeurs de la rareté et le plafond du cumul.

Traiter les frappes de Néri et d’Orin et leurs Échos comme physiques. Les tirs de Lyra, ses Échos et les sorts sont magiques. Garder les critiques à 150 % avant bonus. Conserver la réserve de 100 points d’énergie du sort et les attaques de base et esquives gratuites. Les contrôles d’équipement durent deux fois moins longtemps sur les gardiens. Distinguer le saignement, qui inflige des dégâts, de l’hémorragie, qui réduit les soins ennemis.

Depuis **Sanctuaire → Effets** et `#effets`, permettre de choisir un héros et de combiner un à cinq effets au maximum mythique. Présenter les 39 nouveautés et trois bonus classiques de vitesse d’attaque, de vie maximale et de recharge du sort. L’essai gratuit propose trois vagues, dont un gardien. Préserver la sélection au retour et exclure l’essai des récompenses, de la campagne et de l’ascension.

## 6. Progression

Chaque salle rapporte 20 fragments. Chaque adversaire rapporte 2 XP, chaque salle 10 XP, chaque gardien un bonus de 30, 40, 50, 60 ou 70 XP selon le secteur. Le niveau suivant demande 80 XP au départ et 35 de plus à chaque niveau. Chaque niveau ajoute 3 PV et 2 points de pourcentage de dégâts de lame. Plafond actuel de 20 niveaux.

Les rangs de l’autel coûtent 20, 30, 50 puis 100 fragments. Ils apportent successivement 10 PV, 2 dégâts sur la première frappe, une relance des pouvoirs et l’accès à la Nova funèbre. Appliquer les choix du sanctuaire au départ de l’expédition. En cours de partie, conserver les changements faits dans **Butin** et la possibilité de remettre la pièce de départ, même après une reprise.

Le reliquaire se déverrouille après la première salle. Accorder un fragment par heure d’absence et une rune toutes les six heures, avec une réserve de douze heures. Afficher les montants et le délai du prochain gain. Permettre la collecte en un appui sur la fontaine du village ou depuis le sanctuaire. Préserver les fractions après collecte. Les deux premières runes permettent de choisir une autre couleur d’écharpe.

### Les Constellations de Vesper depuis la 0.17.0

Ouvre **Talents** depuis le village, le panneau **Héros** ou `#talents`. Accompagne la voûte étoilée du thème *Le fil des constellations*. Conserve le héros du prochain départ quand le joueur consulte les autres portraits. Affiche pour chacun ses points disponibles, ses talents et leurs effets.

Depuis la 0.18.0, garde deux configurations indépendantes par héros, Aube et Crépuscule. **Modifier** ouvre la répartition sélectionnée. **Activer** présente les différences avant confirmation. Utilise la configuration active au prochain départ.

Accorde à chaque configuration un point aux niveaux 1, 2, 3, 5, 8 et 12 du sanctuaire. Chaque talent coûte un point. Dans chacune des trois voies, exige les rangs précédents et permets de retirer le dernier rang appris. **Réinitialiser** rend les points de la seule configuration affichée après confirmation. Toute répartition est gratuite.

Respecte les valeurs par héros du tableau des talents dans le README. Le troisième rang de la voie Attaque renforce le troisième coup ou tir direct. Le troisième rang de la voie Écho rejoue l’attaque une seconde fois à 35 % de puissance. Avec Double spectral, porte cette seconde répétition à 55 % sans en ajouter d’autre. Le troisième rang de la voie Sort soigne le héros une seule fois par lancer qui touche au moins un ennemi.

**Essayer** prête le talent choisi et ses prérequis dans un duel contre le Veilleur. Utilise seulement cette voie jusqu’au rang sélectionné, même si ce rang est verrouillé. Conserve l’équipement du prochain départ et porte temporairement le niveau au minimum requis pour le rang. Au retour, conserve la sélection et les choix enregistrés. Le duel ne coûte rien et ne rapporte rien.

Applique les talents au départ de la campagne, au Clocher, au bestiaire, à l’essai de forge et à l’essayage de son propre équipement. Garde la Tour et les tenues d’exemple indépendantes de ces bonus.

### Les Contrats de Vesper depuis la 0.7.0

Sur chaque carte, suis automatiquement trois contrats facultatifs par expédition. La maîtrise rapporte 12 fragments pour 4 impacts de l’Écho de Néri, 2 blocages ou esquives parfaites d’Orin au total, ou 2 salves du troisième tir de Lyra touchant chacune au moins 2 adversaires différents, Écho compris. Ouvrir 2 coffres ajoute 8 fragments. Approcher 2 corbeaux dorés en ajoute 10.

Fais apparaître un corbeau par trajet entre deux lieux jusqu’à la deuxième rencontre. Rends le tableau accessible depuis l’accueil, `#contrats` et la pause, ou avec **C** en partie. Entre deux lieux, propose un guidage vers le corbeau ou le coffre fermé le plus proche. Rends la main dès que le joueur bouge le stick.

Crédite chaque prime une seule fois au bilan, même après une défaite. Exclus les duels. Les trois réussites dans la même expédition débloquent définitivement Corvin. Ce familier suit le héros sans effet sur le combat. Permets de l’activer ou de le désactiver dans **Contrats**. Accepte les anciens profils de schéma 4 avec ou sans ces champs.

## 7. Publicités récompensées et boutique

Le modèle économique visé est un jeu gratuit avec une progression initiale généreuse puis des paliers plus longs. Propose deux moyens explicites de réduire le nombre de parties nécessaires. Le parcours gratuit doit rester intéressant et permettre de terminer la campagne.

| Option | Effet de départ | Conditions |
| --- | --- | --- |
| Publicité récompensée | +50 fragments après une victoire | Choix volontaire au bilan, deux fois par jour au maximum, une fois par victoire |
| Objet acheté · Carnet du veilleur | +25 fragments sur chacune des 8 prochaines victoires, soit 200 au total | Ne consomme aucune charge sur une défaite. Affiche le solde de charges. Aucun empilement sur une même victoire. |
| Apparences | Écharpes, armures, lanternes et thèmes du sanctuaire | Aperçu avant achat, effets de combat inchangés |

Commence à présenter les accélérateurs après les trois premiers rangs. Les deux bonus s’additionnent sur le gain de base. Aucun multiplicateur sur le reliquaire. Garde **Continuer** et **Rejouer** immédiatement accessibles au bilan. Si une publicité est annulée, indisponible ou interrompue, conserve les gains de base.

**Simulation d’un futur rang à 600 fragments**, en partant de zéro, hors reliquaire, coffres, cristaux et contrats, sur une même journée, avec tous les bonus disponibles au départ.

| Stratégie | Victoires nécessaires | Calcul |
| --- | ---: | --- |
| Jeu seul | 6 | 6 × 100 = 600 |
| Deux publicités | 5 | 5 × 100 + 2 × 50 = 600 |
| Carnet seul | 5 | 5 × 125 = 625 |
| Carnet et deux publicités | 4 | 4 × 125 + 2 × 50 = 600 |

Garde le prix, les plafonds et le calendrier des offres configurables. Ne crée ni fausse urgence, ni perte de progression en cas d’absence, ni interruption publicitaire en combat. Écarte les coffres payants à gain aléatoire. Mesure la satisfaction et les abandons autant que l’usage des offres.

Le simulateur de la 0.2 est accessible dans `tests/economie.html`, sous le titre **Simulation — aucun achat réel**. Le jeu normal doit fonctionner même sans ce simulateur. En production, sépare la validation des achats et des publicités de l’affichage du bouton. Enregistre une seule attribution par identifiant de transaction vérifié. Teste les annulations, les doublons, les délais de réponse et les restaurations applicables.

## 8. Univers et suite

Privilégie une ambiance de RPG gothique, avec une histoire lisible dans le décor et des objectifs courts. Le registre, le blason du corbeau, les cierges et la lanterne de Néri doivent guider le regard. La clé du Veilleur ouvre la nécropole. La mitre fendue du prélat cache le dernier fragment du sceau royal. Lorsque Néri libère Vesper, l’aube traverse enfin les vitraux. Sous les vitraux se réveillent les Forges de l’Éclipse. Le Colosse retient le soleil dans ses chaînes. Orin reconnaît le bruit de son ancien atelier. Quand le dernier maillon cède et que les cloches sonnent midi, Lyra aperçoit un fil d’or tendu entre le clocher et la lune. Au Dôme de minuit, la Tisseuse d’astres s’apprête à remonter le temps.

## 9. Direction artistique

Crée un pixel art original inspiré des RPG 16 bits en vue de dessus légèrement inclinée. Conserve des silhouettes expressives et des décors animés. Utilise de la pierre aux reflets violets, de l’or vieilli, du grenat et des ombres d’encre. Les feux des braseros se reflètent sur le sol, les vitraux colorent la poussière et les bannières bougent dans le vent. Évite les reflets rouges trompeurs autour des attaques. Donne à chaque danger une forme et un rythme reconnaissables en plus de sa couleur.

Prépare séparément la composition verticale et la composition horizontale de l’accueil. Garde des fonds de jeu lisibles sur petits écrans. Dessine des poses de marche, d’attaque, d’anticipation, de recul et d’étourdissement. Assure une transition douce entre ces poses et ancre les pieds dans le monde. Produis des créations originales et recense les ressources et leurs licences dans le manifeste.

## 10. Musiques et bruitages

Conserve le thème en mesure à six croches, les accords mineurs, le clavecin, l’orgue et les cloches. Différencie l’accueil, l’exploration, les gardiens, la seconde phase et le bilan. Les annonces de danger doivent rester audibles sur un petit haut-parleur. Donne une signature au métal, aux doubles spectraux et à la forge. Conserve le thème musical de l’Observatoire et distingue les sons de l’anneau et des rayons. Utilise le vent, les braises et les corbeaux avec parcimonie. Garde des volumes séparés pour musique, effets et ambiance. Interromps la synthèse en arrière-plan.

## 11. Architecture et passage de ChatGPT à Codex

### Prototype web

Privilégie HTML, CSS, JavaScript modulaire, Canvas 2D et Web Audio pour les premières versions. Une autre technologie est acceptable si le projet existant la justifie. Garde des sources séparées et fournis un moyen de produire un HTML autonome avec ressources intégrées. N’impose aucun CDN, clé secrète ou service distant au prototype.

| Domaine | Responsabilité |
| --- | --- |
| Simulation | Horloge à pas fixe, déplacements, collisions, dégâts, états et graine aléatoire |
| Contenu | Paramètres des salles, pouvoirs, ennemis, objets, dialogues et coûts |
| Présentation | Caméra, sprites, particules, interface, entrées tactiles et clavier |
| Audio | Partition, sons, priorités et reprise après interruption |
| Progression | Inventaire, déblocages, reliquaire, sauvegardes versionnées et migrations |
| Services | Adaptateurs remplaçables pour stockage, heure, synchronisation, publicités et achats |
| Vérification | Scénarios reproductibles, tests des calculs et mode de diagnostic désactivé par défaut |

Fais tourner la simulation à un pas fixe de 1/60 s et plafonne le rattrapage après une interruption. Vise un affichage à 60 images par seconde sur le téléphone de référence, avec un mode allégé à 30 images par seconde. Réduis d’abord les particules, les reflets et les effets secondaires. Ne change jamais les fenêtres d’esquive selon la puissance du téléphone.

Prévois les encoches, les barres du navigateur et les changements d’orientation. Vise des cibles tactiles d’au moins 48 pixels CSS, réglables et inversables pour les gauchers. Offre une aide à la visée, une taille de texte ajustable, un mode à mouvements réduits et une option de vibration désactivable sur les appareils compatibles.

### Sauvegarde et continuité

Enregistre séparément le profil permanent, la partie en cours et les préférences. Inclus la version du schéma, la graine, l’état du générateur ou les tirages déjà effectués, l’étape, les PV, les pouvoirs, les crédits de salles et le contenu du reliquaire. Sauvegarde après chaque choix, récompense et achat de rang. Conserve une dernière copie valide pour récupérer une écriture interrompue.

Permets d’exporter et d’importer une sauvegarde de test au format JSON pour changer d’environnement. Valide les données avant import et préserve la sauvegarde précédente si le fichier est invalide. Si le navigateur refuse le stockage, préviens le joueur, garde la partie en mémoire et propose l’export. Ne promets pas une sauvegarde entre deux aperçus hébergés à des adresses différentes.

Le schéma 7 conserve séparément la campagne et l’ascension en cours. Migre les schémas 1 à 6 en gardant les anciens talismans comme amulettes et en ajoutant quatre emplacements vides aux équipements de campagne. Garde l’équipement de prêt de la Tour, les cinq secteurs, les contrats et le choix d’afficher Corvin. Réserve les identifiants 0 à 17 aux pièces de collection. Garde les identifiants du butin généré à partir de 18, y compris dans les sauvegardes antérieures.

Dans le schéma 7, conserve `data.talents` pour Aube et `data.dusk` pour Crépuscule. Valide pour chacune les trois masques de neuf bits, leurs prérequis et leur limite de points. Garde dans `data.activeSets` le choix de chaque héros, 0 pour Aube par défaut ou 1 pour Crépuscule. Stocke dans `data.eclipse` le meilleur temps de chaque héros en centièmes de seconde, 0 sans victoire. Ces quatre champs sont facultatifs. Fige le masque du héros dans `run.loadout.talents` au départ de l’expédition. Une ancienne partie sans ce champ se poursuit sans talent, même après une répartition au village.

Préserver le bouclier restant, l’énergie du sort, les altérations, les dégâts différés et l’état du générateur propre aux effets en combat. Valider ces données à l’import. Empêcher de recharger le bouclier en retirant puis en remettant une pièce.

### Dossier de reprise pour Codex

Dès que plusieurs fichiers deviennent utiles, regroupe les sources, les ressources et la documentation dans une archive de projet. Conserve un fichier de lancement prêt à jouer. À chaque jalon, mets à jour les éléments suivants.

- `README.md` explique comment démarrer, tester, reconstruire l’export et récupérer une sauvegarde.
- `AGENTS.md` rappelle les décisions de conception, les commandes de test et les règles de compatibilité des sauvegardes.
- `CHANGELOG.md` distingue les fonctionnalités livrées, les corrections, les régressions connues et les limites.
- `ROADMAP.md` précise le prochain objectif jouable et ses critères de validation.
- `assets/manifest.json` associe à chaque ressource son origine, sa méthode de création, son fichier source, son export et les informations de droits disponibles.
- `src/`, `assets/`, `tests/` et `tools/` contiennent le code lisible, les ressources, les scénarios de vérification et les outils de génération.

Lors du passage dans Codex, commence par reproduire le lancement, exécuter les tests et importer une sauvegarde de la version précédente. Préserve l’apparence, les timings et les données de référence. Ne décide d’un changement de moteur qu’après avoir mesuré les performances sur appareils réels. Compare alors une intégration mobile du jeu web et un portage vers un moteur 2D sur la même scène de test.

## 12. Feuille de route et préparation des stores

| Jalon | Livraison attendue | Condition de passage |
| --- | --- | --- |
| 0.1 · ChatGPT | Prototype initial de combat, trois rangs et sauvegarde locale | Une victoire, une défaite, une reprise et une nouvelle partie fonctionnent |
| 0.2 · ChatGPT | Vesper, trois secteurs, équipement, forge, deux sorts, simulateur | Les choix modifient les stratégies et les sauvegardes 0.1 restent utilisables |
| 0.3 · Les routes de Vesper | Cartes continues, coffres, marche guidée et Vercel | Les trois secteurs sont traversables et la reprise conserve le trajet |
| 0.4.0 · L’Aimant d’âme | Hordes, cristaux et attraction améliorée au Sanctuaire | Les sauvegardes 0.1 à 0.3 reprennent leurs vagues jusqu’au lieu suivant |
| 0.4.1 · Sur les chemins de Vesper | Pouvoirs et voies en mouvement, guidage direct | Une fin de manche laisse les commandes actives |
| 0.5.0 · Les Forges de l’Éclipse | Quatrième carte, Orin, Colosse, duel libre, trois pièces mythiques | Une partie 0.4.1 reprend après un duel sans perte ni gain indu |
| 0.6.0 · Butin de Vesper | Cinq raretés, équipement en combat, comparaison et tri du sac | Les tirages et les effets sont conservés à la reprise et crédités une seule fois |
| 0.6.1 · Les lueurs de Vesper | Lueurs, ramassage à proximité, repères et retour au butin | Une pièce reste au sol à distance, rejoint le héros à portée et reste unique après reprise |
| 0.6.2 · L’armurerie de Vesper | Sac par type, filtres et comparaison avant/après | Les gains et pertes reflètent les calculs du combat et la consultation préserve le profil |
| 0.6.3 · Lyra, mage des astres | Troisième héros, visée indépendante du déplacement et salve à trois étoiles | Les tirs déjà lancés reprennent leur vol sans doubler les impacts |
| 0.7.0 · Les Contrats de Vesper | Trois contrats par expédition, guidage et familier cosmétique | La reprise conserve les objectifs sans doubler les primes. Un duel ne rapporte rien. |
| 0.8.0 · L’Observatoire de minuit | Cinquième secteur, Tisseuse d’astres, trois pièces et choix du duel | Les trois héros peuvent vaincre la Tisseuse. La reprise préserve les attaques annoncées et les anciennes trouvailles. |
| 0.9.0 · La Tour des Échos | Ascension sans fin, règles par étage, records et Nimbe | Chaque héros peut jouer le même défi. La reprise conserve les deux parties sans doubler les gains. |
| 0.10.0 · La Forge des braises | Gravure, polissage et essai contre le Veilleur | Le duel laisse les deux parties intactes. Seule la confirmation applique la retouche. |
| 0.11.0 · Les cinq éléments | Dégâts et résistances, affinités par secteur, filtres et forge | Les valeurs affichées correspondent au combat. Les anciennes pièces conservent leurs effets. |
| 0.12.0 · Les sept emplacements | Nouveaux objets, deux anneaux, équipement animé et essayage | Les sept pièces restent distinctes après reprise et suivent les mouvements de chaque héros. |
| 0.12.1 · Caméra de Lyra | Cadrage indépendant des cibles et commandes translucides en bord de carte | Une salve ou l’arrivée du gardien laisse Lyra immobile au même endroit à l’écran. |
| 0.13.0 · Le grimoire des effets | 39 effets supplémentaires, essai gratuit et forge par famille | Les plafonds affichés correspondent au combat. Tester une combinaison préserve le profil et les deux parties suspendues. |
| 0.14.0 · Le bestiaire de Vesper | Gargouille, Sonneur et onze entraînements | Les médailles sont propres à chaque héros. La reprise conserve les menaces annoncées. |
| 0.15.0 · La place de Vesper | Village animé et accès directs aux menus | Changer de héros sur la place préserve la campagne et la Tour en cours. |
| 0.16.0 · Le Clocher de Vesper | Défi en deux vagues, records et Ailes du guet | Les objectifs se valident dans un même combat. La fontaine et le sanctuaire partagent la même réserve. |
| 0.17.0 · Les Constellations de Vesper | Neuf talents par héros, six points à répartir, duel gratuit | Changer de répartition préserve la partie en cours. Essayer un talent verrouillé laisse les points et les choix intacts. |
| 0.18.0 · L’Éclipse de Vesper | Deux configurations par héros et défi chronométré | Les talents de la 0.17.0 restent dans Aube. Le défi passe à Crépuscule sans modifier les configurations enregistrées. |
| Alpha mobile | Commandes peaufinées, synchronisation, progression étendue, premiers paquets Android et iOS | Tests de reprise, de stabilité, de consommation et d’accessibilité sur appareils réels |
| Bêta | Campagne complète, équilibrage, localisation, économie et intégrations en environnement de test | Les achats, les refus, les interruptions et les restaurations ont été éprouvés |
| 1.0 | Versions candidates, pages de présentation, assistance et suivi des incidents | Validation humaine des versions et des informations de publication avant envoi |

Prépare le français dès le début et sépare les textes du code afin de permettre une traduction anglaise. Ne mets aucun texte indispensable dans les images. Pour la boutique, crée une icône lisible en petite taille avec la lanterne et ses deux pans rouges, des captures de gameplay réel, une courte bande-annonce, les descriptions, les notes de version et les coordonnées d’assistance à compléter avec l’éditeur.

Au moment de la publication, consulte les documents officiels à jour d’Apple et de Google. Vérifie les exigences applicables au public visé, à la classification, aux données collectées, au consentement, aux SDK publicitaires, aux achats intégrés, aux comptes et à leur suppression, aux versions des systèmes et aux tests de distribution. Vérifie aussi la disponibilité du nom **Yunz**, les droits sur les ressources et les informations de l’éditeur. Distingue les éléments préparés de ceux qui restent à faire valider. Ne prétends jamais qu’une application est acceptée tant que la plateforme ne l’a pas confirmé.

## 13. Vérifications avant chaque livraison

Exécute les tests disponibles et indique le résultat réel. En l’absence d’un téléphone physique, indique le navigateur, les dimensions simulées et ce qui reste à confirmer sur appareil. Utilise des graines et des horloges de test pour reproduire les anomalies.

| Scénario | Critère de réussite |
| --- | --- |
| Premier lancement | Le premier ennemi est accessible en moins de 15 secondes après avoir touché Jouer. Aucun tutoriel plein écran ne bloque l’action. |
| Multitactile | Chaque héros peut courir, attaquer et esquiver. Une interruption tactile ne laisse pas de direction active. |
| Lyra | Vérifie la visée assistée et manuelle, les salves, les Échos et la reprise en plein vol avec `node tests/lyra.cjs`. |
| Caméra de Lyra | Lance `node tests/camera.cjs`. Vérifie en portrait et en paysage que la visée ne déplace pas le cadre et que les commandes laissent Lyra visible aux bords de la carte. |
| Écho | Sans bonus, une frappe de Néri à 26 rejouée à 70 % donne 18 dégâts après arrondi, une esquive parfaite donne 26. Aucun Écho ne s’engendre lui-même. |
| Pouvoirs | Les 15 paires possibles des six pouvoirs s’exécutent sans boucle infinie. Une relance ne propose pas de carte déjà acquise. |
| Génération | Sur 100 graines de test, sortie et boss sont accessibles. Les deux routes peuvent être prises. |
| Victoire et défaite | La victoire rapporte 100 fragments de base, la défaite après deux salles en rapporte 40, hors coffres, cristaux et contrats. Une relance efface les bonus temporaires. |
| Bestiaire | Lance `node tests/bestiary.cjs` et `node tests/medals.cjs`. Vérifie les interruptions, la résurrection unique et la reprise des médailles. |
| Contrats | Vérifie les trois héros, la reprise, les primes et Corvin avec `node tests/contracts.cjs`. Contrôle aussi le guidage et son annulation au stick sur les cinq cartes. |
| Observatoire | Vérifie les deux phases, la géométrie des impacts et la reprise avec `node tests/observatory.cjs`. Contrôle les deux duels sans modifier la campagne. |
| Tour des Échos | Lance `node tests/towerbattle.cjs` et `node tests/tower.cjs`. Vérifie la reprise en pleine vague et au choix de pouvoir. Contrôle les records et le déblocage du Nimbe. |
| Cristaux | Vérifie avec `node tests/shards.cjs` les portées, les deux sorts et la reprise en plein vol sans double gain. |
| Comparaison | Vérifie les écarts avec `node tests/compare.cjs` et les parcours du sac au sanctuaire et en expédition avec `node tests/armory.cjs`. |
| Éléments | Vérifie les dix effets, les cumuls, les affinités et la reprise avec `node tests/elements.cjs`. |
| Forge des braises | Lancer `node tests/reforge.cjs` et `node tests/forgeui.cjs`. Vérifier les sept familles, les cinq raretés, le double appui et l’import des pièces retouchées. |
| Grimoire des effets | Lancer `node tests/arcana.cjs`. Vérifier les dégâts, les soins, les contrôles, le bouclier, l’énergie et la reprise. Essayer une combinaison depuis `#effets` sans créditer de récompense. |
| Équipement | Lancer `node tests/gear.cjs`. Contrôler les deux anneaux, la reprise des sept emplacements et l’affichage des tenues sur les trois héros. |
| Sanctuaire | Les rangs 1 à 3 coûtent ensemble 100 fragments. L’achat est enregistré une seule fois, même après un double appui. |
| Clocher et village | Lance `node tests/belfry.cjs`, `node tests/watch.cjs` et `node tests/village.cjs`. Contrôle les deux records de chaque héros et la visibilité des ailes après reprise. |
| Talents | Lance `node tests/talents.cjs`, `node tests/talentbattle.cjs` et `node tests/talentui.cjs`. Vérifie les paliers, le retrait, la réinitialisation d’une seule configuration, l’essai sans gain et la reprise avec les talents du départ. |
| Éclipse | Lance `node tests/talentsets.cjs`, `node tests/eclipsebattle.cjs` et `node tests/eclipseui.cjs`. Vérifie l’import des six répartitions, les prêts temporaires, la transition et les records par héros. |
| Absence | Vérifie 0 min, 90 min, 8 h et 36 h, l’horloge reculée, deux collectes rapprochées et la reprise après fermeture. |
| Affichage et son | Teste notamment 360 × 800 et 844 × 390 en pixels CSS. Aucun bouton essentiel masqué, aucun son doublé après trois mises en pause. |
| Stabilité | Après dix relances, aucun ennemi résiduel, écouteur dupliqué, son persistant ni hausse continue de mémoire attribuable aux parties terminées. |
| Monétisation, dès son ajout | Une annulation conserve le gain de base. Deux confirmations du même événement ne donnent qu’un bonus. |

Pour l’équilibrage, relève la durée médiane des parties, le moment du premier choix, les causes de décès, la fréquence d’utilisation des pouvoirs, les victoires par stratégie, les gains actifs et passifs ainsi que le nombre de parties entre deux déblocages. Commence par un journal local de test. Demande à des testeurs ce qu’ils ont compris de l’Écho et quelle combinaison ils voudraient essayer ensuite. Si la réponse est floue, améliore les signaux visuels et les situations de jeu avant d’ajouter des menus.

## 14. Livraison

Interviens d’abord sur la demande en cours. Vérifie la reconstruction, les tests de combat, la migration et l’affichage mobile. Fournis une version jouable, le document HTML autonome et les sources à jour. Signale les choix et les limites de vérification. Pour la suite, utilise la feuille de route et les retours du joueur.
