#!/usr/bin/env python3
"""把站点打包成可直接上传的 zip，并生成干净的发布目录。

用法：python3 pack.py
产物：
  ../share-house.zip  压缩包，index.html 在根目录，可直接拖进 Pages
  ./dist/             干净目录，供 wrangler 部署使用
"""
import os
import shutil
import zipfile

SRC = os.path.dirname(os.path.abspath(__file__))
OUT = os.path.join(os.path.dirname(SRC), "share-house.zip")
DIST = os.path.join(SRC, "dist")

# 这些是开发/部署用的，不进发布目录
EXCLUDE_FILES = {
    "serve.js", "pack.py", "README.md", "DEPLOY.md",
    "wrangler.jsonc", "schema.sql", "seed.sql", "MAINTENANCE.md",
}
EXCLUDE_DIRS = {"deploy", "dist", ".git", "__pycache__", "node_modules", "worker", "functions", ".wrangler"}


def collect():
    items = []
    for root, dirs, files in os.walk(SRC):
        if os.path.abspath(root) == SRC:
            dirs[:] = [d for d in dirs if d not in EXCLUDE_DIRS]
        for name in files:
            if os.path.abspath(root) == SRC and name in EXCLUDE_FILES:
                continue
            full = os.path.join(root, name)
            rel = os.path.relpath(full, SRC).replace(os.sep, "/")
            if rel.split("/")[0] in EXCLUDE_DIRS:
                continue
            items.append((full, rel))
    return sorted(items, key=lambda x: x[1])


def main():
    items = collect()
    if not items:
        raise SystemExit("没有可打包的文件")

    # 1) 干净发布目录
    if os.path.isdir(DIST):
        shutil.rmtree(DIST)
    for full, rel in items:
        dest = os.path.join(DIST, rel)
        os.makedirs(os.path.dirname(dest), exist_ok=True)
        shutil.copy2(full, dest)

    # 2) zip
    with zipfile.ZipFile(OUT, "w", zipfile.ZIP_DEFLATED) as z:
        for full, rel in items:
            z.write(full, rel)
    print("已生成 " + OUT)
    print("已生成 " + DIST + "/")
    for _, rel in items:
        print("  + " + rel)
    print("共 " + str(len(items)) + " 个文件，" + str(os.path.getsize(OUT)) + " 字节")


if __name__ == "__main__":
    main()
