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
    """Open path, confirm regular file via fstat, and read at most limit bytes."""
    with Path(path).open("rb") as f:
        st = os.fstat(f.fileno())
        need(stat.S_ISREG(st.st_mode), "Regular file required")
        data = f.read(limit + 1)
    need(len(data) <= limit, "Input budget exceeded")
    return data


def load_json_strict(raw: bytes | str):
    """Parse UTF-8 JSON refusing duplicate object keys and NaN/Infinity constants."""
    text = raw.decode("utf-8") if isinstance(raw, (bytes, bytearray)) else raw

    def pairs(items):
        out = {}
        for k, v in items:
            need(k not in out, f"Duplicate JSON key: {k}")
            out[k] = v
        return out

    def reject_const(c):
        raise ValueError(f"Non-finite JSON constant refused: {c}")

    return json.loads(text, object_pairs_hook=pairs, parse_constant=reject_const)


def dump_json(obj, *, sort_keys: bool = True) -> bytes:
    return (
        json.dumps(obj, ensure_ascii=False, allow_nan=False, sort_keys=sort_keys, indent=2)
        + "\n"
    ).encode("utf-8")


def write_json_lf(path: str | Path, obj, *, sort_keys: bool = False) -> None:
    """Create a new UTF-8 LF JSON file (mode 'x', never overwriting)."""
    text = (
        json.dumps(obj, ensure_ascii=False, allow_nan=False, sort_keys=sort_keys, indent=2)
        + "\n"
    )
    with Path(path).open("x", encoding="utf-8", newline="\n") as f:
        f.write(text)
