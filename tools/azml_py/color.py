"""Shared WCAG sRGB luminance and contrast ratio primitives."""
from __future__ import annotations
import re
from .io_safe import need

HEX_RE = re.compile(r"#[0-9a-fA-F]{6}\Z")


def srgb_to_lin(v: float) -> float:
    return v / 12.92 if v <= 0.04045 else ((v + 0.055) / 1.055) ** 2.4


def luminance(hex_color: str) -> float:
    need(isinstance(hex_color, str) and bool(HEX_RE.fullmatch(hex_color)), "Expected opaque #RRGGBB")
    channels = [srgb_to_lin(int(hex_color[i : i + 2], 16) / 255.0) for i in (1, 3, 5)]
    return 0.2126 * channels[0] + 0.7152 * channels[1] + 0.0722 * channels[2]


def contrast_ratio(a: str, b: str) -> float:
    x, y = luminance(a), luminance(b)
    return (max(x, y) + 0.05) / (min(x, y) + 0.05)
