#!/usr/bin/env bash
# =========================================================
# 《夜莺》· BGM 编码（v1.8）
# ---------------------------------------------------------
# 输入：build/bgm/<name>.wav（tools/make_bgm.py 合成）
# 输出：music/bgm/<name>.mp3
#   44.1kHz · 单声道 · 96kbps · −18 LUFS · 峰值 ≤ −3dBFS · 去 45Hz 以下
#   -write_xing 1：写入 gapless 信息（Chrome / WebView 会据此裁掉编码 padding）
#
# 用法：
#   python3 tools/make_bgm.py --all && bash tools/encode_bgm.sh
#   bash tools/encode_bgm.sh --verify     # 只做体积 / 响度 / 声道验收
# =========================================================
set -euo pipefail

ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
IN_DIR="$ROOT/build/bgm"
OUT_DIR="$ROOT/music/bgm"
LIMIT_KB=700
LIMIT_TOTAL_KB=6144

cd "$ROOT"

verify() {
  echo "—— 体积 ——"
  local total=0
  for f in "$OUT_DIR"/*.mp3; do
    [ -e "$f" ] || continue
    local kb
    kb=$(( ($(wc -c < "$f") + 1023) / 1024 ))
    total=$(( total + kb ))
    local mark="ok"
    [ "$kb" -le "$LIMIT_KB" ] || mark="超限!"
    printf '  %-10s %4d KB  %s\n' "$(basename "$f")" "$kb" "$mark"
  done
  printf '  合计 %d KB（上限 %d KB）\n' "$total" "$LIMIT_TOTAL_KB"
  [ "$total" -le "$LIMIT_TOTAL_KB" ] || { echo "！合计超出 6MB"; return 1; }

  echo "—— 参数 ——"
  for f in "$OUT_DIR"/*.mp3; do
    [ -e "$f" ] || continue
    # ffprobe 的实际输出顺序：sample_rate / channels / duration / bit_rate
    local rate ch dur br
    info=$(ffprobe -v error -select_streams a:0 \
      -show_entries stream=sample_rate,channels,duration,bit_rate \
      -of default=noprint_wrappers=1:nokey=1 "$f")
    rate=$(printf '%s\n' "$info" | sed -n 1p)
    ch=$(printf '%s\n' "$info" | sed -n 2p)
    dur=$(printf '%s\n' "$info" | sed -n 3p)
    br=$(printf '%s\n' "$info" | sed -n 4p)
    local mark="ok"
    [ "$ch" = "1" ] || mark="不是单声道!"
    [ "$rate" = "44100" ] || mark="$mark 采样率异常!"
    printf '  %-10s ch=%s %sHz %.1fs %skbps  %s\n' "$(basename "$f")" "$ch" "$rate" "$dur" "$((br/1000))" "$mark"
  done

  echo "—— 响度（ebur128）——"
  for f in "$OUT_DIR"/*.mp3; do
    [ -e "$f" ] || continue
    local out I P
    out=$(ffmpeg -hide_banner -nostats -i "$f" -af ebur128=peak=true -f null - 2>&1 \
          | grep -E '^ +I:|^ +Peak:' | tail -2)
    I=$(printf '%s\n' "$out" | grep 'I:' | awk '{print $2}')
    P=$(printf '%s\n' "$out" | grep 'Peak:' | awk '{print $2}')
    printf '  %-10s I=%s LUFS  Peak=%s dBFS\n' "$(basename "$f")" "${I:-?}" "${P:-?}"
  done
}

if [ "${1:-}" = "--verify" ]; then
  verify
  exit 0
fi

shopt -s nullglob
files=("$IN_DIR"/*.wav)
if [ ${#files[@]} -eq 0 ]; then
  echo "build/bgm 里没有 wav：先跑 python3 tools/make_bgm.py --all"
  exit 1
fi

mkdir -p "$OUT_DIR"
for f in "${files[@]}"; do
  name="$(basename "$f" .wav)"
  echo "编码 $name.wav → music/bgm/$name.mp3"
  ffmpeg -y -hide_banner -loglevel error -i "$f" \
    -af "highpass=f=45,loudnorm=I=-18:TP=-3:LRA=8,aresample=44100" \
    -ac 1 -ar 44100 -c:a libmp3lame -b:a 96k \
    -write_xing 1 -id3v2_version 0 \
    "$OUT_DIR/$name.mp3"
done

echo
verify
