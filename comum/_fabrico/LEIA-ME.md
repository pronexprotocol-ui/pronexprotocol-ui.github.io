# Como se fazem as figuras, os vídeos e as imagens da PRONEX

O desenho atual é o da 9.0 (24-12-2026): cor sólida, uma figura de cada vez, sem texturas nem enfeites.

## Em uso
| Pasta ou ficheiro | O que faz | Resultado |
|---|---|---|
| `figuras/solido.py` | as formas, as cores, a luz e a sombra (Blender, `pip install bpy`) | |
| `figuras/objetos.py` + `corre.sh` | os objetos 3D; `bash corre.sh 640 48 telefone` faz só um | `figuras/out/*.png` |
| `figuras/publica.py` | passa os PNG para WebP, em dois tamanhos | `comum/objetos/` |
| `figuras/gira.py` | a peça que se roda com o dedo na página de Modelação 3D | `comum/objetos/gira/` |
| `figuras/cena_cubo.py` | o cubo que passa a site, no Início (64 imagens) | `comum/cena/g/` e `p/` |
| `figuras/nex2d/nex.py`, `poses.py` | o Nex a traço, por partes, para se animar | `comum/nex2d/nex.svg` |
| `figuras/nex2d/materias.py`, `avatares.py` | o desenho de cada matéria e os avatares | `comum/materias/`, `comum/avatares/` |
| `anuncios/` | os vídeos: matérias, boas-vindas e marca (ver o `LEIA-ME.md` da pasta) | `comum/videos/` |
| `arranque.mjs` | a imagem que o iPhone mostra ao abrir | `comum/marca/arranque-*.png` |
| `partilha.mjs` | a imagem que aparece ao partilhar uma ligação | `fonte/imagens/og-9*.jpg` |
| `ecras.mjs` | as fotografias da app para as lojas e para a instalação | `comum/marca/ecra-*.png` |
| `icones.mjs` | os ícones (biblioteca Phosphor) | `comum/icones.js` |

## Antigo (até à 8.4, já não se usa)
`base.py`, `pecas.py`, `escultor.py`, `guardiao.py`, `cena_juntos.py`, `acoes_blend.py`, `gerar_blend.py`, `ensaio.py`, `exporta.py`, `exportar.py`, `ANIMACOES.md` e `filme/`:
as peças de cristal, o guardião 3D e os vídeos antigos. Ficam para consulta. O resultado completo está na etiqueta `site-v8.4`.
