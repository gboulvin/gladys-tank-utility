# Tank Utility

Intégration Tank Utility pour Gladys Assistant : le niveau de vos cuves de propane, lu depuis le cloud Tank Utility.

## Installation

1. Dans Gladys, ouvrez **Intégrations**, puis le store des intégrations externes.
2. Cherchez **Tank Utility** et cliquez sur **Installer**.
3. Attendez que le conteneur démarre : l'intégration apparaît dans la liste.

## Configuration

Ouvrez l'onglet **Configuration** et saisissez l'identifiant (e-mail) et le mot de passe de votre compte Tank Utility. Vous pouvez régler le seuil de niveau bas (20 % par défaut) et l'intervalle de rafraîchissement (une heure par défaut ; les capteurs remontent quelques mesures par jour). Enregistrez, puis utilisez **Tester la connexion** : l'intégration indique combien de cuves elle a trouvées.

## Utilisation

Ouvrez l'onglet **Découverte** et ajoutez vos cuves : chacune a un **Niveau** (%) et une **Température** (le cloud donne des °F, Gladys convertit). L'historique est conservé pour les graphiques. L'intégration a besoin d'Internet : elle utilise uniquement le cloud Tank Utility.

## Scènes et tableaux de bord

- **Déclencheur « Niveau de cuve bas »** : part une fois quand une cuve passe sous le seuil (pas à chaque rafraîchissement, ni à la première lecture après un redémarrage). Variables : niveau, nom de la cuve. Filtrable sur une cuve.
- **Action « Actualiser les niveaux des cuves »** : lit le cloud tout de suite. Sorties : nombre de cuves, niveau le plus bas (-1 si inconnu).
- **Widget « Cuves de propane »** : une jauge en direct par cuve (rouge sous le seuil) et un bouton d'actualisation.

## Aide

Une question ou un problème ? Posez-la sur le [forum de la communauté Gladys](https://community.gladysassistant.com) ou ouvrez une issue sur le [dépôt GitHub](https://github.com/gboulvin/gladys-tank-utility/issues).
