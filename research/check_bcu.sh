#!/usr/bin/env bash
# Run in a disposable directory. The BCU common library is used only for numerical checks.
set -euo pipefail
r=$(cd "$(dirname "$0")" && pwd)
tmp=$(mktemp -d)
trap 'rm -rf "$tmp"' EXIT
cd "$tmp"
rev=8130a632802f579847fd681a0c9b98b4da079e1d
if [[ -n "${BCU_SOURCE:-}" ]]; then
  src=$BCU_SOURCE
else
  git clone -q https://github.com/battlecatsultimate/BCU_java_util_common.git bcu
  git -C bcu checkout -q "$rev"
  src=$tmp/bcu
fi
test "$(git -C "$src" rev-parse HEAD)" = "$rev"
mkdir classes lib
while read -r dep; do
  if [[ -n "${BCU_LIB:-}" ]]; then
    cp "$BCU_LIB/${dep##*/}" lib/
  else
    curl -fsSL "https://repo.maven.apache.org/maven2/$dep" -o "lib/${dep##*/}"
  fi
done < "$r/bcu-dependencies.txt"
find "$src" -name '*.java' > sources
java -m jdk.compiler/com.sun.tools.javac.Main -encoding UTF-8 -cp "$(echo lib/*.jar|tr ' ' ':')" -d classes @sources "$r/Fixture.java"
gzip -dc "$r/input01.gz" > data.in
g++ -std=c++17 -O3 -fopenmp "$r/measure.cpp" -o compute
ln -s compute model
export OMP_NUM_THREADS="${OMP_NUM_THREADS:-6}"
python3 "$r/bcuprobe.py"
python3 "$r/bcu_trials.py"
if [[ "${NGC_FRONTIER:-0}" == 1 ]]; then
  python3 "$r/verify_frontier.py" --model ./compute --full
fi
