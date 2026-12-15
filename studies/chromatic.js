/* Original study palettes, separate from stable editorial tokens.
 Scientific samples are reference swatches only; see ../style/scientific-color.md. */
const AZMLColor = (() => {
 const palettes = {
  "editorial": {
    "quiet": [
      "#F9F8F4",
      "#202E32",
      "#526267",
      "#A8C4D7",
      "#294D68"
    ],
    "gentle": [
      "#FDF4E8",
      "#A8C4D7",
      "#E9A99E",
      "#A395B7",
      "#526267"
    ],
    "botanical": [
      "#F2EFE5",
      "#253E35",
      "#789378",
      "#B9B58D",
      "#B66C50"
    ],
    "cultural": [
      "#F1ECE4",
      "#242423",
      "#BF4538",
      "#344F92",
      "#D4AE58"
    ]
  },
  "art": {
    "systematic": [
      "#233EAC",
      "#DA3D36",
      "#F2BD36",
      "#B93D86",
      "#258A79",
      "#F1E7CE"
    ],
    "spectral": [
      "#18162F",
      "#4436A5",
      "#976BD4",
      "#E58EB7",
      "#68CBD0",
      "#D6EDB1"
    ],
    "mineral": [
      "#193E43",
      "#178D84",
      "#B6C85C",
      "#D8A63D",
      "#BE503A",
      "#6E347D"
    ],
    "nocturnal": [
      "#101222",
      "#343C8D",
      "#854AC1",
      "#E278A2",
      "#F1B86F",
      "#78D8CB"
    ],
    "original": [
      "#294D68",
      "#79A69A",
      "#A395B7",
      "#E9A99E",
      "#FDF4E8"
    ]
  },
  "science": {
    "okabeIto": [
      "#E69F00",
      "#56B4E9",
      "#009E73",
      "#F0E442",
      "#0072B2",
      "#D55E00",
      "#CC79A7",
      "#000000"
    ],
    "viridis": [
      "#440154",
      "#472D7B",
      "#3B528B",
      "#2C728E",
      "#21918C",
      "#28AE80",
      "#5EC962",
      "#ADDC30",
      "#FDE725"
    ],
    "cividis": [
      "#00224E",
      "#1A386F",
      "#434E6C",
      "#61656F",
      "#7D7C78",
      "#9B9476",
      "#BCAE6C",
      "#DEC958",
      "#FEE838"
    ],
    "RdBu_r": [
      "#053061",
      "#2A71B2",
      "#6BACD1",
      "#C2DDEC",
      "#F7F6F6",
      "#FBCCB4",
      "#E48066",
      "#BA2832",
      "#67001F"
    ],
    "twilight": [
      "#E2D9E2",
      "#95B5C7",
      "#6276BA",
      "#592A8F",
      "#2F1436",
      "#741E4F",
      "#B25652",
      "#CCA389",
      "#E2D9E2"
    ]
  }
};
 function chromatic(palette, mode, coordinate, phase, saturation){
 const wrap=x=>((x%1)+1)%1;
 const t=wrap(coordinate+phase/360);
 const p=t*palette.length,i=Math.floor(p+1e-9)%palette.length,f=p-Math.floor(p);
 const rgb=h=>[1,3,5].map(k=>parseInt(h.slice(k,k+2),16));
 if(mode==="discrete")return palette[i];
 if(mode==="hue"){const h=t*360,L=48+13*Math.sin(2*Math.PI*t);const s=saturation/100,l=L/100,a=s*Math.min(l,1-l);return "#"+[0,8,4].map(n=>{const k=(n+h/30)%12;return Math.round(255*(l-a*Math.max(-1,Math.min(k-3,9-k,1)))).toString(16).padStart(2,"0")}).join("").toUpperCase()}
 const j0=Math.floor(p)%palette.length,a=rgb(palette[j0]),b=rgb(palette[(j0+1)%palette.length]);
 return "#"+a.map((v,j)=>Math.round(v+(b[j]-v)*f).toString(16).padStart(2,"0")).join("").toUpperCase();
}
 return {palettes,chromatic};
})();
