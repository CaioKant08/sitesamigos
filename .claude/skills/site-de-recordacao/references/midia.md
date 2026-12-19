# Compressão da mídia (feita pelo Claude)

Desde o Heitor (dez/2026) o Claude comprime a mídia crua que o Caio coloca na pasta.
Se a mídia já chegou comprimida, só confira os limites.

## Antes de tudo

- Originais saem da pasta do site e vão para `originais/<pasta>/` (na raiz do
  repositório, já no `.gitignore`). Nunca apague o original.
- Confira cada vídeo com `ffprobe`: rotação (`side_data rotation`), `color_transfer`.
  Vídeo de iPhone costuma vir "1920x1080" com rotação 90 (é vertical).
  `color_transfer` = `arib-std-b67` ou `smpte2084` é HDR: precisa de conversão de
  cor (tonemap), senão fica lavado/acinzentado. Confira um quadro extraído.

## Vídeos (meta: até 25 MB cada, 720 px no lado menor)

```
ffmpeg -i entrada.mov -map 0:v:0 -map 0:a:0 -map_metadata -1 \
  -vf "scale=-2:1280,fps=30" -c:v libx264 -preset slow -crf 23 \
  -maxrate 1.4M -bufsize 2.8M -pix_fmt yuv420p -profile:v high \
  -c:a aac -b:a 128k -movflags +faststart saida.mp4
```

- `scale=-2:1280` é para vídeo vertical; horizontal usa `scale=1280:-2`.
- `-map_metadata -1` tira a localização. `-maxrate 1.4M` segura ~2 min em ~23 MB.
  Vídeo bem mais longo que 2 min: baixe o `-maxrate` na proporção.
- Capa da carta: `ffmpeg -ss 2 -i carta-final.mp4 -frames:v 1 -vf scale=720:-2
  -q:v 4 carta-final-capa.jpg`. Olhe o quadro antes (olho fechado, borrado).
- Máquina do tempo: o `.mp4` comprimido fica em `originais/<pasta>/` e vai para o
  site só embaralhado (veja `secoes.md`, seção 5).

## Fotos (meta: até 350 KB, lado maior 1600 px)

```
ffmpeg -i foto.jpeg -map_metadata -1 \
  -vf "scale='if(gt(iw,ih),min(1600,iw),-2)':'if(gt(iw,ih),-2,min(1600,ih))':flags=lanczos" \
  -q:v 4 foto.jpg
```

- Mantém o nome; a extensão vira `.jpg`. `-map_metadata -1` tira GPS.
- HEIC: o ffmpeg do PATH lê; confira se a rotação saiu certa olhando a imagem.

## Música

`ffmpeg -i original.mp3 -map 0:a -map_metadata -1 -c:a libmp3lame -b:a 128k audio/musica.mp3`
