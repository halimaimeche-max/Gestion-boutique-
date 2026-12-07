# Vidéo animée (Remotion)

Modèle utilisé pour `video-animee.mp4` : sous-titres mot par mot + effets synchronisés sur la voix.

1. Transcription mot par mot (Whisper) → `words.json`
2. Timings recopiés dans `src/Captions.tsx` (tableau `CHUNKS`)
3. Mettre la vidéo source dans `public/video.mp4`, puis :

```bash
npm install
npx remotion studio          # aperçu
npx remotion render src/index.ts Video out/video-animee.mp4
```

## `texte-anime/` — vidéo sans voix, à partir d'un texte

Chaque phrase du tableau `SCENES` (dans `src/Motion.tsx`) devient une scène : mots qui apparaissent au rythme de lecture,
mots-clés en gros (`hot`), couleur de fond et illustration animée (`icon`). Rendu : `motion-ecommerce.mp4`.

```bash
cd texte-anime && npm install && npx remotion render src/index.ts Motion out/video.mp4
```
