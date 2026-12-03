# 🌙 Badgeuse – Nuit de l'Info

Petite appli web locale pour enregistrer les **sorties et retours des participants** pendant un événement (Nuit de l'Info, hackathon, soirée…).

On tape le nom d'un participant et on appuie sur Entrée. La 1ʳᵉ fois, c'est une **sortie** (date et heure enregistrées). La fois suivante, c'est un **retour**, avec le temps passé dehors. À la fin, on exporte tout en **PDF**.

- Aucune installation de paquet et aucune connexion internet : seulement Node.js.
- Les données sont sauvegardées à chaque badge dans `data.json`, donc rien n'est perdu si le navigateur ou le PC plante.
- Plusieurs organisateurs peuvent badger en même temps depuis leur téléphone s'ils sont sur le même Wi-Fi.

## Prérequis

[Node.js](https://nodejs.org/) version 18 ou plus. Pour vérifier :

```powershell
node --version
```

## Installation

```powershell
git clone https://github.com/Maxvincee/Badgeuse_NDF.git
cd Badgeuse_NDF
```

Il n'y a rien d'autre à installer (pas de `npm install`).

## Lancement

- **Windows** : double-cliquer sur `lancer.bat`. Le navigateur s'ouvre tout seul sur http://localhost:3000.
- **Mac / Linux / à la main** : lancer `node server.js`, puis ouvrir http://localhost:3000.

> ⚠️ Laissez la fenêtre du serveur ouverte pendant tout l'événement. Si vous la fermez, l'appli s'arrête. Les données restent dans `data.json` et reviennent au prochain lancement.

Pour changer de port : `PORT=8080 node server.js` sur Mac/Linux, ou `$env:PORT=8080; node server.js` dans PowerShell.

## Utilisation

| Action | Comment |
|---|---|
| Badger une sortie ou un retour | Taper le nom et prénom, puis **Entrée**. Le bouton indique à l'avance ce qui va se passer : 🚪 Sortie (orange) ou ✅ Retour (vert). |
| Voir qui est dehors | Panneau **Actuellement dehors**, avec un chrono en direct pour chaque personne. La carte passe au rouge après 30 min. |
| Enregistrer un retour rapidement | Cliquer sur la carte de la personne dans « Actuellement dehors ». |
| Corriger une erreur | **↶ Annuler la dernière action** annule la dernière sortie ou le dernier retour. |
| Retrouver quelqu'un | Champ **Filtrer par nom** au-dessus de l'historique. |
| Exporter en PDF | **📄 Exporter en PDF**, puis choisir « Enregistrer au format PDF » dans la fenêtre d'impression. |

Quelques détails :

- Les noms ne tiennent compte ni des majuscules ni des accents : « Élodie Martin » et « elodie martin » sont la même personne.
- Les noms déjà saisis sont proposés en autocomplétion, ce qui évite les doublons dus à une faute de frappe.
- On part du principe que tout le monde est **dedans** au départ : la première saisie d'un nom est donc toujours une sortie.

### Le PDF contient

- un récapitulatif par participant : nombre de sorties, temps total dehors, et qui est encore dehors ;
- le journal complet par ordre chronologique : nom, sortie, retour et durée.

## Badger depuis plusieurs appareils

Au démarrage, le serveur affiche une adresse du type `http://192.168.x.x:3000`. Tout appareil connecté au **même Wi-Fi** peut l'ouvrir pour badger, et les écrans se synchronisent toutes les 3 secondes.

Au premier lancement, Windows peut demander d'autoriser Node.js dans le pare-feu. Acceptez pour les réseaux privés.

## Remettre à zéro

Arrêtez le serveur (Ctrl+C), supprimez `data.json`, puis relancez.

> `data.json` contient les noms des participants. Il est exclu du dépôt via `.gitignore` : ne le publiez pas.

## Structure

```
server.js          serveur Node (API et sauvegarde dans data.json)
public/index.html  l'interface (HTML, CSS et JS dans un seul fichier)
lancer.bat         lancement en double-clic sous Windows
```

Pour lancer les tests intégrés : `node server.js --test`.

## Limites

- Il n'y a pas de mot de passe : n'importe qui sur le même réseau peut badger. À utiliser sur un réseau de confiance.
- On ne peut pas supprimer une ligne au milieu de l'historique. Seule la dernière action peut être annulée. Pour une correction ponctuelle, modifiez `data.json` à la main pendant que le serveur est arrêté.
