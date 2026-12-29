#!/usr/bin/env python
# -*- coding: utf-8 -*-
r"""
思源笔记排版导入脚本
功能：把排版后的 Markdown 通过思源 HTTP API 创建为新文档
用法：
  python typeset_to_siyuan.py --md <md文件路径> [--notebook <笔记本ID>] [--title <标题>] [--path <文档路径>]

自动从环境变量 SIYUAN_WORKSPACE（或命令行参数/默认目录）读取 conf/conf.json 中的 API token 和地址。
"""
import argparse
import json
import os
import re
import sys
import urllib.request

WORKSPACE = os.environ.get("SIYUAN_WORKSPACE", os.path.expanduser("~/SiYuan"))
CONF_PATH = os.path.join(WORKSPACE, "conf", "conf.json")
DEFAULT_NOTEBOOK = "20240123131617-cehc4t1"


def load_conf():
    """读取思源配置，返回 (api_base, token, default_notebook)"""
    with open(CONF_PATH, "r", encoding="utf-8") as f:
        conf = json.load(f)
    # API 地址：优先 127.0.0.1
    addrs = conf.get("serverAddrs", ["http://127.0.0.1:53060"])
    api_base = "http://127.0.0.1:53060"
    for a in addrs:
        if "127.0.0.1" in a or "localhost" in a:
            api_base = a
            break
    token = conf.get("api", {}).get("token", "")
    return api_base, token


def api_call(api_base, token, endpoint, payload):
    """调用思源 API"""
    url = f"{api_base}{endpoint}"
    data = json.dumps(payload).encode("utf-8")
    req = urllib.request.Request(
        url,
        data=data,
        headers={
            "Authorization": f"Token {token}",
            "Content-Type": "application/json",
        },
        method="POST",
    )
    with urllib.request.urlopen(req, timeout=60) as resp:
        return json.loads(resp.read().decode("utf-8"))


def extract_title_from_md(md):
    """从 Markdown 提取一级标题作为文档标题"""
    for line in md.split("\n"):
        m = re.match(r"^#\s+(.+)$", line.strip())
        if m:
            return m.group(1).strip()
    return None


def main():
    parser = argparse.ArgumentParser(description="排版后导入思源笔记收件箱")
    parser.add_argument("--md", required=True, help="排版后的 Markdown 文件路径")
    parser.add_argument("--notebook", default=DEFAULT_NOTEBOOK, help="笔记本 ID")
    parser.add_argument("--title", help="文档标题（默认取 md 一级标题）")
    parser.add_argument(
        "--path",
        help="文档路径（如 /收件箱/标题），默认 /收件箱/<标题>",
    )
    args = parser.parse_args()

    # 读取 Markdown
    with open(args.md, "r", encoding="utf-8") as f:
        md = f.read()

    # 确定标题
    title = args.title or extract_title_from_md(md) or "未命名文档"
    # 确定路径：默认放到思源收件箱下
    doc_path = args.path or f"/收件箱/{title}"

    # 加载配置
    api_base, token = load_conf()
    if not token:
        print("ERROR: conf.json 中未找到 api.token", file=sys.stderr)
        sys.exit(1)

    print(f"API: {api_base}")
    print(f"笔记本: {args.notebook}")
    print(f"文档路径: {doc_path}")
    print(f"Markdown 大小: {len(md)} 字符")

    # 调用 API 创建文档
    payload = {
        "notebook": args.notebook,
        "path": doc_path,
        "markdown": md,
    }
    result = api_call(api_base, token, "/api/filetree/createDocWithMd", payload)

    if result.get("code") != 0:
        print(f"ERROR: {result.get('msg', '未知错误')}", file=sys.stderr)
        sys.exit(1)

    doc_id = result.get("data", "")
    print(f"\n✅ 创建成功")
    print(f"文档ID: {doc_id}")
    print(f"标题: {title}")

    # 验证：统计标记
    sy_path = os.path.join(
        WORKSPACE, "data", args.notebook, f"{doc_id}.sy"
    )
    if os.path.exists(sy_path):
        marks = {}
        with open(sy_path, "r", encoding="utf-8") as f:
            doc = json.load(f)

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
        print(f"\n标记统计:")
        for k, v in sorted(marks.items()):
            print(f"  {k!r}: {v}")
        print(f"子节点数: {len(doc.get('Children', []))}")
    else:
        print(f"\n.sy 文件路径: {sy_path}（尚未生成，可能需等待索引）")


if __name__ == "__main__":
    main()
