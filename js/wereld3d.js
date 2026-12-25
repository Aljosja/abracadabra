// Het land in beeld. Van recht boven lees je een woord, van dichtbij sta je in een landschap.
const V3 = {
  sub: (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]], kruis: (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]],
  dot: (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2], norm: a => { const l = Math.hypot(...a) || 1; return [a[0] / l, a[1] / l, a[2] / l]; },
};
function perspectief(f, a, n, v) { const t = 1 / Math.tan(f / 2); return [t / a, 0, 0, 0, 0, t, 0, 0, 0, 0, (v + n) / (n - v), -1, 0, 0, 2 * v * n / (n - v), 0]; }
function kijk(o, d, b) { const z = V3.norm(V3.sub(o, d)), x = V3.norm(V3.kruis(b, z)), y = V3.kruis(z, x); return [x[0], y[0], z[0], 0, x[1], y[1], z[1], 0, x[2], y[2], z[2], 0, -V3.dot(x, o), -V3.dot(y, o), -V3.dot(z, o), 1]; }
function maal(a, b) { const u = new Array(16); for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) { let s = 0; for (let k = 0; k < 4; k++) s += a[k * 4 + j] * b[i * 4 + k]; u[i * 4 + j] = s; } return u; }

const TOPPEN = new WeakMap(), hoogst = t => { if (TOPPEN.has(t)) return TOPPEN.get(t); let m = 0; for (let i = 0; i < t.length; i += 4) m = Math.max(m, t[i], t[i + 1]); TOPPEN.set(t, m); return m; };
const LICHT = `
uniform vec3 uZon; uniform float uNacht, uTijd, uKantel; uniform vec3 uOog; uniform float uMist, uGoud; uniform vec2 uSeiz;
float laagte(){ return smoothstep(.42,.12,uZon.y); } // duizend jaar is één dag
vec3 lucht(vec3 r){ float h=clamp(r.y,0.,1.), lg=laagte(), za=.5+.5*dot(normalize(r.xz+1e-5),normalize(uZon.xz)); vec3 dag=mix(mix(vec3(.98,.90,.80),mix(vec3(.86,.70,.76),vec3(1.,.70,.42),za),lg),mix(vec3(.55,.71,.83),vec3(.47,.55,.76),lg),pow(h,mix(.45,.6,lg))); vec3 na=mix(vec3(.16,.17,.36),vec3(.035,.045,.14),pow(h,.4)); return mix(dag,na,uNacht); }
vec3 nevel(vec3 c, vec3 p){ vec3 d=p-uOog; float a=length(d); float m=1.-exp(-pow(a/uMist,2.2)); c=mix(c,mix(vec3(.60,.70,.86),vec3(.07,.09,.24),uNacht),clamp(m*1.5,0.,.42)*(1.-uKantel)); return mix(c, lucht(normalize(vec3(d.x,abs(d.y)*.15,d.z))), clamp(m,0.,1.)); }`;
const RUIS = `
float h2(vec2 p){ p=fract(p*vec2(123.34,456.21)); p+=dot(p,p+45.32); return fract(p.x*p.y); }
float vn(vec2 p){ vec2 i=floor(p),f=fract(p); f=f*f*(3.-2.*f); return mix(mix(h2(i),h2(i+vec2(1,0)),f.x),mix(h2(i+vec2(0,1)),h2(i+vec2(1,1)),f.x),f.y); }
float fbm(vec2 p){ return vn(p)*.5+vn(p*2.03+7.)*.28+vn(p*4.1+3.)*.15+vn(p*8.3)*.07; }`;

// De lucht: verloop, zonnegloed, wolken die dezelfde kant op drijven als hun schaduw. 's Nachts sterren.
const LUCHT_VS = `#version 300 es
out vec2 q; void main(){ q=vec2(gl_VertexID==1?3.:-1.,gl_VertexID==2?3.:-1.); gl_Position=vec4(q,1.,1.); }`;
const LUCHT_FS = `#version 300 es
precision highp float; in vec2 q; out vec4 kleur; uniform mat4 uV; uniform vec4 uLens; ${LICHT}${RUIS}
void main(){ vec3 d0=vec3((q.x+uLens.z)*uLens.x,(q.y-uLens.w)*uLens.y,-1.); vec3 d=normalize(vec3(dot(vec3(uV[0][0],uV[0][1],uV[0][2]),d0),dot(vec3(uV[1][0],uV[1][1],uV[1][2]),d0),dot(vec3(uV[2][0],uV[2][1],uV[2][2]),d0)));
 vec3 c=lucht(d); float y=max(d.y,0.); vec3 L=normalize(uZon); float z=max(dot(normalize(vec3(d.x,d.y*.6,d.z)),normalize(vec3(L.x,.12,L.z))),0.); c+=(1.-uNacht)*(vec3(1.,.78,.5)*pow(z,14.)*.22+vec3(1.,.9,.7)*pow(z,160.)*.35);
 vec2 p=d.xz/(y+.16)*1.5+uOog.xz*.004+vec2(uTijd*.012,uTijd*.004); float w=fbm(p); float w2=fbm(p*2.3+4.); float k=smoothstep(.50,.72,w+w2*.16-.05); float rand=smoothstep(.0,.10,y);
 vec3 wit=mix(vec3(1.,.975,.93),vec3(.80,.80,.90),smoothstep(.56,.82,w)); c=mix(c,mix(wit,vec3(.11,.12,.27),uNacht),k*rand*.8);
 if(uNacht>.3){ vec2 s=vec2(atan(d.x,d.z)*70.,d.y*90.); vec2 g=floor(s); float r=h2(g); float st=smoothstep(.16,.0,length(fract(s)-.5+(vec2(h2(g+3.),h2(g+7.))-.5)*.6))*step(.93,r); c+=vec3(.9,.92,1.)*st*(.5+.5*sin(uTijd*1.7+r*90.))*(1.-k)*smoothstep(.03,.2,y)*uNacht; }
 kleur=vec4(c,1.); }`;

const LAND_VS = `#version 300 es
precision highp float; precision highp sampler2D;
layout(location=0) in vec2 a; uniform mat4 uVP; uniform vec2 uMaat; uniform sampler2D uH; uniform float uOud, uRijs, uTijd; uniform vec4 uBeef; uniform vec3 uPlek; out vec2 vP; out vec3 vW;
void main(){ vec2 uv=a/uMaat; vec4 t=textureLod(uH,uv,0.); float h=mix(t.x,t.y,uOud)*uRijs; bool in_=all(greaterThanEqual(a,vec2(0)))&&all(lessThanEqual(a,uMaat)); float y=in_?max(h,0.):0.; y*=1.+uBeef.w*smoothstep(uBeef.z,uBeef.z*.7,length(a-uBeef.xy))*sin(uTijd*47.+a.x*.7)*.3; vP=a; vW=vec3(a.x*uPlek.z+uPlek.x,y*uPlek.z,a.y*uPlek.z+uPlek.y); gl_Position=uVP*vec4(vW,1.); }`;
const LAND_FS = `#version 300 es
precision highp float; precision highp sampler2D;
in vec2 vP; in vec3 vW; out vec4 kleur; uniform vec2 uMaat; uniform sampler2D uH, uCult; uniform float uOud, uRijs, uHaal, uDetail; uniform vec4 uBui, uZing; uniform float uSchets, uVer, uTop; uniform vec3 uPlons; uniform sampler2D uStok; uniform vec4 uStrand;
${LICHT}${RUIS}
float H(vec2 p){ vec2 q=clamp(p,vec2(.5),uMaat-.5); vec4 t=texture(uH,q/uMaat); float h=mix(t.x,t.y,uOud)*uRijs; vec2 b=max(max(-p,p-uMaat),0.); return h-length(b)*.5; }
float schaduw(vec2 p,float h){ vec2 d=normalize(uZon.xz); float t=uZon.y/length(uZon.xz), s=1.; float st=.7; for(int i=0;i<18;i++){ if(s<=0.||h+st*t>uTop) break; float hh=H(p+d*st); s=min(s,1.-clamp((hh-h-st*t)/(st*.16+.25),0.,1.)); st*=1.28; } return s; }
void main(){
  float h=H(vP); if(uVer>.5&&h<=0.) discard; float e=max(.75, uDetail*.6); vec2 g=vec2(H(vP+vec2(e,0))-H(vP-vec2(e,0)),H(vP+vec2(0,e))-H(vP-vec2(0,e)))/(2.*e);
  float px=max(uDetail,.001); vec4 t=texture(uH,clamp(vP/uMaat,0.,1.)); vec3 c; vec3 L=normalize(uZon);
  bool binnen=all(greaterThan(vP,vec2(0)))&&all(lessThan(vP,uMaat));
  float wolkS = smoothstep(.52,.75,fbm(vP/uHaal*.16+vec2(uTijd*.006,uTijd*.002)))*.22*(1.-uSchets);
  vec4 cu=binnen?texture(uCult,vP/uMaat):vec4(0);
  float bui=uBui.w<=0.?0.:uBui.w*smoothstep(uBui.z*1.15,uBui.z*.5,length(vP-uBui.xy)*(1.+.25*fbm(vP*.12)));
  if(h>0.){
    float r=h/uHaal; float land=vn(vP*.9)*.6+vn(vP*2.7)*.4;
    float fijn=smoothstep(.45,.08,uDetail); if(fijn>0.){ float hl=length(g); vec2 q=vP*3.1; float k=vn(q); vec2 fg=vec2(vn(q+vec2(.35,0))-k,vn(q+vec2(0,.35))-k); q=vP*9.; k=vn(q); fg+=.6*vec2(vn(q+vec2(.35,0))-k,vn(q+vec2(0,.35))-k); float laagje=sin(h*7.+vn(vP*1.3)*4.); g+=fijn*(fg*(.55+hl*.9)+normalize(g+1e-4)*laagje*.28*smoothstep(.45,1.,hl)); }
    vec3 n=normalize(vec3(-g.x*1.25,1.,-g.y*1.25)); float dif=dot(n,L);
    vec3 laag=vec3(.66,.76,.55), mid=vec3(.89,.83,.60), hoog=vec3(.93,.84,.74), top=vec3(.99,.97,.95);
    vec3 b=mix(laag,mid,smoothstep(.04,.24,r+land*.05)); b=mix(b,hoog,smoothstep(.22,.5,r)); b=mix(b,top,smoothstep(.62,.86,r+land*.12));
    float helling=length(g); b=mix(b,vec3(.70,.63,.66),smoothstep(.55,1.25,helling)*.65);
    float bos=clamp(-t.b,0.,1.)*(1.-uSchets)*(1.-.7*smoothstep(.12,.5,uOud));
    b=mix(b,mix(vec3(.40,.56,.42),vec3(.78,.46,.24),uSeiz.y*.85)*(.8+.4*land),bos*(.55+.35*land));
    b=mix(b,vec3(.95,.90,.74),smoothstep(.55,.15,h)*.9);
    b=mix(b,vec3(.50,.70,.40),cu.b*.6);                       // groen na regen
    b=mix(b,mix(vec3(.93,.80,.42),vec3(.79,.80,.46),step(.5,vn(vP*.55))),cu.g*.75); { float ter=fract(h/(uHaal*.026)); b*=1.-min(1.,cu.g*1.6)*.2*smoothstep(.2,.5,uOud)*smoothstep(.55,1.,ter)*smoothstep(.16,.5,length(g))*smoothstep(.5,.1,uDetail); }  // akkers, op hellingen in terrassen
    b*=1.+fijn*((vn(vP*14.)-.5)*.22+(vn(vP*5.)-.5)*.16);
    b=mix(b,vec3(.95,.97,1.),uSeiz.x*(1.-uSchets)*smoothstep(2.9,1.1,helling+land*.5)*smoothstep(.02,.16,r+land*.1-.04)*.9*(1.-cu.r));

    float s=dif>-.05?mix(1.,schaduw(vP,h),.85):1.; float zonk=smoothstep(-.05,.85,dif)*s*(1.-wolkS*1.6);
    float lg=laagte(); vec3 warm=mix(vec3(1.10,1.0,.80),vec3(1.34,.88,.54),lg), koel=mix(vec3(.50,.50,.74),vec3(.44,.40,.70),lg);
    c=b*mix(koel,warm,zonk)*(.62+.42*t.a);
    c=mix(c,c*vec3(1.,.93,.86)+vec3(.05,.02,.0),smoothstep(.8,1.05,dif)*.5);
    float cl=h/(uHaal*.085); float fw=fwidth(cl)+1e-4; float lijn=1.-smoothstep(0.,1.3,abs(fract(cl-.5)-.5)/fw); float dik=mod(floor(cl+.5),5.)<.5?1.:.45;
    c=mix(c,vec3(.46,.30,.32),lijn*dik*.42*uKantel*smoothstep(1.2,.4,fw));
    float riv=smoothstep(.36,.62,t.b); vec3 rk=mix(vec3(.36,.56,.68),vec3(.75,.86,.88),pow(max(dot(reflect(-L,n),normalize(uOog-vW)),0.),20.)); c=mix(c,rk,riv*(1.-uSchets));
    c=mix(c,mix(vec3(.80,.27,.20),vec3(.93,.84,.68),smoothstep(.75,.25,uKantel)),cu.r*.85);   // wegen
    c=mix(c,vec3(.98,.95,.88),smoothstep(px*2.2,0.,h/max(length(g),.05))*.55);
    c=mix(c,c*vec3(.60,.66,.78),bui*.75);
    vec3 nacht=c*vec3(.16,.19,.40)+vec3(.012,.014,.04)*t.a; nacht+=vec3(.10,.12,.2)*pow(max(dot(n,normalize(vec3(-.5,.6,.45))),0.),2.)*.55;
    nacht+=vec3(1.,.55,.2)*pow(cu.a,1.6)*(.35+.65*b)*.75*(.5+.5*land); c=mix(c,nacht,uNacht);
  } else {
    float d=-h*2.; float u=d/uHaal;
    vec3 on=mix(vec3(.62,.80,.80),vec3(.36,.58,.68),smoothstep(0.,1.0,u)); on=mix(on,vec3(.27,.47,.60),smoothstep(.8,3.2,u));
    c=on*(.97+.05*fbm(vP/uHaal*1.1));
    float k=d/(uHaal*.115); float gl=k-uTijd*.10; float w=fwidth(k)+1e-4; float ring=1.-smoothstep(0.,1.4,abs(fract(gl)-.5)/w); float af=exp(-u*2.1);
    c=mix(c,vec3(.90,.97,.94),ring*af*.55*smoothstep(1.,.35,w)*(.12+.88*uKantel));
    float zd=length(vP-uZing.xy)-uZing.z*uHaal*5.; c+=vec3(.16,.17,.14)*uZing.w*uKantel*exp(-pow(zd/(uHaal*.5),2.))*(.6+.4*sin(zd*3.));
    if(uPlons.z>0.&&uPlons.z<1.){ float pl=length(vP-uPlons.xy); c+=vec3(.3)*(1.-uPlons.z)*smoothstep(.7,1.,sin(pl*3.-uPlons.z*22.))*smoothstep(uPlons.z*uHaal*1.3,uPlons.z*uHaal*.9,pl); }
    c=mix(c,vec3(.97,.99,.96),smoothstep(.9+.5*sin(uTijd*.9+vP.x*.2),.0,d)*.8);
    vec2 gw=vec2(0); { float am=.34, f=.42; vec2 r=vec2(.8,.6); for(int i=0;i<6;i++){ float fz=dot(vP,r)*f+uTijd*(.7+f*.55)+vn(vP*.07+float(i)*3.7)*7.; gw+=r*cos(fz)*am; f*=1.52; am*=.80; r=vec2(r.x*-.29-r.y*.957,r.x*.957+r.y*-.29); } gw*=smoothstep(2.2,.25,uDetail)*.8+.08; }
    float zs=u<2.2&&uNacht<.998?mix(1.,schaduw(vP,0.),.42*smoothstep(2.2,.8,u)):1.;
    vec3 n=normalize(vec3(gw.x,2.4,gw.y)); vec3 K=normalize(uOog-vW); vec3 R=reflect(-K,n); R.y=abs(R.y);
    float fr=pow(1.-max(dot(n,K),0.),4.); vec3 dag=mix(c,lucht(R),fr*.8)+vec3(1.,.9,.7)*pow(max(dot(R,L),0.),110.)*.38;
    dag*=mix(vec3(.62,.66,.84),vec3(1),zs); dag*=1.-wolkS*.7; dag*=1.-bui*.35;
    vec3 na=c*vec3(.10,.14,.30)+vec3(.10,.13,.2)*uZing.w*uKantel*exp(-pow(zd/(uHaal*.5),2.)); na=mix(na,lucht(R),fr*.8)+vec3(.5,.6,.9)*pow(max(dot(R,normalize(vec3(-.5,.45,.45))),0.),60.)*.22; c=mix(dag,na,uNacht);
    c+=vec3(1.,.55,.22)*cu.a*cu.a*cu.a*.10*uNacht;
    if(uGoud>.002&&uNacht<.998) c=mix(c,(mix(vec3(.84,.50,.33),vec3(1.06,.80,.44),clamp(.95-.75*vP.x/uMaat.x+.35*(fbm(vec2(vP.x*.35,vP.y*1.3)/uHaal*1.6+vec2(uTijd*.03,uTijd*.06))-.5),0.,1.))+vec3(1.,.9,.62)*smoothstep(.72,.86,vn(vec2(vP.x*3.,vP.y*11.)/uHaal+vec2(uTijd*.25,-uTijd*.4)))*smoothstep(.9,.1,vP.x/uMaat.x)*.28)*mix(.42,1.,mix(1.,schaduw(vP,0.),smoothstep(3.,1.5,u)))+vec3(1.,.9,.6)*pow(max(dot(R,L),0.),30.)*.4,uGoud*(1.-uNacht)*.82);
  }
  // laag water: er valt een zandbank droog
  if(uStrand.w>0.&&h<=uHaal*.02){ vec2 q=(vP-uStrand.xy)/uStrand.z; float rr=length(q)+(vn(vP*.9)-.5)*.3+(vn(vP*3.1)-.5)*.08, tij=1.12*uStrand.w; float droog=smoothstep(tij+.02,tij-.05,rr), nat=smoothstep(tij+.3,tij,rr); if(nat>0.){
    vec3 zd=mix(vec3(.80,.72,.60),vec3(.97,.90,.72),smoothstep(tij-.02,tij-.4,rr))*(.94+.07*vn(vP*9.)+.05*sin(dot(q,vec2(3.,19.))+vn(vP*1.2)*5.)); vec4 st=texture(uStok,q*.5+.5); zd=mix(zd,vec3(.36,.26,.25),st.a*.9); zd*=mix(vec3(1.),vec3(1.12,.86,.68),laagte()); zd=mix(zd,zd*vec3(.2,.23,.42),uNacht);
    c=mix(c,mix(c,vec3(.88,.90,.82),.5),nat*(1.-droog)); c=mix(c,zd,droog); c=mix(c,vec3(1),smoothstep(.05,.0,abs(rr-tij-.02))*.7*(1.-uNacht)); } }
  if(h>0.) c=mix(c,vec3(.13,.09,.17)+c*.16,uGoud*uKantel*(1.-uNacht)); c=nevel(c,vW); kleur=vec4(c,1.);
}`;

const DING_VS = `#version 300 es
precision highp float; precision highp sampler2D;
layout(location=0) in vec3 a; layout(location=1) in vec3 n; layout(location=2) in vec3 k; layout(location=3) in vec4 i; layout(location=4) in vec4 j; // i: x z schaal draai, j: rgb + soort
uniform mat4 uVP; uniform vec2 uMaat; uniform sampler2D uH; uniform float uOud,uRijs,uTijd,uGroei; out vec3 vN,vK,vW; out float vL,vS; uniform vec3 uZon, uOog; uniform float uHaal; uniform vec4 uBeef;
void main(){ float c=cos(i.w),s=sin(i.w); vec3 p=a*i.z*uGroei; p.xz=mat2(c,s,-s,c)*p.xz; vec4 t=textureLod(uH,i.xy/uMaat,0.); float h=mix(t.x,t.y,uOud)*uRijs; float y=max(h,0.);
 vS=1.; { vec2 d=normalize(uZon.xz); float tn=uZon.y/length(uZon.xz), st=uHaal*.08; for(int q=0;q<9;q++){ vec4 u=textureLod(uH,(i.xy+d*st)/uMaat,0.); float hh=mix(u.x,u.y,uOud)*uRijs; vS=min(vS,1.-clamp((hh-y-.5-st*tn)/(st*.2+.3),0.,1.)); st*=1.45; } }
 y*=1.+uBeef.w*smoothstep(uBeef.z,uBeef.z*.7,length(i.xy-uBeef.xy))*sin(uTijd*47.+i.x*.7)*.3; if(j.w>1.5){ y=(j.w>2.5?y:0.)+.05+sin(uTijd*1.6+i.x)*.05; } if(j.w>0.&&j.w<.95) y+=j.w*uHaal*.09; vW=vec3(i.x+p.x,y+p.y,i.y+p.z); vN=vec3(mat2(c,s,-s,c)*n.xz,n.y).xzy; vK=k.x<0.?j.rgb*(-k.x):k; vL=k.x<0.?0.:k.y>2.?1.:0.; if(j.w<-.5){ vec3 b0=vec3(i.x,y+uHaal*.031,i.y), f=normalize(uOog-b0), rr=normalize(cross(vec3(0.,1.,.002),f)), uu=cross(f,rr); vW=b0+(rr*a.x+uu*a.y+f*(a.z+1.))*i.z; vN=vec3(0.,1.,0.); vS=1.; } gl_Position=uVP*vec4(vW,1.); }`;
const DING_FS = `#version 300 es
precision highp float; in vec3 vN,vK,vW; in float vL,vS; out vec4 kleur; ${LICHT}
void main(){ vec3 n=normalize(vN); float d=smoothstep(-.3,.9,dot(n,normalize(uZon))); vec3 b=mix(min(vK,1.),vec3(.22,.20,.32),vL); b=mix(b,vec3(.95,.97,1.),uSeiz.x*smoothstep(.25,.6,n.y)*.9); float lg=laagte(); vec3 c=b*mix(mix(vec3(.52,.5,.72),vec3(.46,.42,.70),lg),mix(vec3(1.1,1.02,.86),vec3(1.32,.92,.62),lg),d*vS); vec3 na=b*vec3(.16,.18,.36)*(.6+.6*n.y); na+=b*vec3(.55,.30,.12)*(.5+.5*max(n.y,0.)); na=mix(na,vec3(1.,.78,.40),vL); c=mix(c,na,uNacht); kleur=vec4(nevel(c,vW),1.); }`;

const VONK_VS = `#version 300 es
precision highp float; layout(location=0) in vec4 a; layout(location=1) in vec4 k; uniform mat4 uVP; uniform float uPx; out vec4 vK; void main(){ gl_Position=uVP*vec4(a.xyz,1.); gl_PointSize=clamp(a.w*uPx/gl_Position.w,1.5,90.); vK=k; }`;
const VONK_FS = `#version 300 es
precision highp float; in vec4 vK; out vec4 kleur; void main(){ float d=length(gl_PointCoord-.5)*2.; float s=exp(-d*d*5.)+.9*smoothstep(.28,.1,d); kleur=vec4(vK.rgb*s*vK.a*smoothstep(1.,.7,d),0.); }`;
const REGEN_VS = `#version 300 es
precision highp float; layout(location=0) in vec4 a; uniform mat4 uVP; uniform vec4 uBui; uniform float uTijd; void main(){ float v=fract(a.z+uTijd*1.4); float H=uBui.z*2.2; vec2 p=uBui.xy+a.xy*uBui.z*.85; vec3 q=vec3(p.x+v*1.2,H*(1.-v)+a.w*1.4,p.y); gl_Position=uVP*vec4(q,1.); }`;
const REGEN_FS = `#version 300 es
precision highp float; out vec4 kleur; uniform vec4 uBui; uniform float uNacht; void main(){ kleur=vec4(mix(vec3(.93,.96,1.),vec3(.6,.7,1.),uNacht),1.)*.5*uBui.w; }`;

// kleine geometrieën: [pos, normaal, kleur]; kleur.x<0 = instantiekleur, kleur.y>2 = lichtgevend raam
function bouwsel() {
  const vlak = (u, p, k) => { const n = V3.norm(V3.kruis(V3.sub(p[1], p[0]), V3.sub(p[2], p[0]))); for (const i of p.length === 4 ? [0, 1, 2, 0, 2, 3] : [0, 1, 2]) u.push(...p[i], ...n, ...k); };
  const muur = [.97, .92, .84], raam = [.55, 3, .6], dak = [-1, 0, 0];
  const huis = [], w = .5, d = .36, h = .42, t = .82;
  vlak(huis, [[-w, 0, d], [w, 0, d], [w, h, d], [-w, h, d]], muur); vlak(huis, [[w, 0, -d], [-w, 0, -d], [-w, h, -d], [w, h, -d]], muur);
  vlak(huis, [[w, 0, d], [w, 0, -d], [w, h, -d], [w, h, d]], muur); vlak(huis, [[-w, 0, -d], [-w, 0, d], [-w, h, d], [-w, h, -d]], muur);
  vlak(huis, [[w, h, d], [w, h, -d], [w, t, 0]], muur); vlak(huis, [[-w, h, -d], [-w, h, d], [-w, t, 0]], muur);
  vlak(huis, [[-w * 1.12, h * .93, d * 1.2], [w * 1.12, h * .93, d * 1.2], [w * 1.12, t, 0], [-w * 1.12, t, 0]], dak); vlak(huis, [[w * 1.12, h * .93, -d * 1.2], [-w * 1.12, h * .93, -d * 1.2], [-w * 1.12, t, 0], [w * 1.12, t, 0]], dak);
  for (const [x, z, s] of [[-.25, d + .01, 1], [.2, d + .01, 1], [-.25, -d - .01, -1], [.2, -d - .01, -1]]) vlak(huis, s > 0 ? [[x - .08, .14, z], [x + .08, .14, z], [x + .08, .3, z], [x - .08, .3, z]] : [[x + .08, .14, z], [x - .08, .14, z], [x - .08, .3, z], [x + .08, .3, z]], raam);
  vlak(huis, [[-w, -.6, d], [w, -.6, d], [w, 0, d], [-w, 0, d]], [.60, .56, .58]); vlak(huis, [[w, -.6, -d], [-w, -.6, -d], [-w, 0, -d], [w, 0, -d]], [.60, .56, .58]); vlak(huis, [[w, -.6, d], [w, -.6, -d], [w, 0, -d], [w, 0, d]], [.56, .52, .56]); vlak(huis, [[-w, -.6, -d], [-w, -.6, d], [-w, 0, d], [-w, 0, -d]], [.56, .52, .56]); /* sokkel in de helling */
  const toren = []; const q = .24, H = 1.7;
  for (const [a, b] of [[[-q, q], [q, q]], [[q, q], [q, -q]], [[q, -q], [-q, -q]], [[-q, -q], [-q, q]]]) { vlak(toren, [[a[0], 0, a[1]], [b[0], 0, b[1]], [b[0], H, b[1]], [a[0], H, a[1]]], muur); vlak(toren, [[a[0] * 1.25, H, a[1] * 1.25], [b[0] * 1.25, H, b[1] * 1.25], [0, H + .9, 0]], dak); const m = [(a[0] + b[0]) / 2 * 1.03, (a[1] + b[1]) / 2 * 1.03], e = [(b[0] - a[0]) * .16, (b[1] - a[1]) * .16]; vlak(toren, [[m[0] - e[0], H * .7, m[1] - e[1]], [m[0] + e[0], H * .7, m[1] + e[1]], [m[0] + e[0], H * .88, m[1] + e[1]], [m[0] - e[0], H * .88, m[1] - e[1]]], raam); }
  const boom = [], Z = 5; for (let i = 0; i < Z; i++) { const a = i / Z * 6.283, b = (i + 1) / Z * 6.283; for (const [r, y0, y1] of [[.38, .15, .85], [.27, .55, 1.2]]) vlak(boom, [[Math.sin(a) * r, y0, Math.cos(a) * r], [Math.sin(b) * r, y0, Math.cos(b) * r], [0, y1, 0]], dak); }
  const boot = [], rm = [.42, .25, .22], zl = [.98, .95, .88];
  vlak(boot, [[-.6, .25, .2], [-.35, 0, .1], [.45, 0, .1], [.75, .28, 0]], rm); vlak(boot, [[.75, .28, 0], [.45, 0, -.1], [-.35, 0, -.1], [-.6, .25, -.2]], rm); vlak(boot, [[-.6, .25, .2], [.75, .28, 0], [-.6, .25, -.2]], [.7, .5, .36]);
  vlak(boot, [[-.4, .35, .02], [.45, .35, .02], [.02, 1.35, .02]], zl); vlak(boot, [[.45, .35, -.02], [-.4, .35, -.02], [.02, 1.35, -.02]], zl);
  const schaap = []; const wol = [.99, .97, .93], kop = [.2, .18, .24]; const doos = (x0, x1, y0, y1, z0, z1, k) => { vlak(schaap, [[x0, y0, z1], [x1, y0, z1], [x1, y1, z1], [x0, y1, z1]], k); vlak(schaap, [[x1, y0, z0], [x0, y0, z0], [x0, y1, z0], [x1, y1, z0]], k); vlak(schaap, [[x0, y1, z1], [x1, y1, z1], [x1, y1, z0], [x0, y1, z0]], k); vlak(schaap, [[x1, y0, z1], [x1, y0, z0], [x1, y1, z0], [x1, y1, z1]], k); vlak(schaap, [[x0, y0, z0], [x0, y0, z1], [x0, y1, z1], [x0, y1, z0]], k); };
  doos(-.5, .4, .25, .8, -.28, .28, wol); doos(.36, .68, .45, .85, -.15, .15, kop); for (const [x, z] of [[-.35, -.18], [-.35, .18], [.25, -.18], [.25, .18]]) doos(x - .05, x + .05, 0, .25, z - .05, z + .05, kop);
  // mens: jas, hoofd, haar. Van boven zie je alleen het haar.
  const mens = [], huid = [.93, .74, .60], haar = [.30, .20, .20], blok = (u, r0, r1, y0, y1, k, top) => { for (let i = 0; i < 6; i++) { const a = i * 1.0472, b = a + 1.0472; vlak(u, [[Math.sin(a) * r0, y0, Math.cos(a) * r0], [Math.sin(b) * r0, y0, Math.cos(b) * r0], [Math.sin(b) * r1, y1, Math.cos(b) * r1], [Math.sin(a) * r1, y1, Math.cos(a) * r1]], k); vlak(u, [[Math.sin(a) * r1, y1, Math.cos(a) * r1], [Math.sin(b) * r1, y1, Math.cos(b) * r1], [0, y1 + .01, 0]], top || k); } };
  blok(mens, .24, .13, 0, .66, dak); blok(mens, .14, .15, .66, .86, huid); blok(mens, .17, .10, .86, 1, haar);
  const gezicht = [], rond = (x, y, r, z, k) => { for (let i = 0; i < 10; i++) { const a = i * .6283, b = a + .6283; vlak(gezicht, [[x, y, z], [x + Math.cos(a) * r, y + Math.sin(a) * r, z], [x + Math.cos(b) * r, y + Math.sin(b) * r, z]], k); } };
  rond(0, .12, 1.12, 0, haar); rond(0, 0, .96, .05, [.99, .83, .70]); rond(-.34, .12, .13, .1, haar); rond(.34, .12, .13, .1, haar); rond(0, -.38, .17, .1, [.62, .28, .28]);
  const steen = [], grijs = [.62, .60, .66], stok = [.45, .30, .20]; blok(steen, .62, .5, 0, .34, grijs, [.72, .70, .74]); blok(steen, .13, .13, .345, .35, [.2, .18, .28]); const staf = []; blok(staf, .06, .045, .3, 1.75, stok);
  const ruine = [], mu = [.92, .90, .90]; { const muurtje = (a, b, hs) => { const n = hs.length - 1; for (const s of [1, -1]) for (let i = 0; i < n; i++) { const p = [a[0] + (b[0] - a[0]) * i / n, a[1] + (b[1] - a[1]) * i / n], q = [a[0] + (b[0] - a[0]) * (i + 1) / n, a[1] + (b[1] - a[1]) * (i + 1) / n], f = [[p[0], -.5, p[1]], [q[0], -.5, q[1]], [q[0], hs[i + 1], q[1]], [p[0], hs[i], p[1]]]; vlak(ruine, s > 0 ? f : [f[1], f[0], f[3], f[2]], mu); } }; muurtje([-.5, .36], [.5, .36], [.5, .42, .15, .1, .34]); muurtje([.5, .36], [.5, -.36], [.34, .55, .62]); muurtje([.5, -.36], [-.5, -.36], [.62, .3, .36, .08]); muurtje([-.5, -.36], [-.5, .36], [.08, .12, .5]); }
  return { ruine, huis, toren, boom, boot, schaap, mens, gezicht, steen, staf };
}

export class Beeld {
  constructor(canvas) {
    const gl = this.gl = canvas.getContext('webgl2', { antialias: true, alpha: false, preserveDrawingBuffer: false, powerPreference: 'high-performance' });
    if (!gl) throw new Error('geen webgl2');
    this.canvas = canvas; gl.enable(gl.DEPTH_TEST);
    this.pLucht = this.prog(LUCHT_VS, LUCHT_FS); this.pLand = this.prog(LAND_VS, LAND_FS); this.pDing = this.prog(DING_VS, DING_FS); this.pVonk = this.prog(VONK_VS, VONK_FS); this.pRegen = this.prog(REGEN_VS, REGEN_FS);
    this.cam = { x: 0, z: 0, zoom: 0, draai: 0 }; this.nacht = 0; this.oud = 0; this.rijs = 1; this.bui = [0, 0, 10, 0]; this.zing = [0, 0, 0, 0]; this.zonhoek = 0; this.dingen = {}; this.groei = 1; this.verre = [];
    const b = bouwsel(); for (const k in b) { const buf = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, buf); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(b[k]), gl.STATIC_DRAW); this.dingen[k] = { buf, n: b[k].length / 9, vao: gl.createVertexArray(), inst: gl.createBuffer(), aantal: 0 }; this.dingVao(this.dingen[k]); }
    this.vonken = { vao: gl.createVertexArray(), buf: gl.createBuffer(), n: 0 }; gl.bindVertexArray(this.vonken.vao); gl.bindBuffer(gl.ARRAY_BUFFER, this.vonken.buf); for (let i = 0; i < 2; i++) { gl.enableVertexAttribArray(i); gl.vertexAttribPointer(i, 4, gl.FLOAT, false, 32, i * 16); }
    const rd = []; for (let i = 0; i < 260; i++) { const a = Math.random() * 6.28, r = Math.sqrt(Math.random()), f = Math.random(); for (const e of [0, 1]) rd.push(Math.cos(a) * r, Math.sin(a) * r, f, e); }
    this.regen = { vao: gl.createVertexArray(), n: 520 }; const rb = gl.createBuffer(); gl.bindVertexArray(this.regen.vao); gl.bindBuffer(gl.ARRAY_BUFFER, rb); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(rd), gl.STATIC_DRAW); gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 4, gl.FLOAT, false, 0, 0);
    this.tH = gl.createTexture(); this.tC = gl.createTexture(); this.cultuur(null); this.mesh = { vao: gl.createVertexArray(), vb: gl.createBuffer(), ib: gl.createBuffer(), n: 0 };
  }
  prog(v, f) {
    const gl = this.gl, p = gl.createProgram(); for (const [t, s] of [[gl.VERTEX_SHADER, v], [gl.FRAGMENT_SHADER, f]]) { const x = gl.createShader(t); gl.shaderSource(x, s); gl.compileShader(x); if (!gl.getShaderParameter(x, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(x)); gl.attachShader(p, x); }
    gl.linkProgram(p); if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(p));
    const u = {}; for (let i = 0, n = gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS); i < n; i++) { const a = gl.getActiveUniform(p, i); u[a.name] = gl.getUniformLocation(p, a.name); } return { p, u };
  }
  dingVao(d) {
    const gl = this.gl; gl.bindVertexArray(d.vao); gl.bindBuffer(gl.ARRAY_BUFFER, d.buf); for (let i = 0; i < 3; i++) { gl.enableVertexAttribArray(i); gl.vertexAttribPointer(i, 3, gl.FLOAT, false, 36, i * 12); }
    gl.bindBuffer(gl.ARRAY_BUFFER, d.inst); for (let i = 0; i < 2; i++) { gl.enableVertexAttribArray(3 + i); gl.vertexAttribPointer(3 + i, 4, gl.FLOAT, false, 32, i * 16); gl.vertexAttribDivisor(3 + i, 1); }
  }
  zet(naam, lijst) { const gl = this.gl, d = this.dingen[naam]; gl.bindBuffer(gl.ARRAY_BUFFER, d.inst); gl.bufferData(gl.ARRAY_BUFFER, lijst instanceof Float32Array ? lijst : new Float32Array(lijst), gl.DYNAMIC_DRAW); d.aantal = lijst.length / 8; }
  // een plekje strand, met wat een kind erin getrokken heeft
  zand(cv, x, y, r, a) { this.strand = [x, y, r, a]; if (!cv) return; const gl = this.gl; if (!this.tS) this.tS = gl.createTexture(); gl.activeTexture(gl.TEXTURE3); gl.bindTexture(gl.TEXTURE_2D, this.tS); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, cv); for (const [k, v] of [[gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]]) gl.texParameteri(gl.TEXTURE_2D, k, v); gl.activeTexture(gl.TEXTURE0); }
  zetVonken(l) { const gl = this.gl; gl.bindBuffer(gl.ARRAY_BUFFER, this.vonken.buf); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(l), gl.DYNAMIC_DRAW); this.vonken.n = l.length / 8; }
  land({ W, H, tex, haal, schets }) {
    const gl = this.gl, nieuw = this.W !== W || this.H !== H; Object.assign(this, { W, H, haal, tex, schets: !!schets, top: hoogst(tex) });
    gl.bindTexture(gl.TEXTURE_2D, this.tH); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA16F, W, H, 0, gl.RGBA, gl.FLOAT, tex); for (const [a, b] of [[gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]]) gl.texParameteri(gl.TEXTURE_2D, a, b);
    if (nieuw) this.maakMesh();
  }
  // Eerdere woorden en antwoorden liggen als stille eilanden noordelijker in dezelfde zee.
  zetVerre(lijst) {
    const gl = this.gl; for (const v of this.verre) { gl.deleteTexture(v.t); gl.deleteVertexArray(v.vao); gl.deleteBuffer(v.vb); gl.deleteBuffer(v.ib); }
    this.verre = lijst.map(v => {
      const t = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, t); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA16F, v.W, v.H, 0, gl.RGBA, gl.FLOAT, v.tex); for (const [a, b] of [[gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]]) gl.texParameteri(gl.TEXTURE_2D, a, b);
      const vao = gl.createVertexArray(), vb = gl.createBuffer(), ib = gl.createBuffer(), p = [], id = [], nx = v.W >> 1, ny = v.H >> 1; for (let y = 0; y <= ny; y++) for (let x = 0; x <= nx; x++) p.push(x / nx * v.W, y / ny * v.H); for (let y = 0; y < ny; y++) for (let x = 0; x < nx; x++) { const a = y * (nx + 1) + x; id.push(a, a + nx + 1, a + 1, a + 1, a + nx + 1, a + nx + 2); }
      gl.bindVertexArray(vao); gl.bindBuffer(gl.ARRAY_BUFFER, vb); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(p), gl.STATIC_DRAW); gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0); gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, ib); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, new Uint32Array(id), gl.STATIC_DRAW); return { ...v, t, vao, vb, ib, n: id.length };
    }); gl.bindVertexArray(null);
  }
  maakMesh() {
    const gl = this.gl, { W, H } = this, st = W > 300 ? 1.5 : 1, nx = Math.ceil(W / st), ny = Math.ceil(H / st), v = [], id = [];
    for (let y = 0; y <= ny; y++) for (let x = 0; x <= nx; x++) v.push(x / nx * W, y / ny * H);
    for (let y = 0; y < ny; y++) for (let x = 0; x < nx; x++) { const a = y * (nx + 1) + x, b = a + 1, c = a + nx + 1, d = c + 1; id.push(a, c, b, b, c, d); }
    const R = Math.max(W, H) * 14, q = v.length / 2, n = .6; v.push(-R, -R, R, -R, R, n, -R, n, -R, H - n, R, H - n, R, R, -R, R, n, n, n, H - n, W - n, n, W - n, H - n); // iets overlappen, anders schemert er een naad
    const k = i => q + i; id.push(k(0), k(3), k(1), k(1), k(3), k(2), k(4), k(7), k(5), k(5), k(7), k(6), k(3), k(4), k(8), k(8), k(4), k(9), k(10), k(11), k(2), k(2), k(11), k(5));
    gl.bindVertexArray(this.mesh.vao); gl.bindBuffer(gl.ARRAY_BUFFER, this.mesh.vb); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(v), gl.STATIC_DRAW); gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, this.mesh.ib); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, new Uint32Array(id), gl.STATIC_DRAW); this.mesh.n = id.length;
  }
  cultuur(c) {
    const gl = this.gl; gl.bindTexture(gl.TEXTURE_2D, this.tC); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false);
    if (c) gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, c.W, c.H, 0, gl.RGBA, gl.UNSIGNED_BYTE, c.data); else gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, 1, 1, 0, gl.RGBA, gl.UNSIGNED_BYTE, new Uint8Array(4));
    for (const [a, b] of [[gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]]) gl.texParameteri(gl.TEXTURE_2D, a, b);
  }
  hoogte(x, z) { const { W, H, tex } = this; if (!tex || x < 0 || z < 0 || x >= W - 1 || z >= H - 1) return 0; const i = x | 0, j = z | 0, u = x - i, v = z - j, o = this.oud, f = k => tex[k * 4] * (1 - o) + tex[k * 4 + 1] * o, k = j * W + i; return ((f(k) * (1 - u) + f(k + 1) * u) * (1 - v) + (f(k + W) * (1 - u) + f(k + W + 1) * u) * v) * this.rijs; }

  // zoom 0 = recht boven (lezen), zoom 1 = tussen de huizen (wonen)
  camera() {
    const { cam: c, canvas: k } = this, voet = this.voet = Math.min(this.voetMax || .72, (this.voetPx || 0) / (k.clientHeight || 1)), asp = k.width / k.height, fov = .62, z = c.zoom, t = Math.tan(fov / 2);
    const ver = Math.max((this.H + (c.extra || 0)) * .5 / t / (1 - voet), this.W * .5 / (t * asp) / (1 - (this.zijPx || 0) / (k.clientWidth || 1))) * 1.04, dicht = this.haal * 2.6;
    const afst = Math.exp(Math.log(ver) * (1 - z) + Math.log(dicht) * z), s = Math.max(0, Math.min(1, (z - .1) / .62)), e = s * s * (3 - 2 * s), hel = Math.PI / 2 - .0001 - e * (Math.PI / 2 - .15);
    this.kantel = 1 - Math.min(1, e * 1.6); const y = Math.max(0, this.hoogte(c.x, c.z)) * e + (e > .5 ? (e - .5) * this.haal * .5 : 0);
    const doel = [c.x, y, c.z], ch = Math.cos(hel), oog = [c.x + Math.sin(c.draai) * ch * afst, y + Math.sin(hel) * afst, c.z + Math.cos(c.draai) * ch * afst];
    const g = this.hoogte(oog[0], oog[2]) + this.haal * .2; if (oog[1] < g) oog[1] = g;
    const op = [-Math.sin(c.draai) * Math.sin(hel), Math.cos(hel), -Math.cos(c.draai) * Math.sin(hel)];
    this.oog = oog; this.doel = doel; this.afst = afst; this.V = kijk(oog, doel, V3.norm(op)); this.P = perspectief(fov, asp, Math.max(.3, afst * .02), afst * 6 + this.W * 9); this.P[9] = -voet; this.zij = (this.zijPx || 0) / (k.clientWidth || 1); this.P[8] = this.zij; this.VP = maal(this.P, this.V); this.fov = fov;
  }
  projecteer(x, y, z) { const m = this.VP, w = m[3] * x + m[7] * y + m[11] * z + m[15]; if (w <= 0) return null; return [((m[0] * x + m[4] * y + m[8] * z + m[12]) / w * .5 + .5) * this.canvas.clientWidth, (.5 - (m[1] * x + m[5] * y + m[9] * z + m[13]) / w * .5) * this.canvas.clientHeight, w]; }
  straal(sx, sy) {
    const nx = sx / this.canvas.clientWidth * 2 - 1, ny = 1 - sy / this.canvas.clientHeight * 2, V = this.V, asp = this.canvas.width / this.canvas.height, t = Math.tan(this.fov / 2);
    const d = [(nx + this.zij) * t * asp, (ny - this.voet) * t, -1]; return V3.norm([V[0] * d[0] + V[1] * d[1] + V[2] * d[2], V[4] * d[0] + V[5] * d[1] + V[6] * d[2], V[8] * d[0] + V[9] * d[1] + V[10] * d[2]]);
  }
  raak(sx, sy, plat) { // schermpunt → landpunt
    const d = this.straal(sx, sy), o = this.oog; if (d[1] > -.01) return null; const T = -o[1] / d[1]; if (plat) return [o[0] + d[0] * T, o[2] + d[2] * T];
    for (let i = 0; i < 160; i++) { const t = T * i / 160, x = o[0] + d[0] * t, y = o[1] + d[1] * t, z = o[2] + d[2] * t; if (y < Math.max(0, this.hoogte(x, z))) return [x, z]; } return [o[0] + d[0] * T, o[2] + d[2] * T];
  }
  teken(tijd) {
    const gl = this.gl, c = this.canvas; if (!this.tex) return; this.camera(); gl.viewport(0, 0, c.width, c.height);
    // De zon komt in jaar 0 rechts op, staat in 500 op zijn hoogst en gaat na 903 links onder.
    const dag = this.dag ?? .62, kt = 1 - this.kantel, az = -(.4 + 2.35 * dag), hg = this.schets ? .72 : .2 + .72 * Math.sin(Math.min(1, dag * 1.04) * Math.PI) ** .8, wil = Math.PI / 2 - this.cam.draai + (dag < .5 ? 1.7 - dag * 1.4 : 1 + (dag - .5) * 1.7); let da = wil - az; while (da > Math.PI) da -= 2 * Math.PI; while (da < -Math.PI) da += 2 * Math.PI;
    const hz = az + da * kt * .92, zon = V3.norm([Math.cos(hz), hg * (1 - .12 * kt), Math.sin(hz)]);
    const na = this.nacht, l = [.55 * (1 - na) + .035 * na, .71 * (1 - na) + .045 * na, .83 * (1 - na) + .14 * na], ho = [.98 * (1 - na) + .16 * na, .9 * (1 - na) + .17 * na, .8 * (1 - na) + .36 * na], m = .75; gl.clearColor(...l.map((v, i) => v * (1 - m) + ho[i] * m), 1); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
    const alg = p => { gl.useProgram(p.p); const u = p.u, f = (n, v) => u[n] && gl.uniform1f(u[n], v); if (u.uVP) gl.uniformMatrix4fv(u.uVP, false, this.VP); if (u.uMaat) gl.uniform2f(u.uMaat, this.W, this.H); if (u.uZon) gl.uniform3fv(u.uZon, zon); if (u.uOog) gl.uniform3fv(u.uOog, this.oog); if (u.uBui) gl.uniform4fv(u.uBui, this.bui); if (u.uZing) gl.uniform4fv(u.uZing, this.zing); if (u.uBeef) gl.uniform4fv(u.uBeef, this.beef || [0, 0, 1, 0]); if (u.uPlons) gl.uniform3fv(u.uPlons, this.plons || [0, 0, 0]);
      f('uNacht', na); f('uGoud', this.goud || 0); f('uTijd', tijd); if (u.uSeiz) gl.uniform2fv(u.uSeiz, this.seiz || [0, 0]); f('uKantel', this.kantel); f('uMist', this.afst * 1.7 + this.W * 1.3 * this.kantel + this.haal * 9); f('uOud', this.oud); f('uRijs', this.rijs); f('uHaal', this.haal); f('uDetail', this.afst * Math.tan(this.fov / 2) * 2 / c.height); f('uSchets', this.schets ? 1 : 0); f('uGroei', this.groei); f('uPx', c.height / (2 * Math.tan(this.fov / 2)));
      if (u.uStrand) { const s = this.tS && this.strand || [0, 0, 1, 0]; gl.uniform4f(u.uStrand, ...s); gl.uniform1i(u.uStok, 3); if (this.tS) { gl.activeTexture(gl.TEXTURE3); gl.bindTexture(gl.TEXTURE_2D, this.tS); } } if (u.uH) { gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, this.tH); gl.uniform1i(u.uH, 0); } if (u.uCult) { gl.activeTexture(gl.TEXTURE1); gl.bindTexture(gl.TEXTURE_2D, this.tC); gl.uniform1i(u.uCult, 1); gl.activeTexture(gl.TEXTURE0); } };
    alg(this.pLand); const U = this.pLand.u; gl.uniform3f(U.uPlek, 0, 0, 1); gl.uniform1f(U.uVer, 0); gl.uniform1f(U.uTop, this.top + .5); gl.bindVertexArray(this.mesh.vao); gl.drawElements(gl.TRIANGLES, this.mesh.n, gl.UNSIGNED_INT, 0);
    if (this.verre.length && !this.schets) { gl.uniform1f(U.uVer, 1); gl.uniform1f(U.uOud, 0); gl.uniform1f(U.uRijs, 1); for (const v of this.verre) { gl.uniform3f(U.uPlek, v.x, v.z, v.s); gl.uniform1f(U.uTop, hoogst(v.tex)); gl.uniform2f(U.uMaat, v.W, v.H); gl.uniform1f(U.uHaal, v.haal); gl.uniform1f(U.uDetail, this.afst * Math.tan(this.fov / 2) * 2 / c.height / v.s); gl.uniform1i(U.uCult, 2); gl.bindTexture(gl.TEXTURE_2D, v.t); gl.bindVertexArray(v.vao); gl.drawElements(gl.TRIANGLES, v.n, gl.UNSIGNED_INT, 0); } }
    if (!this.schets) { alg(this.pDing); for (const k in this.dingen) { const d = this.dingen[k]; if (d.aantal && !(k === 'schaap' && this.cam.zoom < .3)) { gl.bindVertexArray(d.vao); gl.drawArraysInstanced(gl.TRIANGLES, 0, d.n, d.aantal); } } }
    if (this.kantel < .98 && !this.schets) { alg(this.pLucht); const u = this.pLucht.u, t = Math.tan(this.fov / 2); gl.uniformMatrix4fv(u.uV, false, this.V); gl.uniform4f(u.uLens, t * c.width / c.height, t, this.zij || 0, this.voet); gl.depthMask(false); gl.depthFunc(gl.LEQUAL); gl.bindVertexArray(this.leeg = this.leeg || gl.createVertexArray()); gl.drawArrays(gl.TRIANGLES, 0, 3); gl.depthFunc(gl.LESS); gl.depthMask(true); }
    gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE); gl.depthMask(false);
    if (this.vonken.n) { alg(this.pVonk); gl.bindVertexArray(this.vonken.vao); gl.drawArrays(gl.POINTS, 0, this.vonken.n); }
    if (this.bui[3] > .02 && !this.schets) { gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA); alg(this.pRegen); gl.bindVertexArray(this.regen.vao); gl.drawArrays(gl.LINES, 0, this.regen.n); }
    gl.depthMask(true); gl.disable(gl.BLEND);
  }
}
