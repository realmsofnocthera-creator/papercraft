# Realms of Nocthera — Série de Classes: Feiticeiro (contagem regressiva, papercraft)

Terceiro vídeo da série de classes, junto com a contagem regressiva para o lançamento de **19/12/2026** (hoje: **faltam 12 dias**).
Formato vertical (Reels, TikTok, Shorts, Stories), 1080x1920, 30 fps, 30 s, no estilo pop-up de papel da skill
`skills/papercraft`. Tem trilha de piano, percussão e magias sintetizadas, sons de papel e **vozes em pt-BR** (ElevenLabs, `eleven_v4`).

Arquivo final (MP4 otimizado: H.264 High, yuv420p, faststart, ~13 MB): `nocthera-classe-feiticeiro-12-dias.mp4`

O visual vem da arte do jogo (`vocacao-feiticeiro.webp`): chapéu de bruxa carmesim alto com faixa creme e berloques dourados,
cabelo prateado ondulado, máscara escura nos olhos, corpete carmesim, saia em camadas com renda creme, manga em sino, botas marrons
e o cajado com a orbe vermelha numa coroa dourada. As habilidades são as de `src/rules/classes.ts`.

## Roteiro

| Tempo | Plano | Cartela / habilidade |
|---|---|---|
| 0–3 s | Noite. A placa com o número **12** se ergue no caminho; os braseiros acendem um a um | "CONTAGEM REGRESSIVA · LANÇAMENTO" |
| 3–6,6 s | O Feiticeiro se ergue na arena; a orbe do cajado acende | Vocação: **Feiticeiro** (ícone do jogo) |
| 6,6–8,4 s | O **Cavaleiro do Vazio**, um cultista e os ratos da peste se erguem do outro lado | — |
| 8,4–10,8 s | O cajado vai atrás e empurra: orbes violeta voam e acertam (ataques **1** e **2** na contagem) | **Faísca Arcana** (básica) |
| 10,8–13,2 s | Cajado ao alto, uma orbe grande cruza a arena: estrela violeta no inimigo, lascas de pedra rachadas, os servos caem (ataque **3**) | **Explosão Arcana** (especial: a cada 3 ataques, 200 %) |
| 13,2–15,6 s | Um sigilo de runas sobe atrás dela e gira; fitas violeta sobem pelo corpo; "+10 %" | **Fluxo Arcano** (passiva I: +10 % de dano mágico) |
| 15,6–19,2 s | O corte do Vazio derruba a Feiticeiro (luz vermelha); três **cargas** (orbes) se juntam ao redor dela, uma a uma; ela se levanta | **Acúmulo Arcano** (passiva II: até 3 cargas, +10 % cada no próximo ataque) |
| 19,2–24 s | As cargas entram no cajado: ataques **4, 5 e 6** com a barra do inimigo caindo; uma estrela de cristal nasce atrás dela, a cena se enche de violeta, ela levita e o **7º** ataque cai: pilar de luz arcana, rochas e o escudo do inimigo se quebra | **Cataclismo Arcano** (suprema: a cada 7 ataques, 400 %, +25 % no sobreescudo) |
| 24–30 s | A Feiticeiro diante da placa "12 DIAS", entre os braseiros | logotipo + "FALTAM 12 DIAS · LANÇAMENTO / 19 · 12 · 2026" |

Os cortes caem no compasso da trilha (100 bpm): 3,0 · 6,6 · 8,4 · 10,8 · 13,2 · 15,6 · 19,2 · 24,0 s.
A luz conta a história: noite azul com braseiros e a orbe vermelha → violeta com o sigilo → vermelho-sangue na queda → inundação violeta no cataclismo.
Os títulos ficam entre 15 % e 66 % da altura, livres das barras das plataformas.
Um detalhe de jogo: o nome da vocação no jogo é "Feiticeiro" (a arte é feminina), então as cartelas usam o nome do jogo.

## Vozes

| Tempo | Voz | Fala |
|---|---|---|
| 0,4 s | Nassif (narrador) | "Faltam doze dias." |
| 3,2 s | Nassif | "Feiticeiro. O poder arcano em estado puro." |
| 7,45 s | Mauricio Nocce (Cavaleiro do Vazio) | "O Vazio… chegou." |
| 10,85 s | Bruna Costa (a Feiticeiro) | "Sinta o arcano!" |
| 16,45 s | Mauricio Nocce | "Ajoelhe-se." |
| 18,3 s | Bruna Costa | "Ainda não terminei." |
| 20,85 s | Bruna Costa | "Cataclismo!" |
| 22,4 s | Nassif | "Domine o arcano." |
| 24,5 s | Nassif | "Realms of Nocthera. Escolha a sua vocação." |

As falas e os tempos ficam em `voices/lines.tsv`; os takes escolhidos e os alternativos ficam em `voices/takes/` (e `alt/`). Para trocar
um take, basta mudar o id na primeira coluna. `sinta_arcano` é o take de "Sinta o arcano!" sem os 3,3 s iniciais (o modelo leu parte da
marcação de áudio em voz alta; as palavras começam em 3,36 s).

## Áudio

- `score.js`: piano de feltro, 100 bpm (a mesma trilha da série). Ré menor na espera e na luta, sol menor na queda, ré maior no cataclismo.
- `tools/sfx.py`: tambores graves no pulso da luta, "batimento cardíaco" na queda, orbes cantando e explodindo (shimmer + boom),
  sigilo, cargas, pedra rachando, braseiros acendendo e crescendo para o cataclismo. Tudo sintetizado (numpy) nos tempos do roteiro
  (o dicionário `T` repete o de `scene.js`: mantenha os dois em sincronia).
- `tools/encode.sh`: mixa papel, música, efeitos e voz (a trilha cede sob as falas, sidechain). Saída a -16 LUFS, MP4 otimizado.

## Próximos dias

O número da contagem é um parâmetro. `?dia=11` muda a placa e a cartela final. A fala "Faltam doze dias." precisa de um take novo
para cada dia, com uma linha nova em `voices/lines.tsv`.

## Renderizar de novo

```bash
cd videos/nocthera-classe-feiticeiro
python3 -m http.server 8000                                   # ao vivo: http://localhost:8000/  (?dia=12, ?wide)
node tools/stills.mjs /tmp/st 540x960 9.3 11.75 14.3 21.5     # quadros de revisão
node tools/render.mjs /tmp/r 1080x1920 30 30                  # quadros + paper.wav + music.wav (~40 min)
python3 tools/voice.py /tmp/r 30                              # voice.wav
python3 tools/sfx.py /tmp/r/sfx.wav 30                        # sfx.wav
bash tools/encode.sh /tmp/r nocthera-classe-feiticeiro-12-dias.mp4 30
```

## Arquivos

- `scene.js`: o mundo e o filme. Inclui a linha do tempo `T`, as peças, o boneco articulado do Feiticeiro (braço com manga em sino,
  cajado), os efeitos das habilidades (orbe, estrela, sigilo, cargas, cristal, pilar), a contagem 1–7, a barra do inimigo, a câmera por plano e a luz.
- `titles.js`: as cartelas de papel, com os ícones de habilidade do jogo.
- `harness.js`, `lib/`: o harness da skill papercraft.
- `vendor/`: three.js r187.
- `assets/`: logotipo, símbolo, ícones do Feiticeiro (`feiticeiro-1..5.webp`) e fonte Cinzel, vindos do repositório Realms-of-Nocthera-2.
