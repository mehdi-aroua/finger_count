# Magic Fingers 🖐️ (application mobile)

Application Expo / React Native pour enfants (3–7 ans). L'enfant montre ses doigts à la caméra. **Lili**, la mascotte, reconnaît le nombre de 0 à 10 et le dit avec une voix de petite fille joyeuse, puis le fête avec des confettis, des sons, des emojis et des étoiles.

## Langues

L'app parle **anglais par défaut**. Au premier lancement, et à tout moment avec la roue ⚙️ de l'accueil, un écran demande « Which language do you want to count in? ». Langues disponibles : 🇬🇧 English, 🇫🇷 Français, 🇪🇸 Español, 🇩🇪 Deutsch, 🇸🇦 العربية.

Tous les textes sont dans `src/i18n/strings.ts`. Pour ajouter une langue, ajoute une entrée dans `LANGS` et un objet `Strings`.

## Modes

- **Play** : comptage libre. Chaque nombre est annoncé. On collectionne les 11 nombres (0 à 10), et chaque nouveau nombre rapporte une ⭐.
- **Challenges** : une carte de **20 niveaux**. Chaque niveau débloque le suivant et rapporte 1 à 3 ⭐ (3 sans aide, 2 avec un peu d'aide, 1 sinon). Types de questions :
  - montre N doigts ;
  - compte les objets (emojis) ;
  - écoute le nombre ;
  - quel nombre vient après ;
  - additions ;
  - soustractions.

  Les derniers niveaux mélangent tous les types. Les niveaux sont définis dans `src/lib/levels.ts`.

## Rapidité de la caméra

Le modèle de détection des mains (MediaPipe) est chargé **une seule fois au démarrage de l'app**, dans une WebView unique (`src/detector/DetectorProvider.tsx`). Les écrans de jeu ne font qu'« emprunter » cette caméra avec `<HandCamera>`, ce qui les ouvre presque instantanément.

- En quittant un écran, la caméra se met en pause, puis s'éteint après 15 s.
- Un nombre est validé après 3 images identiques. En défi, la bonne réponse doit en plus rester affichée 200 ms.

## Lancer l'app

```bash
cd mobile
npm install
npx expo start
```

Scanne le QR code avec **Expo Go** (Android ou iOS).

- Au premier lancement, il faut **internet** : le modèle (environ 8 Mo) est téléchargé, puis mis en cache.
- `npx expo start --web` ouvre un aperçu web avec une caméra simulée (boutons 0–10).

## Fichiers

| Partie | Fichier |
|---|---|
| Détecteur partagé (WebView + permission caméra) | `src/detector/DetectorProvider.tsx` |
| Page de détection et règles de comptage | `src/detector/detectorHtml.ts` |
| Emplacement caméra dans un écran | `src/components/HandCamera.tsx` |
| Voix de Lili + effets sonores | `src/lib/voice.ts` |
| Langue choisie | `src/lib/settings.ts` |
| Étoiles et niveaux gagnés | `src/lib/progress.ts` |
| Écrans | `src/app/` (`index`, `play`, `challenge`, `level/[id]`, `settings`) |

## Scripts

```bash
npm run typecheck       # TypeScript
npm run test:counting   # teste les règles de comptage sur de vraies photos de mains
npm run gen:sounds      # régénère les effets sonores
```

## La voix

La voix vient de la synthèse vocale du téléphone. On choisit la meilleure voix féminine de la langue choisie, avec un ton plus aigu (`GIRL_PITCH`) et un débit un peu plus rapide (`GIRL_RATE`) pour une voix joyeuse et pleine d'énergie. Les deux réglages sont dans `src/lib/voice.ts`.

Pour une vraie voix d'enfant enregistrée, joue des fichiers audio dans `say()`. Toutes les phrases passent par cette fonction.
