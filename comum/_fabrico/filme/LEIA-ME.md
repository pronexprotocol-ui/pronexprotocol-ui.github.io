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
| `ecras.mjs` | Fotografa os ecrãs verdadeiros da app que aparecem no telemóvel do vídeo. |
| `quadros.mjs` | Folha com alguns fotogramas, para rever antes de filmar. |
| `filma.mjs` | Desenha todos os fotogramas e junta-os com o som num `.mp4`. |
| `capas.mjs`, `matrizes.mjs`, `folhagestos.mjs` | Capas; posição de cada parte do Nex em cada pose; folha com todos os gestos. |

Ordem para refazer um vídeo, com um servidor na raiz do repositório (`python3 -m http.server 8210`) e a partir desta pasta:
1. exportar os modelos para `m/` (as peças usadas em `materias.js` e `g_alto.json`);
2. `node ecras.mjs 390 escuro psicologia` (só para o de boas-vindas);
3. `python musica.py boas som/boas.wav` ou `python musica.py filosofia som/filosofia.wav`;
4. `node filma.mjs boas 1280 720 som/boas.wav boas-vindas.mp4 30 26` e, ao alto, `720 1280` com o nome a acabar em `-v`.

As pastas `m/`, `som/`, `ecras/` e `mt/` são geradas e não ficam no repositório.
