"""Resolve links to files outside the mdBook source tree in the HTML build."""

import json
from pathlib import Path
import re
import sys
from urllib.parse import quote, unquote, urlsplit, urlunsplit


LINKS = re.compile(
    r"(?ms)^ {0,3}(?P<fence>`{3,}|~{3,})[^\n]*\n.*?(?:^ {0,3}(?P=fence)[ \t]*$|\Z)"
    r"|(?P<code>`+)[^\n]*?(?P=code)"
    r"|(?P<prefix>\]\(\s*<?|^ {0,3}\[[^\]\n]+\]:[ \t]*<?)"
    r"(?P<url>(?:\.\./)+[^\s<>()]+)"
)


def rewrite(items, source, repository, github):
    for item in items:
        chapter = item.get("Chapter") if isinstance(item, dict) else None
        if chapter is None:
            continue
        rewrite(chapter["sub_items"], source, repository, github)
        if chapter["source_path"] is None:
            continue
        directory = (source / chapter["source_path"]).parent

        def link(match):
            if match["url"] is None:
                return match[0]
            url = urlsplit(match["url"])
            target = (directory / unquote(url.path)).resolve()
            if target.is_relative_to(source) or not target.is_relative_to(repository):
                return match[0]
            kind = "tree" if target.is_dir() else "blob"
            path = quote(target.relative_to(repository).as_posix(), safe="/")
            return match["prefix"] + urlunsplit(
                ("https", github.netloc, f"{github.path}/{kind}/main/{path}", url.query, url.fragment)
            )

        chapter["content"] = LINKS.sub(link, chapter["content"])


if __name__ == "__main__":
    if sys.argv[1:2] == ["supports"]:
        sys.exit(sys.argv[2:] != ["html"])
    context, book = json.load(sys.stdin)
    root = Path(context["root"]).resolve()
    config = context["config"]
    source = (root / config["book"].get("src", "src")).resolve()
    github = urlsplit(config["output"]["html"]["git-repository-url"])
    rewrite(book["items"], source, root.parent, github)
    json.dump(book, sys.stdout)
