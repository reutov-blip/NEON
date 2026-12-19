#!/usr/bin/env bash
# v2.2.1: alle Tests parallel über die CPU-Kerne (Node + Browser). Logs: /workspace/exp/testlog/<test>.log, Zusammenfassung _summary.txt.
#   bash tools/runall.sh            voller Lauf (Freigabe)
#   bash tools/runall.sh --quick    Kerntests + simtest 1 Seed × 200 Tage (für kleine Änderungen, ca. 1–2 min)
#   Optionen: -j N (Node-Jobs, Standard nproc-2), -b N (Browser-Jobs, Standard 3), --serial (alte Reihenfolge, nur zum Vergleich)
# Reihenfolge: längste Tests zuerst (Laufzeiten aus dem letzten Lauf, tools/.testtimes). simtest läuft in 6 Teilen (SIMTEST_SHARD).
# Gemeinsame Zwischenstände (newGame + N Tage) kommen aus tools/simcache.js und werden vorab parallel vorgewärmt.
cd "$(dirname "$0")/.."; export LOG=/workspace/exp/testlog; mkdir -p $LOG; export NODE_PATH=/workspace/ptdeps/node_modules
NODE_T="contigtest v221test v22test v21test v20test v16test dealertest v15test balance15q v12test firstwartest v11test simtest biztest couptest routetest decaudit dectest evtest god8 luxtest pinktest placetest pstest stufentest tickertest trophtest vgtest viptest warlogtest warreasons warrules9 tickeraudit10 godtest headlinetest"
BROW_T="p23play p2uitest p3uitest natblktest v15shots arsenaltest maplesbar uitest v09uitest v10uitest topbartest navtest tiptest rectest roletest audiotest evlayout chroniktest"  # tools.js = alter v0.3-Diagnoseskript ohne Prüfungen (schon in v0.9 veraltet)
QUICK_NODE="contigtest v221test v22test v21test dealertest simtest-q"; QUICK_BROW="uitest"
NC=$(nproc); J=$(( NC > 3 ? NC - 2 : 1 )); BJ=3; MODE=full; SHARDS=6
while [ $# -gt 0 ]; do case "$1" in --quick) MODE=quick;; --serial) MODE=serial;; -j) J=$2; shift;; -b) BJ=$2; shift;; esac; shift; done
TIMES=tools/.testtimes; touch $TIMES
run() { local t=$1; local s=$(date +%s); local rc
  case "$t" in
    simtest#*) SIMTEST_SHARD="${t#simtest#}/$SHARDS" timeout 1500 node tools/simtest.js > "$LOG/$t.log" 2>&1; rc=$?;;
    simtest-q) timeout 600 node tools/simtest.js 1 200 > "$LOG/$t.log" 2>&1; rc=$?;;
    *) timeout 1500 node tools/$t.js > "$LOG/$t.log" 2>&1; rc=$?;;
  esac
  echo "$t rc=$rc $(( $(date +%s)-s ))s $(grep -cE '^FEHL|FEHLER' "$LOG/$t.log") Fehlzeilen" >> $LOG/_summary.txt; }
export -f run; export SHARDS
order() { for t in "$@"; do echo "$(awk -v t="$t" '$1==t{print $2}' $TIMES | tail -1) $t"; done | sort -rn -k1,1 | awk '{print $NF}'; }  # bekannte lange Tests zuerst
T0=$(date +%s); : > $LOG/_summary.txt
if [ $MODE = serial ]; then for t in $NODE_T $BROW_T; do run $t; done
else
  if [ $MODE = quick ]; then NJ="$QUICK_NODE"; BR="$QUICK_BROW"
  else NJ=""; for t in $NODE_T; do if [ $t = simtest ]; then for i in $(seq 0 $((SHARDS-1))); do NJ="$NJ simtest#$i"; done; else NJ="$NJ $t"; fi; done; BR="$BROW_T"; fi
  # Vorwärmen der gemeinsamen Zwischenstände (ein Prozess pro Seed, parallel)
  [ $MODE = full ] && printf '%s\n' pick0-4242:160,260,320 4242:60,120,300,420 31:90,160,250 5:60,200 33:300 44:300 11:60,120 3:120,300 55:120 22:60 9:80 7:80 77:60 | xargs -P $NC -I{} node tools/simcache.js warm {} > $LOG/_simcache.log 2>&1
  order $NJ | xargs -P $J -I{} bash -c 'run "$1"' _ {} &
  order $BR | xargs -P $BJ -I{} bash -c 'run "$1"' _ {} &
  wait
fi
T1=$(date +%s)
# Laufzeiten für die nächste Reihenfolge merken (nur volle/quick Läufe)
[ $MODE != serial ] && { awk '{sub("s$","",$3); print $1, $3}' $LOG/_summary.txt; awk 'NR==FNR{seen[$1]=1; next} !seen[$1]' $LOG/_summary.txt $TIMES; } | sort -u -k1,1 > $TIMES.new && mv $TIMES.new $TIMES
sort $LOG/_summary.txt
NF=$(grep -vc ' rc=0 ' $LOG/_summary.txt); NJOBS=$(wc -l < $LOG/_summary.txt)
echo "RUNALL ($MODE): $NJOBS Jobs, $NF mit Fehler, Wandzeit $(( (T1-T0)/60 )) min $(( (T1-T0)%60 )) s (Node-Jobs $J, Browser-Jobs $BJ, Kerne $NC)"
[ $NF -eq 0 ]
