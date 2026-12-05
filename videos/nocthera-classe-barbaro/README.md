# Realms of Nocthera — Série de Classes: Bárbaro (contagem regressiva, papercraft)

Segundo vídeo da série de classes, junto com a contagem regressiva para o lançamento de **19/12/2026**: **faltam 14 dias**.
Formato vertical (Reels, TikTok, Shorts, Stories), 1080x1920, 30 fps, 30 s. O estilo é o mesmo do vídeo do Cavaleiro.

Arquivo final: `nocthera-classe-barbaro-14-dias.mp4`

## A ideia

O Bárbaro do jogo funciona por **contagem de golpes** e **fica mais forte quanto mais ferido está**. O vídeo mostra
as duas coisas na tela:

- cada golpe solta uma ficha de papel numerada (1, 2, **3**, 4, 5, 6, **7**). O 3º golpe ativa a Fúria Selvagem e o 7º a Ira do Bárbaro;
- uma barra de vida de papel sobre a cabeça dele despenca com os ataques do Vazio, enquanto a luz fica vermelha e o fogo cresce.

## Roteiro

| Tempo | Plano | Cartela / habilidade |
|---|---|---|
| 0–3 s | Noite. A placa **14** se ergue no caminho e os braseiros acendem | "Contagem regressiva · Lançamento" |
| 3–6,6 s | O Bárbaro se ergue: pele de leão, pintura de guerra, machado com fitas vermelhas | Vocação: **Bárbaro** |
| 6,6–8,4 s | O Cavaleiro do Vazio, um cultista e os ratos se erguem | — |
| 8,4–10,8 s | Dois golpes de machado com rastro de fogo: fichas **1** e **2** | **Golpe Bárbaro** |
| 10,8–13,2 s | Coroa de chamas atrás dele; o 3º golpe racha o chão (pedras com fogo nas fendas) e derruba os lacaios | **Fúria Selvagem** |
| 13,2–15,6 s | Dois raios do Vazio: a barra de vida cai para 48 % e depois 22 %; a cena fica vermelha, ele ruge e o fogo volta | **Instinto de Sobrevivência** |
| 15,6–19,2 s | O golpe do Vazio o derruba; um totem de caveira com chifres se ergue; a barra cresce 10 % e ganha sobreescudo; ele se levanta | **Resistência Bárbara** |
| 19,2–24 s | Golpes 4, 5 e 6, um leão de fogo ruge atrás dele, o salto e o **7º golpe**: o chão se abre num anel de pedras, uma coluna de fogo sobe e o Vazio cai | **Ira do Bárbaro** |
| 24–30 s | O Bárbaro com o machado erguido diante da placa "14 DIAS", o leão de fogo atrás | logotipo + "FALTAM 14 DIAS · LANÇAMENTO / 19 · 12 · 2026" |

Os cortes caem no compasso da trilha (100 bpm): 3,0 · 6,6 · 8,4 · 10,8 · 13,2 · 15,6 · 19,2 · 24,0 s.
**Luz:** noite azul com braseiros e o machado em brasa → vermelho-sangue conforme a vida cai → um banho carmesim de fogo na Ira.

## Som

- `score.js`: o piano do vídeo do Cavaleiro, com acentos nos golpes do Bárbaro.
- `tools/sfx.py`: tambores de guerra. Na Ira eles dobram para colcheias. Também tem as machadadas (baque grave, estalo, metal),
  o chão rachando, o fogo pegando, os raios do Vazio, rugidos sintetizados e o crescendo para o 7º golpe.

## Vozes

Geradas com o ElevenLabs (`eleven_v4`), com as mesmas vozes dos outros vídeos: Nassif (narrador), Will Brian (o Bárbaro)
e Mauricio Nocce (Cavaleiro do Vazio).

| Tempo | Voz | Fala |
|---|---|---|
| 0,4 s | Nassif | "Faltam quatorze dias." |
| 3,25 s | Nassif | "Bárbaro. Quanto mais ferido, mais perigoso." |
| 7,2 s | Mauricio Nocce | "O Vazio… chegou." (take do trailer) |
| 14,7 s | Will Brian | [rugido] "Isso é tudo?!" |
| 16,95 s | Mauricio Nocce | "Ajoelhe-se." (take do vídeo do Cavaleiro) |
| 18,3 s | Will Brian | "Ainda estou de pé." |
| 22,05 s | Nassif | "Forje a sua lenda." (take do trailer) |
| 24,5 s | Nassif | "Realms of Nocthera. Escolha a sua vocação." (take do vídeo do Cavaleiro) |

O rugido e "Isso é tudo?!" são um take só, com a pausa do meio cortada. Em "Ainda estou de pé" cortei a respiração do começo.
A outra versão de cada fala nova fica em `voices/takes/alt/`. Os tempos ficam em `voices/lines.tsv`.

## MP4 otimizado

`tools/encode.sh` sempre gera o arquivo para postar: H.264 High 4.2, yuv420p, BT.709, 30 fps, keyframe a cada 2 s,
CRF 26 com teto de 3,5 Mbps, AAC 128 kbit/s e `faststart` (começa a tocar sem baixar tudo). Fica com cerca de 13 MB para 30 s.

## Renderizar de novo

```bash
cd videos/nocthera-classe-barbaro
python3 -m http.server 8000                                   # ao vivo: http://localhost:8000/  (?dia=13, ?wide)
node tools/render.mjs /tmp/r 1080x1920 30 30                  # quadros + paper.wav + music.wav (~30 min)
python3 tools/voice.py /tmp/r 30 && python3 tools/sfx.py /tmp/r/sfx.wav 30
bash tools/encode.sh /tmp/r nocthera-classe-barbaro-14-dias.mp4 30
```

## Arquivos

- `scene.js`: o mundo e o filme. Inclui a linha do tempo `T`, o boneco articulado do Bárbaro (braço e machado),
  as fichas do combo, a barra de vida, as chamas, o totem, o leão de fogo, a câmera e a luz.
- `titles.js`: as cartelas, com os ícones de habilidade do jogo (`assets/barbaro-N.webp`).
- `harness.js`, `lib/`, `vendor/`: o harness da skill papercraft e o three.js.
