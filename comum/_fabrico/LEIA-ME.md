# Como se fazem as figuras, os vídeos e as imagens da PRONEX

O desenho atual é o da 9.5 (27-12-2026): figuras 3D de cor sólida com muito pormenor, também nas matérias, e o Nex em 2D.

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
| `figuras/mat3d.py` | a figura de cada matéria, em 3D e sem linhas à volta (desde a 9.5). O `mat2d.py` é o desenho a tinta anterior | `comum/materias/` |
| `figuras/lobos.py` | o cérebro com cada zona da sua cor, para a ferramenta de Psicologia | `comum/objetos/cerebro/` |
| `figuras/anatomia.py` | o cérebro das perguntas de Psicologia (lobos, áreas, interior, visto de cima), a partir do modelo BodyParts3D, que se descarrega à parte (`BP3D=pasta dos STL`), e um mapa com uma cor por zona | `comum/obras/cer-*.webp` |
| `figuras/neuronio.py` | o neurónio e a sinapse, modelados aqui, com o mesmo mapa de zonas | `comum/obras/neuronio.webp`, `sinapse.webp` |
| `zonas.py` | lê os mapas, tira o contorno de cada zona e põe o número no sítio (`python3 zonas.py pasta-das-imagens`) | `pronex_study/_aulas/exercicios/zonas.json` |
| `figuras/antesdepois.py` | as 27 imagens de Modelação 3D com o antes e o depois, ou com quatro resultados (`python3 antesdepois.py PASTA` e depois `junta PASTA`); as contagens verdadeiras ficam em `contagens.json` | `comum/obras/bl-*.webp` e o mesmo `zonas.json` |
| `desenhos.py` | os 51 desenhos de Desenho A, calculados com a perspetiva certa; o erro é sempre um só e está escrito no código | `comum/obras/des-*.svg` e o mesmo `zonas.json` |
| `icone_app.py` | os ícones da app e do separador, a partir do logótipo verdadeiro | `comum/marca/`, `favicon.ico` |
| `dicionario/` | o dicionário de Inglês (`dicionario.py`) e as palavras de ligação escritas à mão (`ligacao.txt`) | `pronex_study/disc/dic/` |
| `figuras/av2d.py`, `corta_av.py` | os avatares (`corta_av.py grava`) | `comum/avatares/` |
| `anuncios/retratos.mjs` | os retratos da Rita e do Tomás, com o desenho dos vídeos | `comum/avatares/rita.webp`, `tomas.webp` |
| `figuras/pecas.py`, `pecas_cerebro.py`, `pecas_mala.py`, `loja_fecha.py`, `loja_junta.py` | as peças que se mexem nos vídeos: relógio, livro, cérebro, mala e a rua com a padaria a fechar | fora do repositório |
| `kz.mjs` | as imagens paradas do Kaizer em 2D, tiradas de `comum/kz.js`, que se junta a partir de `kz/` com `kz/junta.mjs` (é em `kz/` que ele se desenha e se anima) | `comum/kz/` |
| `anuncios/` | os vídeos: matérias, boas-vindas e marca (ver o `LEIA-ME.md` da pasta) | `comum/videos/` |
| `arranque.mjs` | a imagem que o iPhone mostra ao abrir | `comum/marca/arranque-*.png` |
| `partilha.mjs` | a imagem que aparece ao partilhar uma ligação | `fonte/imagens/og-9*.jpg` |
| `ecras.mjs` | as fotografias da app para as lojas e para a instalação | `comum/marca/ecra-*.png` |
| `lojas.mjs` | as oito imagens para o Google Play e a App Store (1080 × 1920) e a imagem de destaque (1024 × 500) | `fonte/_nao-publicar/lojas/` |
| `icones.mjs` | os ícones (biblioteca Phosphor) | `comum/icones.js` |

## Antigo (até à 8.4, já não se usa)
`base.py`, `pecas.py`, `escultor.py`, `guardiao.py`, `cena_juntos.py`, `acoes_blend.py`, `gerar_blend.py`, `ensaio.py`, `exporta.py`, `exportar.py`, `ANIMACOES.md` e `filme/`:
as peças de cristal, o guardião 3D e os vídeos antigos. Ficam para consulta. O resultado completo está na etiqueta `site-v8.4`.
