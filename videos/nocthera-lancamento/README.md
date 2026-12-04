# Realms of Nocthera — trailer de lançamento (papercraft)

Vídeo de divulgação do lançamento de **Realms of Nocthera** em **19/12/2026**, no estilo pop-up de papel da skill
`skills/papercraft`. 42 s, 1920x1080, 30 fps, com trilha de piano, sons de papel e **vozes em pt-BR** (ElevenLabs, modelo `eleven_v4`).

Arquivo final: `nocthera-lancamento-19-12-2026.mp4`

## Roteiro

| Tempo | Plano | Cartela |
|---|---|---|
| 0–9 s | A página plana se ergue: o círculo de runas, as ruínas e **Yggdrasil**, com a copa dourada | "Por eras, Yggdrasil guardou os mundos de Nocthera" |
| 9–18 s | A **lua de sangue**, o castelo da Zona do Caos, os cultistas, o **Cavaleiro do Vazio** e os ratos da peste | "Mas a lua sangrou…" / "…e o Caos despertou." |
| 18–27 s | No acampamento, os seis heróis se erguem um a um, cada um com uma etiqueta | "Seis povos. Seis vocações." (Humano · Cavaleiro, Anão · Bárbaro, Elfo · Feiticeiro, Orc · Profeta, Vampiro · Bandido, Draconiano · Samurai) |
| 27–33 s | O cavaleiro de capa vermelha enfrenta o Cavaleiro do Vazio diante do portão, entre faíscas | "Forje a sua lenda." |
| 33–42 s | O emblema do dragão (a arte original do jogo) se ergue diante de Yggdrasil, com uma chuva de ouro | logotipo + "LANÇAMENTO · 19 · 12 · 2026" |

Trilha: piano de feltro em ré menor, 80 bpm (um compasso = 3 s; os cortes caem nos compassos), que resolve em ré maior no emblema (`score.js`).

## Vozes

| Tempo | Voz | Fala |
|---|---|---|
| 2,5 s | Nassif (narrador) | "Por eras, Yggdrasil guardou os mundos de Nocthera." |
| 10,9 s | Nassif | "Mas a lua sangrou…" |
| 14,2 s | Nassif | "…e o CAOS despertou." |
| 16,7 s | Mauricio Nocce (Cavaleiro do Vazio) | "O Vazio… chegou." |
| 19,4 s | Nassif | "Seis povos. Seis vocações." |
| 27,2 s | Will Brian (o cavaleiro) | "Nocthera não vai cair." |
| 29,5 s | Mauricio Nocce | "Tudo cai." |
| 31,1 s | Nassif | "Forje a sua lenda." |
| 34,4 s | Nassif | "Realms of Nocthera. Lançamento: 19 de dezembro." |

As falas e os tempos ficam em `voices/lines.tsv`; os takes gerados, em `voices/takes/`. A música e o papel baixam ~8 dB sob a voz (sidechain).

## Arquivos

- `scene.js`: o mundo e o filme (a paper spec no topo, as peças, os cues, a câmera, a luz por plano)
- `titles.js`: as cartelas de papel (dobram sobre o vinco com mola), em pt-BR
- `score.js`: a partitura
- `harness.js`, `lib/`: copiados de `skills/papercraft/assets` sem mudanças
- `assets/`: o símbolo e o logotipo do jogo e a fonte Cinzel (do repositório Realms-of-Nocthera-2)
- `vendor/`: three.js r187
- `voices/`: as falas (`lines.tsv`) e os takes em MP3 do ElevenLabs
- `tools/stills.mjs`, `tools/render.mjs`, `tools/voice.py`, `tools/encode.sh`: quadros de revisão, renderização quadro a quadro, trilha de voz e MP4

## Renderizar de novo

```bash
python3 -m http.server -d videos/nocthera-lancamento 8000   # ver ao vivo em http://localhost:8000/
node tools/stills.mjs /tmp/st 960x540 4 12 22 30 40           # quadros de revisão em tempos do filme
node tools/render.mjs /tmp/r 1920x1080 42 30                  # todos os quadros + paper.wav + music.wav
python3 tools/voice.py /tmp/r                                 # voices/lines.tsv -> voice.wav
tools/encode.sh /tmp/r nocthera-lancamento-19-12-2026.mp4     # mixagem (com voz: música abaixa sob ela) (papel 18 dB abaixo da música, -16 LUFS) e MP4
```

Para trocar um texto, edite `titles.js`. Para mudar quando algo se ergue, edite os `H.cue(...)` em `scene.js`.
Para fazer um Reel vertical, renderize com `1080x1920`; a câmera precisará de um enquadramento próprio.
