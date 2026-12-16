"""Local optional simulation of a hash-matched Figure Doctor RGB PNG preview.
Requires Pillow and NumPy; only trusted, opaque, sRGB renderer previews.
The model coefficients are taken from the diagnostic report, whose digest is
recorded. A report is not a signed certificate of its own provenance.
"""
import argparse
from pathlib import Path
import sys
import numpy as np
from PIL import Image

if str(Path(__file__).resolve().parent) not in sys.path:
    sys.path.insert(0, str(Path(__file__).resolve().parent))
from azml_py.io_safe import load_json_strict, read_bounded_bytes, sha256_bytes as digest, write_json_lf

MODES=("protanopia","deuteranopia","tritanopia","grayscale")

def convert(a,mode,matrices):
    a=np.asarray(a,dtype=np.float64)/255
    linear=np.where(a<=.04045,a/12.92,((a+.055)/1.055)**2.4)
    if mode=="grayscale":
        raw=np.repeat((linear@np.array([.2126,.7152,.0722]))[...,None],3,axis=-1)
    else:
        m=np.asarray(matrices[mode],dtype=np.float64)
        if m.shape!=(3,3) or not np.isfinite(m).all() or np.abs(m).max()>2:
            raise ValueError("Invalid simulation matrix")
        raw=linear@m.T
    clipped=np.clip(raw,0,1)
    rgb=np.where(clipped<=.0031308,12.92*clipped,1.055*clipped**(1/2.4)-.055)
    return np.floor(255*rgb+.5).astype(np.uint8),int(np.any((raw< -1e-6)|(raw>1+1e-6),axis=-1).sum())

def main():
    p=argparse.ArgumentParser(description=__doc__)
    p.add_argument("preview",type=Path)
    p.add_argument("report",type=Path)
    p.add_argument("out",type=Path)
    a=p.parse_args()
    try:
        raw=read_bounded_bytes(a.preview,64*1024*1024)
        rb=read_bounded_bytes(a.report,32*1024*1024)
        r=load_json_strict(rb)
    except ValueError as exc:
        p.error(str(exc))
    render=r.get("render") if isinstance(r,dict) and isinstance(r.get("render"),dict) else {}
    if not isinstance(r,dict) or r.get("kind")!="svg-rendered" or render.get("previewSHA256")!=digest(raw):
        p.error("Preview digest does not match rendered diagnostic report")
    cvd=r.get("cvd") if isinstance(r.get("cvd"),dict) else {}
    model=cvd.get("model") if isinstance(cvd.get("model"),dict) else {}
    matrices=model.get("matrices") if isinstance(model.get("matrices"),dict) else None
    canvas=r.get("canvas") if isinstance(r.get("canvas"),dict) else {}
    if model.get("name")!="Machado2009 endpoint matrices" or model.get("severity")!=1 or not matrices or not all(k in matrices for k in ("protanopia","deuteranopia","tritanopia")):
        p.error("Missing supported CVD model declaration")
    from io import BytesIO
    with Image.open(BytesIO(raw)) as image:
        w,h=image.size
        if image.format!="PNG" or image.mode!="RGB" or image.info.get("icc_profile") or w*h>20_000_000 or (w,h)!=(canvas.get("width"),canvas.get("height")):
            p.error("Expected bounded RGB renderer PNG without embedded ICC profile")
        pixels=np.asarray(image)
    a.out.mkdir(exist_ok=False)
    outputs=[]
    for mode in MODES:
        result=np.empty_like(pixels)
        clipped=0
        for y in range(0,h,128):
            result[y:y+128],n=convert(pixels[y:y+128],mode,matrices)
            clipped+=n
        out=a.out/(mode+".png")
        Image.fromarray(result).save(out)
        outputs.append({"mode":mode,"sha256":digest(out.read_bytes()),"clippedPixels":clipped})
    receipt={"sourcePreviewSHA256":digest(raw),"reportSHA256":digest(rb),"model":model,"dimensions":[w,h],"outputs":outputs,
             "nonClaim":"sRGB-assumed model simulations; not actual CVD perception or accessibility certification"}
    write_json_lf(a.out/"receipt.json",receipt)

if __name__=="__main__":
    main()
