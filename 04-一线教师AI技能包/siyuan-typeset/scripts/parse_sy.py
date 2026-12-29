#!/usr/bin/env python
# -*- coding: utf-8 -*-
"""
解析思源 .sy 文件，提取纯文本+标记，输出可读 Markdown。
用于排版前读取源文档内容。

用法：
  python parse_sy.py <sy文件路径> [输出md路径]

不指定输出路径则打印到 stdout。
"""
import json
import os
import sys


def parse_inline(children):
    """解析行内节点，返回带标记的 markdown 文本"""
    parts = []
    for c in children:
        ct = c.get("Type", "")
        if ct == "NodeText":
            parts.append(("", c.get("Data", "")))
        elif ct == "NodeTextMark":
            mt = c.get("TextMarkType", "")
            parts.append((mt, c.get("TextMarkTextContent", "")))
    line = ""
    for mark, text in parts:
        marks = mark.split()
        pre, suf = "", ""
        if "strong" in marks:
            pre += "**"
            suf = "**" + suf
        if "mark" in marks:
            pre += "=="
            suf = "==" + suf
        if "em" in marks:
            pre += "*"
            suf = "*" + suf
        if "s" in marks:
            pre += "~~"
            suf = "~~" + suf
        if "code" in marks:
            pre += "`"
            suf = "`" + suf
        if "u" in marks:
            pre += "<u>"
            suf = "</u>" + suf
        line += pre + text + suf
    return line


def render(node, out, in_list=False, in_bq=False):
    t = node.get("Type", "")
    if t == "NodeHeading":
        lvl = node.get("HeadingLevel", 1)
        text = "".join(
            c.get("Data", "")
            for c in node.get("Children", [])
            if c.get("Type") == "NodeText"
        )
        prefix = "  " if in_bq else ""
        out.append(f"{prefix}{'#' * lvl} {text}")
    elif t == "NodeParagraph":
        line = parse_inline(node.get("Children", []))
        prefix = "  " if in_bq else ""
        bullet = "- " if in_list else ""
        out.append(f"{prefix}{bullet}{line}")
    elif t == "NodeList":
        for item in node.get("Children", []):
            if item.get("Type") == "NodeListItem":
                for sub in item.get("Children", []):
                    render(sub, out, in_list=True, in_bq=in_bq)
    elif t == "NodeBlockquote":
        for c in node.get("Children", []):
            if c.get("Type") in ("NodeBlockquoteOpen", "NodeBlockquoteClose"):
                continue
            render(c, out, in_bq=True)
    elif t == "NodeThematicBreak":
        out.append("---")
    elif t == "NodeSuperBlock":
        for c in node.get("Children", []):
            if c.get("Type") not in ("NodeSuperBlockOpen", "NodeSuperBlockClose"):
                render(c, out, in_bq=in_bq)


def main():
    if len(sys.argv) < 2:
        print("用法: python parse_sy.py <sy文件路径> [输出md路径]", file=sys.stderr)
        sys.exit(1)
    sy_path = sys.argv[1]
    out_path = sys.argv[2] if len(sys.argv) > 2 else None

    with open(sy_path, "r", encoding="utf-8") as f:
        doc = json.load(f)

    out = []
    for child in doc.get("Children", []):
        render(child, out)

    result = "\n".join(out)
    title = doc.get("Properties", {}).get("title", "")
    header = f"# {title}\n\n" if title else ""
    full = header + result

    if out_path:
        with open(out_path, "w", encoding="utf-8") as f:
            f.write(full)
        print(f"已输出: {out_path}")
    else:
        # 强制 UTF-8 输出
        sys.stdout.buffer.write(full.encode("utf-8"))
        sys.stdout.buffer.write(b"\n")

    # 统计
    marks = {}

    def walk(node):
        if isinstance(node, dict):
            if node.get("Type") == "NodeTextMark":
                mt = node.get("TextMarkType", "")
                marks[mt] = marks.get(mt, 0) + 1
            for v in node.values():
                walk(v)
        elif isinstance(node, list):
            for x in node:
                walk(x)

    walk(doc)
    print(f"\n--- 统计 ---", file=sys.stderr)
    print(f"文档ID: {doc.get('ID')}", file=sys.stderr)
    print(f"标题: {title}", file=sys.stderr)
    print(f"子节点数: {len(doc.get('Children', []))}", file=sys.stderr)
    print(f"标记: {marks}", file=sys.stderr)


if __name__ == "__main__":
    main()
