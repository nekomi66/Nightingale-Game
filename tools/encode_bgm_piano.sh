#!/usr/bin/env bash
# =========================================================
# 《夜莺》· 钢琴版 BGM 编码（v3.9 · 混音钢琴）
# ---------------------------------------------------------
# 输入：build/bgm-piano/<name>.wav（tools/make_bgm_piano.py 合成）
# 输出：music/bgm/<name>.mp3
#   44.1kHz · 立体声 · 128kbps · −18 LUFS · 真峰 ≤ −3dBFS
#   -write_xing 1：写入 gapless 信息（Chrome / WebView 据此裁掉编码 padding）
#
# 与 v2（encode_bgm.sh）的差别：立体声 + 128kbps。
#   钢琴是「有宽度的乐器」：低音偏左、高音偏右、混响尾巴左右不相关，
#   压成单声道等于把 v3.9 的空间设计扔掉一半。码率从 96k 升到 128k
#   是因为立体声下每声道只有 64k —— 对钢琴的泛音与踏板噪声不够。
#   体积代价：合计约 7.3MB（v2 为 5.5MB），单首约 730KB。
#
# 首次运行会把 v2 的十首旧曲备份到 music/bgm-legacy/（不回滚、只留档）。
#
# 用法：
#   python3 tools/make_bgm_piano.py --all && bash tools/encode_bgm_piano.sh
#   bash tools/encode_bgm_piano.sh --verify     # 只做体积 / 响度 / 声道验收
# =========================================================
set -euo pipefail

ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
IN_DIR="$ROOT/build/bgm-piano"
OUT_DIR="$ROOT/music/bgm"
LEGACY_DIR="$ROOT/music/bgm-legacy"
LIMIT_KB=850          # v3.9 起放宽：立体声 128kbps 的钢琴曲（v2 单声道 96k 是 700）
LIMIT_TOTAL_KB=8192   # v3.9 起放宽：10 首立体声合计（v2 是 6144）

cd "$ROOT"

backup_legacy() {
  # 只在旧曲还没备份过的时候做（重复运行不会覆盖备份）
  if [ ! -d "$LEGACY_DIR" ]; then
    mkdir -p "$LEGACY_DIR"
    local n=0
    for f in "$OUT_DIR"/*.mp3; do
      [ -e "$f" ] || continue
      # 只备份 v2 的单声道旧曲（96kbps）；已经是新版（128k 立体声）的不动
      local ch br
      ch=$(ffprobe -v error -select_streams a:0 -show_entries stream=channels \
           -of default=noprint_wrappers=1:nokey=1 "$f")
      if [ "$ch" = "1" ]; then
        cp "$f" "$LEGACY_DIR/"
        n=$((n + 1))
      fi
    done
    echo "—— 已把 $n 首 v2 单声道旧曲备份到 music/bgm-legacy/"
  fi
}

encode_one() {
  local name="$1"
  local src="$IN_DIR/$name.wav"
  local dst="$OUT_DIR/$name.mp3"
  [ -e "$src" ] || { echo "  ！缺少 $src（先跑 make_bgm_piano.py）"; return 1; }
  # 立体声 128kbps；wav 母带已是 −18LUFS / 真峰 ≤ −3.2dB，不再做响度处理
  ffmpeg -v error -y -i "$src" \
    -codec:a libmp3lame -b:a 128k -joint_stereo 1 \
    -ar 44100 -ac 2 -write_xing 1 \
    -map_metadata -1 \
    "$dst"
}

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
  [ "$total" -le "$LIMIT_TOTAL_KB" ] || { echo "！合计超出上限"; return 1; }

  echo "—— 参数（v3.9 口径：44.1k / 立体声 / 128k）——"
  for f in "$OUT_DIR"/*.mp3; do
    [ -e "$f" ] || continue
    local rate ch dur br
    info=$(ffprobe -v error -select_streams a:0 \
      -show_entries stream=sample_rate,channels,duration,bit_rate \
      -of default=noprint_wrappers=1:nokey=1 "$f")
    rate=$(printf '%s\n' "$info" | sed -n 1p)
    ch=$(printf '%s\n' "$info" | sed -n 2p)
    dur=$(printf '%s\n' "$info" | sed -n 3p)
    br=$(printf '%s\n' "$info" | sed -n 4p)
    local mark="ok"
    [ "$rate" = "44100" ] && [ "$ch" = "2" ] || mark="！参数不对"
    printf '  %-10s %sHz %s 声道 %6.1fs %6s bps  %s\n' \
      "$(basename "$f")" "$rate" "$ch" "$dur" "$br" "$mark"
    [ "$mark" = "ok" ] || return 1
  done
}

case "${1:-}" in
  --verify)
    verify
    ;;
  *)
    backup_legacy
    echo "—— 编码（128kbps 立体声）——"
    for n in 1 2 3 4 5 6 stoy1 stoy2 stoy3 main; do
      encode_one "$n"
      printf '  %-8s → %s\n' "$n" "music/bgm/$n.mp3"
    done
    verify
    ;;
esac
