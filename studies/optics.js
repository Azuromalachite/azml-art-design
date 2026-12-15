/* Idealized optical studies, not calibrated material simulations.
 Wavelengths and thicknesses in nm; angle in external degrees.
 References and assumptions: ../style/optical-color.md. */
const AZMLOptics=(()=>{
 const wavelengths=Array.from({length:81},(_,i)=>380+5*i);
 function reflectance(lambda,angle,layers,substrate=1.52){
 const sin=Math.sin(angle*Math.PI/180), cos=n=>Math.sqrt(1-(sin/n)**2);
 const media=[1,...layers.map(l=>l.n),substrate];
 function pol(p){
  const y=media.map(n=>p?n/cos(n):n*cos(n));
  let a=(y[y.length-2]-y[y.length-1])/(y[y.length-2]+y[y.length-1]),b=0;
  for(let j=layers.length-1;j>=0;j--){
   const l=layers[j],phase=4*Math.PI*l.n*l.d*cos(l.n)/lambda,c=Math.cos(phase),s=Math.sin(phase);
   const u=a*c-b*s,v=a*s+b*c,r=(y[j]-y[j+1])/(y[j]+y[j+1]);
   const nr=r+u,ni=v,dr=1+r*u,di=r*v,den=dr*dr+di*di;
   a=(nr*dr+ni*di)/den;b=(ni*dr-nr*di)/den;
  }
  return a*a+b*b;
 }
 return (pol(false)+pol(true))/2;
}
function film(lambda,angle,thickness,n=1.38){return reflectance(lambda,angle,[{n,d:thickness}])}
function multilayer(lambda,angle,design,pairs){
 const layers=[];for(let i=0;i<pairs;i++)for(const n of [2.1,1.45])layers.push({n,d:design/(4*n)});
 return reflectance(lambda,angle,layers);
}
function grating(lambda,angle,pitch,slits=8){
 const u=pitch*Math.sin(angle*Math.PI/180)/lambda;
 const sinc=x=>Math.abs(x)<1e-10?1:Math.sin(Math.PI*x)/(Math.PI*x);
 const nearest=u-Math.round(u),array=Math.abs(nearest)<1e-10?1:(Math.sin(Math.PI*slits*nearest)/(slits*Math.sin(Math.PI*nearest)))**2;
 return array*sinc(.35*u)**2;
}
function cmf(w){
 // Wyman, Sloan & Shirley (2013), Eq. 4, asymmetric Gaussian approximation.
 const g=(m,l,r)=>Math.exp(-.5*((w-m)*(w<m?l:r))**2);
 return [1.056*g(599.8,.0264,.0323)+.362*g(442,.0624,.0374)-.065*g(501.1,.049,.0382),.821*g(568.8,.0213,.0247)+.286*g(530.9,.0613,.0322),1.217*g(437,.0845,.0278)+.681*g(459,.0385,.0725)];
}
function illuminant(w,temp){
 // Relative Planck spectral radiance per wavelength; reference 560 nm.
 const b=x=>1/(x**5*Math.expm1(1.438776877e7/(x*temp)));
 return b(w)/b(560);
}
function spectrum(mode,parameter,angle,pairs=5,n=1.38){
 return wavelengths.map(w=>mode==="film"?film(w,angle,parameter,n):mode==="stack"?multilayer(w,angle,parameter,pairs):grating(w,angle,parameter));
}
function toColor(samples,temp=6500,exposure=1){
 let X=0,Y=0,Z=0,norm=0;
 for(let i=0;i<wavelengths.length;i++){
  const w=wavelengths[i],v=cmf(w),s=illuminant(w,temp),weight=(i===0||i===wavelengths.length-1)?.5:1;
  const k=s*weight,q=k*samples[i];X+=q*v[0];Y+=q*v[1];Z+=q*v[2];norm+=k*v[1];
 }
 X*=exposure/norm;Y*=exposure/norm;Z*=exposure/norm;
 const linear=[3.2406*X-1.5372*Y-.4986*Z,-.9689*X+1.8758*Y+.0415*Z,.0557*X-.2040*Y+1.0570*Z];
 const clipped=linear.some(x=>x<0||x>1);
 const hex="#"+linear.map(v=>{const x=Math.min(1,Math.max(0,v)),g=x<=.0031308?12.92*x:1.055*x**(1/2.4)-.055;return Math.round(255*g).toString(16).padStart(2,"0")}).join("").toUpperCase();
 return {hex,clipped,Y};
}
 return {wavelengths,reflectance,film,multilayer,grating,cmf,illuminant,spectrum,toColor};
})();
