"""Opt-in pytest-mpl example; no approved baseline distributed."""
import importlib.util
import unittest

if importlib.util.find_spec("pytest") is None or importlib.util.find_spec("pytest_mpl") is None:
    raise unittest.SkipTest("optional pytest + pytest-mpl required")

import pytest
import matplotlib.pyplot as plt

@pytest.mark.mpl_image_compare
def test_synthetic_visual():
    with plt.rc_context({"font.family":"DejaVu Sans","svg.hashsalt":"azml-reuse"}):
        fig,ax=plt.subplots(figsize=(180/25.4,95/25.4),dpi=150)
        ax.plot([1,2,3],[2,4,3],marker="o",color="#0072B2")
        ax.set(xlabel="Time (a.u.)",ylabel="Response (a.u.)",xlim=(0,4),ylim=(0,5))
        return fig
