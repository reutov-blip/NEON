#!/usr/bin/env bash
# v2.2.1: Messung parallel – probe.js (Autokäufe, 600 Tage), Abdeckung und Balance (300 Tage) je Seed als eigener Prozess.
#   bash tools/measure.sh <outdir> [web-Ordner] [Seeds, Standard 11,22,33] [Probe-Tage, Standard 600]
# Ergebnis: <outdir>/summary.json (+ Einzeldateien), Laufzeiten in <outdir>/times.txt
cd "$(dirname "$0")/.."; export NODE_PATH=/workspace/ptdeps/node_modules
O=${1:?outdir}; W=$(realpath "${2:-web}"); SEEDS=${3:-11,22,33}; PD=${4:-600}; mkdir -p "$O"; O=$(realpath "$O"); : > "$O/times.txt"
export O W PD
job() { local k=${1%%:*} s=${1##*:} t0=$(date +%s%N)
  case $k in
    probe) WEB=$W node tools/measure/probe.js $s $PD > $O/probe_$s.json;;
    cov) node tools/measure/cov.js $W 300 $s > $O/cov_$s.json;;
    bal) node tools/measure/balcmp.js $W 300 $s > $O/bal_$s.txt;;
  esac; echo "$1 $(( ($(date +%s%N)-t0)/1000000 ))ms" >> $O/times.txt; }
export -f job
T0=$(date +%s%N)
for s in ${SEEDS//,/ }; do echo probe:$s; done > $O/jobs; for s in ${SEEDS//,/ }; do echo cov:$s; echo bal:$s; done >> $O/jobs
xargs -P $(nproc) -I{} bash -c 'job "$1"' _ {} < $O/jobs
WEB=$W node tools/measure/merge.js $O > $O/summary.json
echo "MEASURE: $(wc -l < $O/jobs) Jobs, Wandzeit $(( ($(date +%s%N)-T0)/1000000 )) ms, Summe Einzelzeiten $(awk '{sub("ms","",$2); s+=$2} END {print s}' $O/times.txt) ms" | tee -a $O/times.txt
