# fila.sh : filma tudo aos bocados. Correr duas vezes ao mesmo tempo (a segunda com TRAS=1) para usar os dois processadores; se parar, basta voltar a correr.
cd "$(dirname "$0")"; export SEG=${SEG:-5}; mkdir -p ${SAI:-v62}
M="mat filosofia portugues ingles desenho teologia modelacao3d python psicologia hca"; [ -n "$TRAS" ] && M="hca psicologia python modelacao3d teologia desenho ingles portugues filosofia mat"
f(){ [ -f "${SAI:-v62}/$1" ] || node filma.mjs $2 $3 $4 ${SOM:-som}/$5.wav ${SAI:-v62}/$1 60 $6; }
[ -n "$SO_ANUNCIOS" ] || { f boas_mestre.mp4 boas 1920 1080 boas_voz 17; f boas_mestre_v.mp4 boas 720 1280 boas_voz 19; }
for q in $M; do f materia-$q.mp4 $q 1280 720 $q 25; f materia-$q-v.mp4 $q 720 1280 $q 25; done; echo FIM
