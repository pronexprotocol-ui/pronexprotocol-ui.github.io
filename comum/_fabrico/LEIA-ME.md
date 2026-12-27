# Como se fazem as figuras, os vídeos e as imagens da PRONEX

O desenho atual é o da 9.3 (27-12-2026): figuras de cor sólida com muito pormenor, desenhos a tinta e o Kaizer em 2D.

## Em uso
| Pasta ou ficheiro | O que faz | Resultado |
|---|---|---|
| `figuras/solido.py`, `detalhe.py` | as formas e o pormenor (costuras, parafusos, serrilhas, molas, pano, papel), as cores, a luz e a sombra (Blender, `pip install bpy`) | |
| `figuras/lote1.py` a `lote5.py` + `corre.sh` | os 71 objetos 3D, um por função; `bash corre.sh 640 56 lote3 telefone` faz só um; `ver.py` junta-os numa folha | `gde/*.png` |
| `figuras/publica.py` | passa os PNG para WebP, em dois tamanhos | `comum/objetos/` |
| `figuras/gira.py` | a peça que se roda com o dedo na página de Modelação 3D (108 imagens) | `comum/objetos/gira/` |
| `figuras/cena.py` | o comando que se monta e entra numa página, no Início (87 imagens); `cena.py publica` põe-as no sítio | `comum/cena/g/` e `p/` |
| `figuras/interpola.py` | mais fotogramas entre os da cena (173), para o vídeo da marca correr sem saltos | fora do repositório |
| `figuras/toon.py` | transforma uma cena 3D num desenho a tinta: três tons, traço, luz de contorno | |
| `figuras/mat2d.py` | o desenho de cada matéria (`mat2d.py psicologia`; depois `mat2d.py publica`) | `comum/materias/` |
| `figuras/av2d.py`, `corta_av.py` | os avatares (`corta_av.py grava`) | `comum/avatares/` |
| `anuncios/retratos.mjs` | os retratos da Rita e do Tomás, com o desenho dos vídeos | `comum/avatares/rita.webp`, `tomas.webp` |
| `figuras/pecas.py`, `pecas_cerebro.py`, `pecas_mala.py`, `loja_fecha.py`, `loja_junta.py` | as peças que se mexem nos vídeos: relógio, livro, cérebro, mala e a rua com a padaria a fechar | fora do repositório |
| `kz.mjs` | as imagens paradas do Kaizer em 2D, tiradas de `comum/kz.js`, que se junta a partir de `kz/` com `kz/junta.mjs` (é em `kz/` que ele se desenha e se anima) | `comum/kz/` |
| `anuncios/` | os vídeos: matérias, boas-vindas e marca (ver o `LEIA-ME.md` da pasta) | `comum/videos/` |
| `arranque.mjs` | a imagem que o iPhone mostra ao abrir | `comum/marca/arranque-*.png` |
| `partilha.mjs` | a imagem que aparece ao partilhar uma ligação | `fonte/imagens/og-9*.jpg` |
| `ecras.mjs` | as fotografias da app para as lojas e para a instalação | `comum/marca/ecra-*.png` |
| `icones.mjs` | os ícones (biblioteca Phosphor) | `comum/icones.js` |

## Antigo (até à 8.4, já não se usa)
`base.py`, `pecas.py`, `escultor.py`, `guardiao.py`, `cena_juntos.py`, `acoes_blend.py`, `gerar_blend.py`, `ensaio.py`, `exporta.py`, `exportar.py`, `ANIMACOES.md` e `filme/`:
as peças de cristal, o guardião 3D e os vídeos antigos. Ficam para consulta. O resultado completo está na etiqueta `site-v8.4`.
