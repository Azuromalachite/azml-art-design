"""Opt-in synthetic reuse probes. No installs, network, private inputs or auto fixes.
Run each engine in a fresh, reviewed environment; a probe is not a benchmark verdict.
"""
import argparse
import importlib
import importlib.metadata as md
import importlib.util
import json
import platform
import time

ENGINES={"dartwork-mpl":"dartwork_mpl","journalfig":"journalfig","colorspacious":"colorspacious",
         "DaltonLens":"daltonlens","adjustText":"adjustText","textalloc":"textalloc",
         "reprofig":"reprofig","pytest-mpl":"pytest_mpl"}
COLORS=["#0072B2","#D55E00","#009E73","#1B7F6E","#3D6FA8","#D97724","#B93B3B"]
# AZML #24 reference swatch outputs for first three and last four original colors.
EXPECTED=[
 ["#5375B5","#817100","#9A9271","#7A776D","#5772AA","#948314","#5E573A"],
 ["#3B67B1","#9E8C00","#8A8676","#6C6D6F","#4868A7","#AB9923","#7D7237"],
 ["#008289","#EB4050","#009E92","#00817A","#007C84","#EE6167","#CB183C"]]

def versions():
    out={}
    for package,module in ENGINES.items():
        try: version=md.version(package)
        except md.PackageNotFoundError: version=None
        out[package]={"version":version,"importable":importlib.util.find_spec(module) is not None}
    return out

def figure():
    import matplotlib
    matplotlib.use("Agg")
    import matplotlib.pyplot as plt
    import numpy as np
    fig,ax=plt.subplots(figsize=(180/25.4,95/25.4),dpi=150)
    x=np.array([.49,.50,.51,.50,.53,.75]); y=np.array([.49,.50,.51,.53,.50,.76])
    labels=list("ABCDEF")
    ax.set(xlim=(0,1),ylim=(0,1),xlabel="Predictor (a.u.)",ylabel="Response (a.u.)")
    points=ax.scatter(x,y,s=12)
    return fig,ax,points,x,y,labels

def snapshot(fig,ax,points,labels):
    fig.canvas.draw()
    renderer=fig.canvas.get_renderer()
    texts=[t for t in ax.texts if t.get_visible() and t.get_text() in labels]
    boxes=[t.get_window_extent(renderer) for t in texts]
    def overlap(a,b):
        return max(0,min(a.x1,b.x1)-max(a.x0,b.x0))*max(0,min(a.y1,b.y1)-max(a.y0,b.y0))
    return {"labels":sorted(t.get_text() for t in texts),
            "labelPairOverlaps":int(sum(overlap(a,b)>1 for j,a in enumerate(boxes) for b in boxes[j+1:])),
            "labelsOutsideAxes":int(sum(not (b.x0>=ax.bbox.x0 and b.y0>=ax.bbox.y0 and b.x1<=ax.bbox.x1 and b.y1<=ax.bbox.y1) for b in boxes)),
            "coordinates":points.get_offsets().tolist(),"limits":[list(ax.get_xlim()),list(ax.get_ylim())],
            "widthMM":float(fig.get_figwidth()*25.4)}

def geometry(engine):
    import matplotlib.pyplot as plt
    import numpy as np
    fig,ax,points,x,y,labels=figure()
    try:
        if engine!="textalloc":
            ts=[ax.text(a,b,t,fontsize=9) for a,b,t in zip(x,y,labels)]
        else:
            ts=[]
        if engine=="textalloc":
            # Separate baseline on identical coordinates, not an input to the allocator.
            base=[ax.text(a,b,t,fontsize=9) for a,b,t in zip(x,y,labels)]
            before=snapshot(fig,ax,points,labels)
            for t in base:t.remove()
        else:
            before=snapshot(fig,ax,points,labels)
        start=time.perf_counter()
        extra={}
        if engine=="dartwork-mpl":
            import dartwork_mpl as dm
            extra["nativeResult"]=str(dm.validate_figure(fig))[:12000]
        elif engine=="adjustText":
            from adjustText import adjust_text
            np.random.seed(0)
            adjust_text(ts,x=x,y=y,ax=ax,iter_lim=100,expand_axes=False)
        elif engine=="textalloc":
            import textalloc as ta
            np.random.seed(0)
            ta.allocate(ax,x,y,labels,x_scatter=x,y_scatter=y,textsize=9)
        after=snapshot(fig,ax,points,labels)
        return {"before":before,"after":after,"elapsedSeconds":time.perf_counter()-start,
                "dataAndLimitsUnchanged":all(before[k]==after[k] for k in ("coordinates","limits","widthMM")),
                "allLabelsRetained":after["labels"]==sorted(labels),**extra}
    finally:
        plt.close(fig)

def color(engine):
    import numpy as np
    from matplotlib.colors import to_rgb
    pixels=np.array([to_rgb(c) for c in COLORS])
    def ints(hexes):
        return np.array([[int(h[i:i+2],16) for i in (1,3,5)] for h in hexes],dtype=int)
    rows=[]
    for j,mode in enumerate(("protan","deutan","tritan")):
        if engine=="colorspacious":
            from colorspacious import cspace_convert
            typ={"protan":"protanomaly","deutan":"deuteranomaly","tritan":"tritanomaly"}[mode]
            a=cspace_convert(pixels,{"name":"sRGB1+CVD","cvd_type":typ,"severity":100},"sRGB1")
            got=np.floor(np.clip(a,0,1)*255+.5).astype(int)
        else:
            from daltonlens import simulate
            d={"protan":simulate.Deficiency.PROTAN,"deutan":simulate.Deficiency.DEUTAN,"tritan":simulate.Deficiency.TRITAN}[mode]
            got=simulate.Simulator_Machado2009().simulate_cvd(ints(COLORS).astype("uint8")[None,:,:],d,severity=1.0)[0].astype(int)
        rows.append({"mode":mode,"expected":ints(EXPECTED[j]).tolist(),"actual":got.tolist(),
                     "maxChannelError":int(np.abs(got-ints(EXPECTED[j])).max())})
    return {"reference":"AZML #24 seven swatches, Machado endpoint, clipped rounded sRGB","rows":rows,
            "withinOneCodeValue":all(r["maxChannelError"]<=1 for r in rows)}

def probe(engine):
    if engine in ("baseline","dartwork-mpl","adjustText","textalloc"):
        return geometry(engine)
    if engine in ("colorspacious","DaltonLens"):
        return color(engine)
    if engine=="journalfig":
        import journalfig as jf
        import matplotlib.pyplot as plt
        with plt.rc_context():
            fig,ax=jf.subplots("nature",width="single")
            try:
                ax.plot([1,2,3],[2,4,3])
                return {"widthMM":fig.get_figwidth()*25.4,"fontSizesPt":[t.get_fontsize() for t in ax.get_xticklabels()],
                        "scope":"Width/style smoke only; verify actual journal requirements and checker separately"}
            finally:plt.close(fig)
    if engine=="reprofig":
        import reprofig as rf
        table=rf.table_from_data([{"sample":"001","value":3},{"sample":"002","value":0}])
        return {"rows":table.row_count,"tableVerified":bool(table.verify()),
                "scope":"Synthetic source table only; carrier round-trip/redaction not evaluated"}
    raise ValueError("Use separate pytest-mpl fixture")

def main():
    p=argparse.ArgumentParser(description=__doc__)
    p.add_argument("--engine",choices=["baseline",*ENGINES],default="baseline")
    a=p.parse_args()
    v=versions();e=a.engine
    r={"schemaVersion":1,"engine":e,"python":platform.python_version(),"packages":v,
       "scope":"Synthetic fixture, not independent detection accuracy or adoption approval"}
    if e!="baseline" and not v[e]["importable"]:
        r.update(status="not-installed")
    elif e=="pytest-mpl":
        r.update(status="separate-test-required")
    else:
        try:r.update(status="executed",result=probe(e))
        except Exception as exc:r.update(status="probe-failed",error=type(exc).__name__+": "+str(exc)[:2000])
    print(json.dumps(r,indent=2,allow_nan=False))
    if r["status"]=="probe-failed":raise SystemExit(2)

if __name__=="__main__":main()
