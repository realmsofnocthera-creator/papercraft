# Realms of Nocthera — Série de Classes: Cavaleiro (contagem regressiva, papercraft)

Primeiro vídeo da série de classes, junto com a contagem regressiva para o lançamento de **19/12/2026**.
Formato vertical (Reels, TikTok, Shorts, Stories), 1080x1920, 30 fps, 30 s, no estilo pop-up de papel da skill
`skills/papercraft`. Tem trilha de piano, percussão e golpes sintetizados, sons de papel e **vozes em pt-BR** (ElevenLabs, `eleven_v4`).

Arquivo final: `nocthera-classe-cavaleiro-15-dias.mp4`

## Roteiro

| Tempo | Plano | Cartela / habilidade |
|---|---|---|
| 0–3 s | Noite. A placa com o número **15** se ergue no caminho; os braseiros acendem um a um | "CONTAGEM REGRESSIVA · LANÇAMENTO" |
| 3–6,6 s | O Cavaleiro se ergue na arena; os braseiros da estrada acendem atrás dele | Vocação: **Cavaleiro** (ícone do jogo) |
| 6,6–8,4 s | O **Cavaleiro do Vazio**, um cultista e os ratos da peste se erguem do outro lado | — |
| 8,4–10,8 s | Investida e corte em leque de fogo; faíscas e clarão no acerto | **Golpe do Guardião** (básica) |
| 10,8–13,2 s | O cultista lança um raio violeta; uma colmeia de luz dourada (sobreescudo) bloqueia | **Postura do Guardião** (especial) |
| 13,2–15,6 s | O escudo bate no chão: placas de pedra com rachaduras douradas derrubam os ratos | **Muralha de Ferro** (passiva I) |
| 15,6–19,2 s | O corte do Vazio derruba o Cavaleiro (luz vermelha); o estandarte de louros se ergue e ele se levanta | **Último Bastião** (passiva II) |
| 19,2–24 s | Espada ao alto: um sol de papel nasce, a cena se enche de ouro e um raio dourado derruba o Cavaleiro do Vazio | **Juramento do Guardião** (suprema) |
| 24–30 s | O Cavaleiro diante da placa "15 DIAS", entre os braseiros | logotipo + "FALTAM 15 DIAS · LANÇAMENTO / 19 · 12 · 2026" |

Os cortes caem no compasso da trilha (100 bpm): 3,0 · 6,6 · 8,4 · 10,8 · 13,2 · 15,6 · 19,2 · 24,0 s.
A luz conta a história: noite azul com braseiros e a espada acesa → vermelho-sangue na queda → ouro no juramento.
Os títulos ficam entre 15 % e 66 % da altura, livres das barras das plataformas.

## Vozes

| Tempo | Voz | Fala |
|---|---|---|
| 0,5 s | Nassif (narrador) | "Faltam quinze dias." |
| 3,35 s | Nassif | "Cavaleiro. O escudo de Nocthera." |
| 13,25 s | Will Brian (o Cavaleiro) | "Ninguém passa!" |
| 16,35 s | Mauricio Nocce (Cavaleiro do Vazio) | "Ajoelhe-se." |
| 17,75 s | Will Brian | "Nunca." |
| 19,3 s | Will Brian | "Pelo meu juramento!" |
| 24,5 s | Nassif | "Realms of Nocthera. Escolha a sua vocação." |

São as mesmas vozes do trailer de lançamento. As falas e os tempos ficam em `voices/lines.tsv`. Os takes escolhidos e
os alternativos ficam em `voices/takes/`. Para trocar um take, basta mudar o id na primeira coluna.

## Áudio

- `score.js`: piano de feltro, 100 bpm. Ré menor na espera e na luta, sol menor na queda, ré maior no juramento.
- `tools/sfx.py`: tambores graves no pulso da luta, "batimento cardíaco" na queda, whoosh das espadas, choques
  metálicos, magia, pedra rachando, braseiros acendendo e crescendo para o juramento. Tudo sintetizado (numpy) nos tempos do roteiro.
- `tools/encode.sh`: mixa papel, música, efeitos e voz. A trilha baixa ~8 dB sob as falas (sidechain).
  A mixagem final sai a -16 LUFS.

## Próximos dias

O número da contagem é um parâmetro. `?dia=14` muda a placa e a cartela final. A fala "Faltam quinze dias."
precisa de um take novo para cada dia, com uma linha nova em `voices/lines.tsv`.

## Renderizar de novo

```bash
cd videos/nocthera-classe-cavaleiro
python3 -m http.server 8000                                   # ao vivo: http://localhost:8000/  (?dia=14, ?wide)
node tools/stills.mjs /tmp/st 540x960 9.2 14.4 21.6          # quadros de revisão
node tools/render.mjs /tmp/r 1080x1920 30 30                  # quadros + paper.wav + music.wav (~30-40 min)
python3 tools/voice.py /tmp/r 30                              # voice.wav
python3 tools/sfx.py /tmp/r/sfx.wav 30                        # sfx.wav
bash tools/encode.sh /tmp/r nocthera-classe-cavaleiro-15-dias.mp4 30
```

## Arquivos

- `scene.js`: o mundo e o filme. Inclui a linha do tempo `T`, as peças, o boneco articulado do Cavaleiro
  (braço, espada, escudo), os efeitos das habilidades, a câmera por plano e a luz.
- `titles.js`: as cartelas de papel, com os ícones de habilidade do jogo.
- `harness.js`, `lib/`: o harness da skill papercraft.
- `vendor/`: three.js r187.
- `assets/`: logotipo, símbolo, ícones do Cavaleiro e fonte Cinzel, vindos do repositório Realms-of-Nocthera-2.
