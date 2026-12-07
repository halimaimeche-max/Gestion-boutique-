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
