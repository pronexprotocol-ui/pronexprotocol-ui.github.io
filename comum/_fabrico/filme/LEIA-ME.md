# Oficina dos vídeos, das capas e do Nex

Tudo o que se vê em `comum/videos/`, `comum/capas/` e `comum/nex/` sai daqui. Nada é descarregado de bancos de imagens, de vídeo ou de música.

| Ficheiro | O que faz |
|---|---|
| `../guardiao.py`, `../escultor.py` | Modelam o Nex em Blender. `python guardiao.py exporta leve ../modelos/guardiao.json` faz a versão da app; `exporta alto m/g_alto.json`, a dos vídeos e dos clipes; `foto 720 72 normal:mt/normal.json` tira a fotografia de uma pose. |
| `acoes.mjs`, `../acoes_blend.py` | Passam as 82 animações para um ficheiro do Blender, com um osso por peça. |
| `clipes.mjs` | Um clipe com fundo transparente por animação. |
| `folha2.mjs`, `tira.mjs` | Folhas para rever animações: vários momentos lado a lado. |
| `../exporta.py` | Passa as peças 3D para o formato lido por `comum/cristal3d.js` (`python exporta.py mat,moeda m`). |
| `materias.js` | Por matéria: cores, peças, frase de abertura, três ideias e texto final. É aqui que se muda o que um anúncio diz. |
| `cena.js` | Céu, vale de cristal, luz e texto num só quadro. |
| `filme.js` | As cenas do vídeo de boas-vindas e dos anúncios. Cada fotograma depende só do tempo. |
| `musica.py` | Compõe a música e os sons (`python musica.py boas som/boas.wav`). Com um terceiro argumento, um JSON `[{"f":"voz/01.wav","t":3.0}]`, mistura a voz e baixa a música por baixo dela. |
| `labios.py` | Transforma uma voz gravada na boca do Nex, imagem a imagem: `python labios.py som/voz.json som/labios.json`. Serve qualquer voz. |
| `ritmo.js` | Os gestos do dedo no telemóvel do vídeo (quando e quanto desliza). É lido pelas capturas e pelo filme, para haver uma captura por imagem. |
| `ecras.mjs` | Fotografa os ecrãs verdadeiros da app que aparecem no telemóvel do vídeo. `SO=escolher` refaz só o primeiro gesto. |
| `quadros.mjs` | Folha com alguns fotogramas, para rever antes de filmar. |
| `saltos.mjs` | Procura saltos entre imagens seguidas: `node saltos.mjs 640 360 '[[2,4]]'`. Um salto a sério passa de 2. |
| `filma.mjs` | Desenha todos os fotogramas e junta-os com o som num `.mp4`, a 60 por segundo. Nas viagens da câmara soma vários instantes por imagem. |
| `capas.mjs`, `capas_webp.py` | `node capas.mjs c,h,v,q mat,hca pasta` desenha as capas (formatos e lugares das peças em `materias.js` → `FORMATOS`) e `python capas_webp.py pasta` põe-nas em `comum/capas/`. |
| `matrizes.mjs`, `folhagestos.mjs` | Posição de cada parte do Nex em cada pose; folha com todos os gestos. |

Ordem para refazer um vídeo, com um servidor na raiz do repositório (`python3 -m http.server 8210`) e a partir desta pasta:
1. exportar os modelos para `m/` (as peças usadas em `materias.js` e `g_alto.json`);
2. `node ecras.mjs 390 escuro psicologia` (só para o de boas-vindas);
3. voz: um ficheiro por frase em `som/voz/` e `som/voz.json` com o segundo em que cada uma começa; `python labios.py som/voz.json som/labios.json`;
4. `python musica.py boas som/boas_voz.wav som/voz.json` ou `python musica.py filosofia som/filosofia.wav`;
5. tudo de uma vez: `bash fila.sh` e, ao mesmo tempo, `TRAS=1 bash fila.sh` (filma aos bocados de 5 segundos para `v62/`; se parar a meio, corre-se outra vez e continua). Um só: `node filma.mjs boas 1920 1080 som/boas_voz.wav mestre.mp4 60 17` e, ao alto, `720 1280`. Para a app, reduz-se o mestre para 1280 × 720.

As pastas `m/`, `som/`, `ecras/` e `mt/` são geradas e não ficam no repositório.

Só os anúncios das matérias: `SO_ANUNCIOS=1 SOM=<pasta dos .wav> SAI=<pasta de saída> bash fila.sh` e, ao mesmo tempo, o mesmo com `TRAS=1`. Os 20 demoram cerca de uma hora em dois processadores. A imagem de entrada de cada um é o fotograma dos 2,2 segundos.
