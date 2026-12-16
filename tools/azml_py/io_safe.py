"""Bounded regular-file I/O, strict JSON parsing, and UTF-8 LF writers."""
from __future__ import annotations
import hashlib
import json
import os
from pathlib import Path
import stat


def sha256_bytes(raw: bytes) -> str:
    return hashlib.sha256(raw).hexdigest()


def need(ok, msg: str) -> None:
    if not ok:
        raise ValueError(msg)


def read_bounded_bytes(path: str | Path, limit: int = 32 * 1024 * 1024) -> bytes:
    """Open path non-blockingly, verify regular file via fstat, and read <= limit bytes."""
    need(isinstance(limit, int) and not isinstance(limit, bool) and limit >= 0, "Invalid byte limit")
    flags = os.O_RDONLY | getattr(os, "O_BINARY", 0) | getattr(os, "O_NONBLOCK", 0)
    fd = os.open(os.fspath(path), flags)
    try:
        st = os.fstat(fd)
        need(stat.S_ISREG(st.st_mode), "Regular file required")
        need(st.st_size <= limit, "Input budget exceeded")
        f = os.fdopen(fd, "rb")
    except BaseException:
        os.close(fd)
        raise
    with f:
        data = f.read(limit + 1)
    need(len(data) <= limit, "Input budget exceeded")
    return data


def load_json_strict(raw: bytes | str, *, max_depth: int = 128):
    """Parse UTF-8 JSON refusing duplicate object keys, NaN/Infinity, and excessive depth."""
    text = raw.decode("utf-8") if isinstance(raw, (bytes, bytearray)) else raw

    def pairs(items):
        out = {}
        for k, v in items:
            need(k not in out, f"Duplicate JSON key: {k}")
            out[k] = v
        return out

    def reject_const(c):
        raise ValueError(f"Non-finite JSON constant refused: {c}")

    try:
        result = json.loads(text, object_pairs_hook=pairs, parse_constant=reject_const)
    except RecursionError as exc:
        raise ValueError("JSON nesting depth exceeded") from exc
    stack = [(result, 0)]
    while stack:
        node, depth = stack.pop()
        if depth > max_depth:
            raise ValueError("JSON nesting depth exceeded")
        if isinstance(node, dict):
            stack.extend((v, depth + 1) for v in node.values())
        elif isinstance(node, list):
            stack.extend((v, depth + 1) for v in node)
    return result


def dump_json(obj, *, sort_keys: bool = True) -> bytes:
    return (
        json.dumps(obj, ensure_ascii=False, allow_nan=False, sort_keys=sort_keys, indent=2)
        + "\n"
    ).encode("utf-8")


def write_json_lf(path: str | Path, obj, *, sort_keys: bool = False) -> None:
    """Create a new UTF-8 LF JSON file (mode 'xb', never overwriting)."""
    with Path(path).open("xb") as f:
        f.write(dump_json(obj, sort_keys=sort_keys))
