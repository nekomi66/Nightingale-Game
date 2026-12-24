#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""《夜莺》· 故事清单生成器（v1.9）

扫描 memory/ 与 archive/ 目录，生成根目录的 stories.list.js。
引擎（index.html）优先读这份清单；缺失时退回序号探测。

英文书名从 js/i18n/stories.en.json 取（由 tools/i18n/build-stories.mjs
生成），写成 nameEn 字段；缺这份对照表也能跑，只是 nameEn 留空，
切英文时书名退回词典翻译。

用法：
    python3 tools/scan.py            # 扫描并写 ./stories.list.js
    python3 tools/scan.py --check    # 只校验：清单是否与目录一致（不一致退出码 1）
    python3 tools/scan.py --strict   # 生成 strict:true 的清单（清单即完整列表）
    python3 tools/scan.py --dry-run  # 只打印，不写文件

约定：
    memory/  → story1.js story2.js …   （面板「记忆」）
    archive/ → stoy1.js  stoy2.js  …   （面板「故事」）
    文件名必须全小写、前缀+数字；不符合规范的会跳过并给出提示。
"""

from __future__ import annotations

import argparse
import datetime
import io
import json
import os
import re
import sys

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
OUT_NAME = "stories.list.js"
EN_NAMES = os.path.join(ROOT, "js", "i18n", "stories.en.json")

# 目录约定（与 index.html 的 SCAN_DIRS 一一对应，改一处必须改两处）
SCAN_DIRS = [
    {"group": "memory", "dir": "memory", "prefix": "story", "label": "记忆"},
    {"group": "archive", "dir": "archive", "prefix": "stoy", "label": "故事"},
]

TITLE_RE = re.compile(r"meta\s*:\s*\{[\s\S]{0,600}?title\s*:\s*['\"]([^'\"]+)['\"]")
THEME_RE = re.compile(r"defaultTheme\s*:\s*['\"]([^'\"]+)['\"]")


def read_text(path: str) -> str:
    """按 UTF-8 读文件；坏字节直接替换，绝不让扫描中断。"""
    try:
        with io.open(path, "r", encoding="utf-8", errors="replace") as fh:
            return fh.read()
    except OSError:
        return ""


_EN_NAMES = None


def en_names() -> dict:
    """英文书名对照表（js/i18n/stories.en.json）。

    缺失或坏了都当「没有英文名」处理 —— 清单照常生成，
    引擎切英文时书名退回词典翻译。
    """
    global _EN_NAMES
    if _EN_NAMES is None:
        try:
            with io.open(EN_NAMES, "r", encoding="utf-8") as fh:
                data = json.load(fh)
            _EN_NAMES = data if isinstance(data, dict) else {}
        except (OSError, ValueError):
            _EN_NAMES = {}
    return _EN_NAMES


def js_quote(value: str) -> str:
    """塞进单引号字面量之前的转义。"""
    return str(value).replace("\\", "\\\\").replace("'", "\\'")


def scan_group(defn: dict, warnings: list) -> list:
    """扫描一个目录，返回 [{name, file, path, order, theme, bgm}]（按序号排序）。"""
    folder = os.path.join(ROOT, defn["dir"])
    prefix = defn["prefix"]
    pattern = re.compile(r"^%s(\d+)\.js$" % re.escape(prefix))

    if not os.path.isdir(folder):
        warnings.append("目录不存在：%s/（已跳过，引擎会退回序号探测）" % defn["dir"])
        return []

    entries = []
    for fname in sorted(os.listdir(folder)):
        if not fname.endswith(".js"):
            continue
        matched = pattern.match(fname)
        if not matched:
            warnings.append(
                "%s/%s 命名不合规范（应为 %sN.js），已跳过" % (defn["dir"], fname, prefix)
            )
            continue

        number = int(matched.group(1))
        full = os.path.join(folder, fname)
        text = read_text(full)

        title_match = TITLE_RE.search(text)
        name = title_match.group(1).strip() if title_match else os.path.splitext(fname)[0]

        theme_match = THEME_RE.search(text)
        theme = theme_match.group(1).strip() if theme_match else ""

        bgm = "stoy%d" % number if prefix == "stoy" else "%d" % number

        key = "%s/%s" % (defn["dir"], fname)
        entries.append(
            {
                "name": name,
                "nameEn": en_names().get(key, ""),
                "file": fname,
                "path": "./%s/%s" % (defn["dir"], fname),
                "order": number,
                "theme": theme,
                "bgm": bgm,
            }
        )

    entries.sort(key=lambda e: e["order"])
    return entries


def build_source(groups: dict, strict: bool) -> str:
    now = datetime.datetime.now().astimezone().replace(microsecond=0).isoformat()
    lines = [
        "/* =========================================================",
        "   《夜莺》· 故事与记忆清单（v1.9）",
        "   stories.list.js",
        "   ---------------------------------------------------------",
        "   本文件由 `python3 tools/scan.py` 自动生成，也可以手写。",
        "   引擎加载顺序：本清单 → 逐条加载 → 序号续探（兜底）→ 诊断中心",
        "   · 增删文件后请重新运行 scan.py（APK 打包前必须跑）",
        "   · strict:false（默认）= 清单之后仍会续探「未覆盖的序号」，",
        "     所以新增 memory/story6.js 即使忘了跑 scan.py 也能出牌",
        "   · nameEn 来自 js/i18n/stories.en.json（tools/i18n 生成）；",
        "     切英文时牌位与选择卡优先用它，空串则退回词典翻译",
        "   · nightingale.config.js（主故事）不在本清单里：它恒为第一项",
        "   ========================================================= */",
        "window.NIGHTINGALE_LIST = {",
        "  version: '1.9',",
        "  generatedAt: '%s'," % now,
        "  generator: 'tools/scan.py',",
        "  strict: %s," % ("true" if strict else "false"),
        "  groups: {",
    ]

    group_names = [d["group"] for d in SCAN_DIRS]
    for gi, defn in enumerate(SCAN_DIRS):
        entries = groups.get(defn["group"], [])
        lines.append("    %s: {" % defn["group"])
        lines.append("      prefix: '%s'," % defn["prefix"])
        lines.append("      files: [")
        for ei, entry in enumerate(entries):
            comma = "," if ei < len(entries) - 1 else ""
            lines.append(
                "        { name: '%s', nameEn: '%s', file: '%s', path: '%s', order: %d, theme: '%s', bgm: '%s' }%s"
                % (
                    js_quote(entry["name"]),
                    js_quote(entry["nameEn"]),
                    entry["file"],
                    entry["path"],
                    entry["order"],
                    js_quote(entry["theme"]),
                    entry["bgm"],
                    comma,
                )
            )
        lines.append("      ]")
        lines.append("    }%s" % ("," if gi < len(group_names) - 1 else ""))
    lines.append("  }")
    lines.append("};")
    lines.append("")
    return "\n".join(lines)


def collect(warnings: list) -> dict:
    return {defn["group"]: scan_group(defn, warnings) for defn in SCAN_DIRS}


def main(argv=None) -> int:
    parser = argparse.ArgumentParser(description="《夜莺》故事清单生成器")
    parser.add_argument("--check", action="store_true", help="只校验清单是否与目录一致")
    parser.add_argument("--strict", action="store_true", help="生成 strict:true 的清单")
    parser.add_argument("--dry-run", action="store_true", help="只打印，不写文件")
    args = parser.parse_args(argv)

    warnings: list = []
    groups = collect(warnings)
    source = build_source(groups, args.strict)

    total = sum(len(v) for v in groups.values())
    print("扫描完成：%d 个文件" % total)
    for defn in SCAN_DIRS:
        names = ", ".join(e["file"] for e in groups.get(defn["group"], [])) or "（空）"
        print("  %s/  %s" % (defn["dir"], names))
    for warning in warnings:
        print("  ! %s" % warning)

    out_path = os.path.join(ROOT, OUT_NAME)

    if args.dry_run:
        print("\n----- %s（未写入）-----" % OUT_NAME)
        print(source)
        return 0

    if args.check:
        if not os.path.isfile(out_path):
            print("\n清单不存在：%s（请运行 python3 tools/scan.py）" % OUT_NAME)
            return 1
        current = read_text(out_path)
        # 生成时间每次不同，比较时忽略它
        strip = re.compile(r"^\s*generatedAt:.*$", re.MULTILINE)
        if strip.sub("", current) == strip.sub("", source):
            print("\n清单与目录一致 ✓")
            return 0
        print("\n清单与目录不一致 ✗（请重新运行 python3 tools/scan.py）")
        current_names = sorted(re.findall(r"file: '([^']+)'", current))
        expect_names = sorted(re.findall(r"file: '([^']+)'", source))
        missing = [n for n in expect_names if n not in current_names]
        extra = [n for n in current_names if n not in expect_names]
        if missing:
            print("  清单缺少：%s" % ", ".join(missing))
        if extra:
            print("  清单多余：%s" % ", ".join(extra))
        return 1

    with io.open(out_path, "w", encoding="utf-8", newline="\n") as fh:
        fh.write(source)
    print("\n已写入 %s" % OUT_NAME)
    return 0


if __name__ == "__main__":
    sys.exit(main())
