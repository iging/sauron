// @ts-check
/** @fileoverview GLSL for the graph scene. Every surface is procedural. There are no image files. */

export const MAX_WORLDS_GL = 40;
export const MAX_CONTACTS = 6;
/** Same as in guardians.mjs. */
const HOLDS = 12;
/** Data texture width. Divisible by three, because each shard uses three texels. */
export const DATA_WIDTH = 1023;

const HEAD = `#version 300 es
precision highp float;
precision highp int;
precision highp sampler2D;
precision highp sampler2DArrayShadow;
precision highp samplerCube;
`;

const NOISE = `
float hash1(vec3 p){ p=fract(p*.1031); p+=dot(p,p.zyx+31.32); return fract((p.x+p.y)*p.z); }
float noise(vec3 p){
  vec3 i=floor(p), f=fract(p); f=f*f*(3.-2.*f);
  return mix(mix(mix(hash1(i),hash1(i+vec3(1,0,0)),f.x),mix(hash1(i+vec3(0,1,0)),hash1(i+vec3(1,1,0)),f.x),f.y),
             mix(mix(hash1(i+vec3(0,0,1)),hash1(i+vec3(1,0,1)),f.x),mix(hash1(i+vec3(0,1,1)),hash1(i+vec3(1,1,1)),f.x),f.y),f.z);
}
float fbm(vec3 p,int n){ float a=.5,s=0.; for(int i=0;i<n;i++){ s+=a*noise(p); p=p*2.03+17.1; a*=.5; } return s; }
`;

const DATA = `
uniform sampler2D uData;
vec4 shardData(int i,int k){ int t=i*3+k; return texelFetch(uData,ivec2(t%${DATA_WIDTH},t/${DATA_WIDTH}),0); }
vec3 turn(vec4 q,vec3 v){ return v+2.*cross(q.xyz,cross(q.xyz,v)+q.w*v); }
`;

/** Light shared by every solid surface: sun, sky, shadows, and the glow of each contact. */
const LIGHT = `
uniform samplerCube uSky;
uniform sampler2DArrayShadow uShadow;
uniform mat4 uCascade[3];
uniform vec3 uSplit;
uniform vec3 uTexel;
uniform vec3 uSun;
uniform vec3 uEye;
uniform vec3 uForward;
uniform vec4 uWorld[${MAX_WORLDS_GL}];
uniform int uWorldCount;
uniform vec4 uContact[${MAX_CONTACTS}];
uniform float uReach[${MAX_CONTACTS}];
uniform int uContactCount;
uniform vec4 uStar;
const vec3 SUN=vec3(4.5,4.05,3.55);
const vec3 EMBER=vec3(1.,.30,.075);

vec3 skyLight(vec3 n){ return textureLod(uSky,n,6.5).rgb; }

float sunlight(vec3 p,vec3 n){
  float depth=dot(p-uEye,uForward);
  int c=depth<uSplit.x?0:depth<uSplit.y?1:2;
  if(depth>uSplit.z) return 1.;
  vec3 q=(uCascade[c]*vec4(p+n*uTexel[c]*2.2,1.)).xyz*.5+.5;
  float s=0., r=1./float(textureSize(uShadow,0).x);
  for(int x=-1;x<=1;x++) for(int y=-1;y<=1;y++)
    s+=texture(uShadow,vec4(q.xy+vec2(x,y)*r*1.2,float(c),q.z-.0008));
  return s/9.;
}
vec3 contactLight(vec3 p,vec3 n){
  vec3 sum=vec3(0);
  for(int i=0;i<uContactCount;i++){
    vec3 d=uContact[i].xyz-p; float l2=dot(d,d), r=uReach[i];
    float wrap=max(0.,dot(n,d)/sqrt(l2+.01)*.75+.25);
    sum+=EMBER*uContact[i].w*wrap*r*r*2.6/(l2+r*r*.07);
  }
  vec3 s=uStar.xyz-p; float s2=dot(s,s);
  sum+=vec3(1.,.84,.60)*uStar.w*max(0.,dot(n,s)/sqrt(s2+.01)*.85+.15)*230./(s2+40.);
  return sum;
}
vec3 haze(vec3 c,vec3 p){
  float d=length(p-uEye); vec3 v=(p-uEye)/d;
  float f=1.-exp(-d*.0022);
  return mix(c,textureLod(uSky,v,4.).rgb,f);
}
`;

export const FULLSCREEN = `${HEAD}
out vec2 vUv;
void main(){ vec2 p=vec2((gl_VertexID<<1)&2,gl_VertexID&2); vUv=p; gl_Position=vec4(p*2.-1.,0.,1.); }`;

/** Deep space, drawn once into a cube map and used for the background, the reflections, and the ambient light. */
export const SKY_FRAGMENT = `${HEAD}${NOISE}
in vec2 vUv; out vec4 color;
uniform int uFace; uniform vec3 uSun;
/** A spiral galaxy seen at an angle, far behind the worlds. */
vec3 galaxy(vec3 d,vec3 at,float size,float tilt,float phase){
  vec3 u=normalize(cross(at,vec3(.3,1.,.1))), v=cross(at,u); if(dot(d,at)<.5) return vec3(0);
  vec2 q=vec2(dot(d,u),dot(d,v))/size; float c=cos(phase), s=sin(phase); q=mat2(c,s,-s,c)*q; q.y/=tilt;
  float r=length(q); if(r>1.) return vec3(0);
  float a=atan(q.y,q.x), arm=.5+.5*cos(2.*a-7.5*log(r+.06)), grain=fbm(vec3(q*5.,phase),5);
  float disc=exp(-r*3.4)*smoothstep(1.,.55,r), core=exp(-r*r*95.);
  return mix(vec3(.50,.62,.86),vec3(1.,.80,.58),exp(-r*5.))*disc*mix(.12,1.,arm*arm)*(.25+1.3*grain)*.62+vec3(1.,.84,.64)*core*.95;
}
void main(){
  vec2 p=vUv*2.-1.;
  vec3 d=uFace==0?vec3(1,-p.y,-p.x):uFace==1?vec3(-1,-p.y,p.x):uFace==2?vec3(p.x,1,p.y):uFace==3?vec3(p.x,-1,-p.y):uFace==4?vec3(p.x,-p.y,1):vec3(-p.x,-p.y,-1);
  d=normalize(d);
  vec3 warp=vec3(fbm(d*1.9+3.,4),fbm(d*1.9+9.,4),fbm(d*1.9+21.,4))-.5;
  float gas=fbm(d*2.3+warp*2.4,7), fine=fbm(d*8.+warp*4.,6);
  // Our own galaxy crosses the sky as a band, split by dust.
  float off=dot(d,normalize(vec3(-.42,.86,.30)))+warp.x*.16, band=exp(-off*off*17.);
  float lane=smoothstep(.40,.66,fbm(d*5.+warp*3.,6))*exp(-off*off*60.);
  vec3 c=vec3(.0035,.0045,.0075);
  c+=mix(vec3(.034,.041,.058),vec3(.080,.066,.054),fine)*band*(.35+1.1*fine)*(1.-lane*.86);
  // Thin gas: hydrogen red and oxygen blue, both faint.
  float cloud=smoothstep(.50,.78,gas);
  c+=mix(vec3(.020,.034,.052),vec3(.050,.020,.024),smoothstep(.36,.68,fine))*cloud*(.15+fine);
  c+=galaxy(d,normalize(vec3(.17,.12,-.98)),.15,.42,.6)+galaxy(d,normalize(vec3(-.70,.16,-.70)),.12,.55,2.1)+galaxy(d,normalize(vec3(.35,-.42,.84)),.24,.34,1.3);
  float s=max(dot(d,uSun),0.);
  c+=vec3(1.,.90,.78)*(pow(s,2600.)*60.+pow(s,90.)*.34+pow(s,9.)*.045);
  color=vec4(c,1.);
}`;

/** The sky, with stars added at full sharpness, and a red burn around each contact. */
export const BACKDROP_FRAGMENT = `${HEAD}${NOISE}
in vec2 vUv; out vec4 color; uniform samplerCube uSky; uniform mat4 uInverse; uniform vec3 uEye; uniform float uPixelAngle; uniform float uTime;
uniform vec4 uContact[${MAX_CONTACTS}]; uniform float uReach[${MAX_CONTACTS}]; uniform int uContactCount;
vec3 stars(vec3 d,float n,float rare){
  vec3 g=floor(d*n); float h=hash1(g+n); if(h<rare) return vec3(0);
  vec3 at=normalize(g+.3+.4*vec3(hash1(g+3.),hash1(g+5.),hash1(g+7.)));
  float power=pow(hash1(g+11.),9.), size=uPixelAngle*(.70+.7*power), x=length(d-at)/size, heat=hash1(g+17.);
  return mix(vec3(1.,.74,.52),vec3(.66,.79,1.),smoothstep(.15,.7,heat))*exp(-x*x)*(.09+1.9*power);
}
void main(){
  vec4 p=uInverse*vec4(vUv*2.-1.,1.,1.); vec3 d=normalize(p.xyz/p.w-uEye);
  vec3 sky=textureLod(uSky,d,0.).rgb, c=sky+stars(d,34.,.80)+stars(d,90.,.84)*.6+stars(d,210.,.86)*.28;
  float gas=uContactCount>0?fbm(d*4.+vec3(0.,uTime*.012,0.),5):0.;
  for(int i=0;i<uContactCount;i++){
    vec3 to=uContact[i].xyz-uEye; float wide=length(d-normalize(to))/(uReach[i]/length(to));
    c+=vec3(.42,.050,.022)*uContact[i].w*exp(-wide*.85)*pow(smoothstep(.24,.78,gas),1.6)*.62;
  }
  color=vec4(c,1.);
}`;

export const SHARD_VERTEX = `${HEAD}${NOISE}${DATA}
layout(location=0) in vec3 aPosition; layout(location=1) in vec3 aNormal;
layout(location=2) in vec2 aFacade; layout(location=3) in vec2 aMeta; layout(location=4) in vec4 aBlock;
uniform mat4 uView;
/** Middle and radius of each column of sea, and the line it follows with half its length. */
uniform vec4 uSwept[${HOLDS}]; uniform vec4 uSweptAxis[${HOLDS}]; uniform int uSweptCount;
out vec3 vPosition; out vec3 vNormal; out vec3 vUp; out vec2 vFacade; out vec3 vPlate;
flat out int vShard; flat out int vKind; flat out vec4 vState; flat out float vHeight;
void main(){
  vShard=int(aMeta.x+.5); vKind=int(aMeta.y+.5);
  vec4 place=shardData(vShard,0), q=shardData(vShard,1);
  vState=shardData(vShard,2); vHeight=place.w;
  vec3 at=aPosition, facing=aNormal;
  float down=min(vState.w,1.), off=max(0.,vState.w-1.); vec3 swept=vec3(0);
  if(aBlock.w>.5&&down>.001){
    // The tower cracks where it was hit. The part above tilts and falls, and then its floors come apart.
    vec3 h=vec3(hash1(vec3(aMeta.x,aBlock.w,1.)),hash1(vec3(aMeta.x,aBlock.w,5.)),hash1(vec3(aMeta.x,aBlock.w,9.)));
    float luck=hash1(vec3(aMeta.x,3.,3.)), crack=vHeight*(.16+.30*luck), way=fract(vState.z)/.98*6.2832;
    vec3 dir=vec3(cos(way),sin(way),0.);
    if(aBlock.z+(h.x-.5)*vHeight*.30>crack){
      float tilt=1.25*pow(smoothstep(.06,.95,down),1.7), t=tilt*.5; vec3 hinge=dir*.22+vec3(0,0,crack);
      vec4 fall=vec4(cross(vec3(0,0,1),dir)*sin(t),cos(t));
      float apart=smoothstep(.34,1.,down), angle=(apart*(.3+1.5*h.y)+off*(1.+3.*h.z)), s=sin(angle*.5);
      vec4 spin=vec4(normalize(h-.5)*s,cos(angle*.5));
      at=turn(spin,at-aBlock.xyz)*(1.-.10*apart)+aBlock.xyz; facing=turn(spin,facing);
      at=turn(fall,at-hinge)+hinge; facing=turn(fall,facing);
      vec3 push=dir*(.25+.7*h.x)+vec3((h.y-.5)*1.3,(h.z-.5)*1.3,.30+.8*h.y);
      push*=apart*.75+off*2.6*(.5+h.x); at+=push;
      // The water sweeps loose pieces out of its way. Each piece moves as a whole.
      vec3 mid=place.xyz+turn(q,turn(fall,aBlock.xyz-hinge)+hinge+push);
      for(int i=0;i<uSweptCount;i++){
        vec3 to=mid-uSwept[i].xyz, axis=uSweptAxis[i].xyz; float along=dot(to,axis); vec3 side=to-axis*along; float r=length(side);
        swept+=side/(r+.01)*max(0.,uSwept[i].w*(1.12+.35*h.z)-r)*apart*(1.-smoothstep(uSweptAxis[i].w,uSweptAxis[i].w+1.2,abs(along)));
      }
    }else{
      // The stump leans and its walls spread, so it stays jagged.
      float s=sin(down*(.05+.10*h.y)); at=turn(vec4(cross(vec3(0,0,1),normalize(h-.5))*s,sqrt(1.-s*s)),at)+vec3(h.y-.5,h.z-.5,0.)*.07*down;
    }
  }
  vState.w=down;
  vPosition=place.xyz+turn(q,at)+swept; vNormal=turn(q,facing); vUp=turn(q,vec3(0,0,1));
  vFacade=aFacade; vPlate=aPosition; gl_Position=uView*vec4(vPosition,1.);
}`;

export const SHADOW_FRAGMENT = `${HEAD}
void main(){}`;

/** Curtain-wall glass, concrete, and broken rock. */
export const SHARD_FRAGMENT = `${HEAD}${NOISE}${LIGHT}
in vec3 vPosition; in vec3 vNormal; in vec3 vUp; in vec2 vFacade; in vec3 vPlate;
flat in int vShard; flat in int vKind; flat in vec4 vState; flat in float vHeight;
uniform vec3 uTint[${MAX_WORLDS_GL}]; uniform vec4 uAim;
out vec4 color;

/** What a pane mirrors: the sky, or the ground of whichever world the ray meets. */
vec3 mirror(vec3 p,vec3 r){
  vec3 c=textureLod(uSky,r,1.2).rgb; float best=1e9; int hit=-1;
  for(int i=0;i<min(uWorldCount,8);i++){
    vec3 o=p-uWorld[i].xyz; float b=dot(o,r), h=b*b-dot(o,o)+uWorld[i].w*uWorld[i].w;
    if(h>0.){ float t=-b-sqrt(h); if(t>.02&&t<best){ best=t; hit=i; } }
  }
  if(hit>=0){
    vec3 q=p+r*best, n=normalize(q-uWorld[hit].xyz);
    float town=noise(n*uWorld[hit].w*3.2);
    vec3 g=mix(vec3(.05,.053,.057),uTint[hit]*.35,town)*(SUN*max(dot(n,uSun),0.)*.55+skyLight(n)*1.6+contactLight(q,n)*.5);
    c=mix(c,g,exp(-best*.02));
  }
  return c;
}
float glint(vec3 n,vec3 v,float rough){
  vec3 h=normalize(v+uSun); float a=rough*rough, d=dot(n,h); d=d*d*(a*a-1.)+1.;
  return a*a/(3.1416*d*d)*max(dot(n,uSun),0.)*.25;
}
void main(){
  if(uAim.w>0.&&vState.x<1.5){
    // Pieces between the camera and the open file dissolve, so nothing hides it.
    vec3 line=uAim.xyz-uEye, to=vPosition-uEye; float t=dot(to,line)/dot(line,line);
    float clear=(1.-smoothstep(1.6,2.8,length(to-line*t)))*(1.-smoothstep(.78,.92,t));
    if(clear>fract(52.9829*fract(dot(floor(gl_FragCoord.xy),vec2(.06711,.00584))))) discard;
  }
  vec3 n=normalize(vNormal), v=normalize(uEye-vPosition);
  float seed=hash1(vec3(float(vShard)*.71,3.1,7.7));
  int world=int(vState.z);
  float light=sunlight(vPosition,n);
  // Streets between towers see little sky.
  float open=vKind==1?mix(.3,1.,smoothstep(0.,1.1,vFacade.y)):vKind==2?1.:.6;
  bool pane=vKind==1||vKind==2;
  vec3 ambient=(skyLight(n)*1.5+.006)*open, warm=contactLight(vPosition,n);
  vec3 c;
  if(pane){
    vec3 tint=uTint[world];
    vec2 bay=vec2(.105+.05*seed,.088), cell=vFacade/bay, id=floor(cell), f=abs(fract(cell)-.5);
    vec2 w=fwidth(cell); float far=smoothstep(.35,1.1,max(w.x,w.y));
    // Mullions and floor slabs. They fade to their average colour before they could shimmer.
    vec2 bar=smoothstep(vec2(.5-.055,.5-.085)-w,vec2(.5-.055,.5-.085)+w*.5,f);
    float frame=mix(max(bar.x,bar.y),.24,far);
    vec3 key=vec3(id,float(vShard));
    // Real panes never sit perfectly flat, so each one mirrors a slightly different place.
    vec3 bend=(vec3(hash1(key),hash1(key+7.),hash1(key+13.))-.5)*.05*(1.-far);
    vec3 pn=normalize(n+bend), r=reflect(-v,pn);
    float facing=max(dot(pn,v),0.), fresnel=.055+.945*pow(1.-facing,5.);
    float coat=mix(fresnel,1.,.32);
    vec3 glass=mirror(vPosition,r)*mix(tint*3.4,vec3(1.3),fresnel)*coat;
    glass+=SUN*glint(pn,v,.16)*light*(.35+fresnel);
    // Rooms behind the glass. More importers, more lights on.
    float room=hash1(key+vec3(31.,5.,2.)), on=vKind==1?step(1.-vState.y,room)*step(vState.w*1.15,hash1(key+41.)):0.;
    vec3 lamp=mix(vec3(1.,.63,.31),vec3(.80,.88,1.),step(.8,hash1(key+3.)));
    float level=mix(on*(.3+1.1*hash1(key+19.)),vKind==1?vState.y*.62*(1.-vState.w):0.,far);
    glass+=(1.-fresnel)*(tint*.05*(ambient*3.+SUN*light*max(dot(n,uSun),0.)*.25)+lamp*level*.62);
    vec3 metal=vec3(.115,.118,.122)*(SUN*light*max(dot(n,uSun),0.)*.5+ambient*2.+warm*.4);
    c=mix(glass,metal,frame)+tint*warm*.10;
  } else {
    float grain=fbm(vPlate*9.+seed*40.,4);
    vec3 base=vKind==0?mix(vec3(.040,.041,.043),vec3(.095,.092,.088),grain):mix(vec3(.030,.027,.025),vec3(.10,.085,.072),grain);
    { vec3 bump=vec3(noise(vPlate*22.),noise(vPlate*22.+9.),noise(vPlate*22.+17.))-.5; n=normalize(n+bump*(vKind==3?.9:.25)); }
    c=base*(SUN*light*max(dot(n,uSun),0.)+ambient*2.+warm*.9);
    // Torn edges glow when they break, then cool.
    if(vKind==3) c+=EMBER*pow(smoothstep(.40,.72,grain),3.)*vState.w*(1.-.86*vState.w)*4.5;
  }
  float mark=vState.x;
  if(mark<0.) c=mix(vec3(dot(c,vec3(.3,.6,.1))),c,.35)*.20;
  if(mark>1.5){ float edge=pow(1.-max(dot(n,v),0.),2.); c=c*1.7+vec3(1.,.86,.70)*(.035+edge*.35); }
  else if(mark>.5) c=c*1.35+.018;
  color=vec4(haze(c,vPosition),1.);
}`;

/** The rock under the plates. It cracks open and glows around a contact. */
export const CORE_VERTEX = `${HEAD}
uniform mat4 uView; uniform vec4 uWorld[${MAX_WORLDS_GL}]; uniform vec4 uTurn[${MAX_WORLDS_GL}];
out vec3 vPosition; out vec3 vLocal; flat out int vWorld;
const int SLICES=72; const float PI=3.14159265;
void main(){
  int quad=gl_VertexID/6, k=gl_VertexID%6;
  ivec2 o=k==0?ivec2(0,0):k==1||k==3?ivec2(1,0):k==2||k==5?ivec2(0,1):ivec2(1,1);
  float a=float(quad%SLICES+o.x)/float(SLICES)*2.*PI, b=float(quad/SLICES+o.y)/36.*PI;
  vLocal=vec3(cos(a)*sin(b),cos(b),sin(a)*sin(b)); vWorld=gl_InstanceID;
  vec4 q=uTurn[vWorld]; vec3 d=vLocal+2.*cross(q.xyz,cross(q.xyz,vLocal)+q.w*vLocal);
  vPosition=uWorld[vWorld].xyz+d*(uWorld[vWorld].w-.30); gl_Position=uView*vec4(vPosition,1.);
}`;

export const CORE_FRAGMENT = `${HEAD}${NOISE}${LIGHT}
in vec3 vPosition; in vec3 vLocal; flat in int vWorld; out vec4 color; uniform float uFocusWorld; uniform vec4 uAxis[${MAX_CONTACTS}];
void main(){
  vec3 n=normalize(vPosition-uWorld[vWorld].xyz), piece=vec3(0), p=vLocal*uWorld[vWorld].w*1.6;
  float near=9., second=9.; vec3 cell=floor(p);
  for(int x=-1;x<=1;x++) for(int y=-1;y<=1;y++) for(int z=-1;z<=1;z++){
    vec3 g=cell+vec3(x,y,z), o=vec3(hash1(g),hash1(g+31.),hash1(g+77.)); float d=length(g+o-p);
    if(d<near){ second=near; near=d; piece=g; } else second=min(second,d);
  }
  float crack=1.-smoothstep(.0,.13,second-near), grain=fbm(p*3.,4), heat=0.;
  for(int i=0;i<uContactCount;i++) heat+=uContact[i].w*exp(-length(uContact[i].xyz-vPosition)/uReach[i]*2.3);
  // The crust falls away piece by piece as the damage spreads, and the molten inside shows.
  float lost=0., luck=hash1(piece+5.);
  for(int i=0;i<uContactCount;i++) lost=max(lost,uContact[i].w*(1.-smoothstep(uAxis[i].w*.45,uAxis[i].w*1.05+.01,length(uContact[i].xyz-vPosition))));
  if(luck<lost*.80) discard;
  heat=max(heat,lost*.75);
  if(dot(n,uEye-vPosition)<0.){
    float flow=fbm(p*1.3+luck,5);
    color=vec4(haze(mix(vec3(.10,.012,.004),vec3(2.2,.72,.16),pow(smoothstep(.30,.72,flow),2.))*(.35+lost),vPosition),1.); return;
  }
  vec3 base=mix(vec3(.028,.026,.025),vec3(.09,.078,.068),grain);
  vec3 c=base*(SUN*max(dot(n,uSun),0.)*sunlight(vPosition,n)+skyLight(n)+contactLight(vPosition,n)*.8);
  c+=mix(EMBER,vec3(1.,.72,.34),clamp(heat*1.4-.3,0.,1.))*crack*heat*9.*(.4+grain);
  if(uFocusWorld>=0.&&float(vWorld)!=uFocusWorld) c*=.2;
  color=vec4(haze(c,vPosition),1.);
}`;

/** Air around each world. Sunlight scatters in it, it thins out with height, and it burns where two airs meet. */
export const AIR_VERTEX = CORE_VERTEX.replace("uWorld[vWorld].w-.30", "uWorld[vWorld].w+3.25");
export const AIR_FRAGMENT = `${HEAD}${NOISE}
in vec3 vPosition; in vec3 vLocal; flat in int vWorld; out vec4 color;
uniform vec4 uWorld[${MAX_WORLDS_GL}]; uniform vec4 uTurn[${MAX_WORLDS_GL}]; uniform vec3 uTint[${MAX_WORLDS_GL}]; uniform int uWorldCount;
uniform sampler2D uDepth; uniform vec2 uRange; uniform vec3 uForward;
uniform vec3 uEye; uniform vec3 uSun; uniform float uTime; uniform float uFocusWorld; uniform float uQuiet; uniform float uShield;
const float TOP=3., THIN=.86; const int STEPS=12;
/** Where a ray enters and leaves a sphere. */
vec2 cross_(vec3 o,vec3 d,float r){ float b=dot(o,d), h=b*b-dot(o,o)+r*r; return h<0.?vec2(1e9,-1e9):vec2(-b-sqrt(h),-b+sqrt(h)); }
/** Curtains of light in an oval around each magnetic pole, green below and red above. A shield draws the oval to the contact. */
vec3 aurora(vec3 p,float r,float stir,vec3 to,float bent){
  float h=length(p)-r; vec3 n=p/length(p); vec4 q=uTurn[vWorld];
  vec3 pole=vec3(0,1,0); pole+=2.*cross(q.xyz,cross(q.xyz,pole)+q.w*pole);
  vec3 axis=normalize(mix(dot(pole,to)<0.?-pole:pole,to,bent)+1e-4), u=normalize(cross(axis,vec3(.31,.2,.93))), v=cross(axis,u);
  float level=dot(n,axis), turn=atan(dot(n,v),dot(n,u)), wave=noise(vec3(cos(turn)*2.2,sin(turn)*2.2,uTime*.03+float(vWorld)*9.));
  float off=(acos(clamp(mix(abs(level),level,step(.02,bent)),-1.,1.))-.40-.16*bent-.22*(wave-.5)-stir*.10)/(.035+.04*stir);
  float rays=noise(vec3(cos(turn)*26.,sin(turn)*26.,uTime*.10));
  float tall=smoothstep(1.05,1.25,h)*exp(-max(0.,h-1.25)*2.6);
  return mix(vec3(.10,1.,.42),vec3(.85,.10,.30),smoothstep(1.35,2.1,h))*exp(-off*off)*tall*(.15+rays*rays*1.6);
}
void main(){
  vec3 c=uWorld[vWorld].xyz, o=uEye-c, d=normalize(vPosition-uEye); float r=uWorld[vWorld].w;
  // Only the far side is drawn, so this also works from inside the air.
  if(dot(vPosition-c,d)<0.) discard;
  vec2 air=cross_(o,d,r+TOP); if(air.y<0.) discard;
  float z=texelFetch(uDepth,ivec2(gl_FragCoord.xy*2.),0).r*2.-1.;
  float solid=z>.99999?1e9:2.*uRange.x*uRange.y/(uRange.y+uRange.x-z*(uRange.y-uRange.x))/dot(d,uForward);
  float from=max(air.x,0.), to=min(air.y,solid); if(to<=from) discard;
  // Worlds whose air reaches into this one.
  int near[3]=int[3](-1,-1,-1), count=0;
  for(int i=0;i<uWorldCount&&count<3;i++) if(i!=vWorld&&length(uWorld[i].xyz-c)<r+uWorld[i].w+TOP*2.+3.){ near[count]=i; count++; }
  float stir=0., bent=count>0?uShield:0.; vec3 to_=vec3(0,1,0);
  for(int k=0;k<count;k++) stir=max(stir,1.-smoothstep(0.,TOP*2.,length(uWorld[near[k]].xyz-c)-r-uWorld[near[k]].w));
  // Blue scatters most. That gives a blue day, and an orange line where the sun is low.
  vec3 scatter=mix(vec3(.105,.245,.60),normalize(uTint[vWorld]+.02)*.62,.16);
  float span=(to-from)/float(STEPS), jitter=fract(52.9829*fract(dot(gl_FragCoord.xy,vec2(.06711,.00584))));
  float s=dot(d,uSun), ray=.75*(1.+s*s), dusty=.10*pow(max(s,0.),10.)*3.;
  vec3 sum=vec3(0), passed=vec3(1);
  for(int i=0;i<STEPS;i++){
    vec3 p=o+d*(from+span*(float(i)+jitter)), up=normalize(p); float h=max(0.,length(p)-r);
    float dense=exp(-h/THIN)*(1.-smoothstep(TOP*.7,TOP,h)), low=dot(up,uSun);
    // Length of air the sunlight crossed. It grows quickly near sunset, and the ground blocks it at night.
    float path=dense/(max(low,0.)+.10+.10*sqrt(h)), day=smoothstep(-.10-.30*sqrt(h/r),.10,low);
    vec3 sun=exp(-scatter*path*1.9)*day;
    vec3 here=scatter*dense*span*.29;
    sum+=passed*here*sun*(ray+dusty)*vec3(4.6,4.3,3.9)*.62;
    float best=-2.; for(int k=0;k<count;k++){ vec3 way=normalize(uWorld[near[k]].xyz-c); float m=dot(up,way); if(m>best){ best=m; to_=way; } }
    if((day<.98||bent>.02)&&h>1.05&&abs(low)<1.) sum+=passed*aurora(p,r,stir,to_,bent)*span*(1.-.93*day*(1.-.7*bent))*(.10+.22*stir+.55*bent);
    for(int k=0;k<count;k++){
      vec4 other=uWorld[near[k]]; float g=length(p+c-other.xyz)-other.w;
      if(g>TOP||abs(h-max(g,0.))>2.6) continue;
      // Two airs squeeze each other into a thin, burning sheet.
      float torn=(fbm((p+c)*1.25+vec3(0.,uTime*.05,0.),4)-.5)*2.6, sheet=(h-max(g,0.)+torn)/.38;
      float press=(1.-smoothstep(TOP*.55,TOP,h))*(1.-smoothstep(TOP*.55,TOP,g));
      sum+=passed*(vec3(1.,.15,.030)*exp(-abs(sheet)*.60)*.42+vec3(1.,.44,.13)*exp(-sheet*sheet*3.)*1.25)*press*span*.55*(1.-.78*uShield);
    }
    passed*=exp(-here*.85);
  }
  // Airglow: a faint thin line high above the ground, seen best edge-on at night.
  float glow=r+2.15, b2=dot(o,o)-dot(o,d)*dot(o,d);
  if(b2<glow*glow){
    float t=-dot(o,d)+sqrt(glow*glow-b2), t0=2.*-dot(o,d)-t, line=.07/sqrt(1.-b2/(glow*glow)+.035);
    vec3 q=normalize(o+d*max(0.,-dot(o,d))); float dark=1.-smoothstep(-.35,.25,dot(q,uSun));
    sum+=mix(vec3(.10,.16,.10),vec3(.17,.34,.19),dark)*line*(.02+.075*dark)*(step(0.,t0)*step(t0,solid)+step(t,solid));
  }
  float show=uQuiet*(uFocusWorld>=0.&&float(vWorld)!=uFocusWorld?.3:1.);
  color=vec4(sum*show,(1.-dot(passed,vec3(.3333)))*show);
}`;

/** Broken glass and rock thrown out of each contact. */
export const DEBRIS_VERTEX = `${HEAD}${NOISE}
uniform mat4 uView; uniform float uTime; uniform vec4 uContact[${MAX_CONTACTS}]; uniform vec4 uAxis[${MAX_CONTACTS}]; uniform float uReach[${MAX_CONTACTS}];
uniform int uPerContact;
out vec3 vPosition; flat out float vGlass;
void main(){
  int c=gl_InstanceID/uPerContact; float i=float(gl_InstanceID);
  vec3 h=vec3(hash1(vec3(i,1.3,2.)),hash1(vec3(i,7.1,5.)),hash1(vec3(i,3.7,9.)));
  float life=fract(uTime*(.006+.012*h.x)+h.y);
  vec3 axis=uAxis[c].xyz, u=normalize(cross(axis,abs(axis.y)>.9?vec3(1,0,0):vec3(0,1,0))), w=cross(axis,u);
  // Loose pieces are swept around the line between the two worlds.
  float a=h.z*6.2832+uTime*(.10+.16*h.x), r=uReach[c]*(.35+1.55*sqrt(life));
  vec3 at=uContact[c].xyz+(u*cos(a)+w*sin(a))*r+axis*(h.x-.5)*uReach[c]*(.25+1.2*life);
  int f=gl_VertexID/3, k=gl_VertexID%3;
  vec3 s=vec3((f&1)==0?1.:-1.,(f&2)==0?1.:-1.,(f&4)==0?1.:-1.);
  vec3 p=k==0?vec3(s.x,0,0):k==1?vec3(0,s.y*(.4+h.z),0):vec3(0,0,s.z*(.25+.5*h.x));
  float t=uTime*(.08+.3*h.y)+h.x*40., cs=cos(t), sn=sin(t); p.xy=mat2(cs,sn,-sn,cs)*p.xy; p.yz=mat2(cs,-sn,sn,cs)*p.yz;
  float size=(.02+.13*pow(h.z,5.))*smoothstep(0.,.08,life)*(1.-smoothstep(.7,1.,life))*smoothstep(0.,.3,uContact[c].w);
  vPosition=at+p*size; vGlass=step(.45,h.y); gl_Position=uView*vec4(vPosition,1.);
}`;

export const DEBRIS_FRAGMENT = `${HEAD}${LIGHT}
in vec3 vPosition; flat in float vGlass; out vec4 color;
void main(){
  vec3 n=normalize(cross(dFdx(vPosition),dFdy(vPosition))), v=normalize(uEye-vPosition);
  float f=.06+.94*pow(1.-max(dot(n,v),0.),5.);
  vec3 lit=SUN*max(dot(n,uSun),0.)*.8+skyLight(n)*2.+contactLight(vPosition,n);
  vec3 c=mix(vec3(.09,.08,.072)*lit,textureLod(uSky,reflect(-v,n),2.).rgb*(.25+f)+contactLight(vPosition,n)*.12,vGlass);
  color=vec4(haze(c,vPosition),1.);
}`;

/** Dust lit from inside by the contact. */
export const DUST_VERTEX = `${HEAD}${NOISE}
uniform mat4 uView; uniform float uTime; uniform vec3 uRight; uniform vec3 uUp; uniform int uPerContact;
uniform vec4 uContact[${MAX_CONTACTS}]; uniform vec4 uAxis[${MAX_CONTACTS}]; uniform float uReach[${MAX_CONTACTS}]; uniform float uGap[${MAX_CONTACTS}];
out vec2 vPuff; flat out float vLife; flat out float vSeed; flat out float vHeat;
void main(){
  int c=gl_InstanceID/uPerContact; float i=float(gl_InstanceID);
  vec3 h=vec3(hash1(vec3(i,11.3,2.)),hash1(vec3(i,4.1,8.)),hash1(vec3(i,9.7,1.)));
  vLife=fract(uTime*(.011+.008*h.x)+h.y); vSeed=h.z*90.; vHeat=uContact[c].w;
  vec3 axis=uAxis[c].xyz, u=normalize(cross(axis,abs(axis.y)>.9?vec3(1,0,0):vec3(0,1,0))), w=cross(axis,u);
  float a=h.z*6.2832, r=uReach[c]*(.1+1.05*vLife);
  vec3 at=uContact[c].xyz+(u*cos(a)+w*sin(a))*r+axis*((h.x-.5)*uReach[c]*.35+(h.x<.5?-1.:1.)*uGap[c]);
  vPuff=vec2(gl_VertexID&1,gl_VertexID>>1)*2.-1.;
  float size=uReach[c]*(.42+.75*vLife);
  gl_Position=uView*vec4(at+(uRight*vPuff.x+uUp*vPuff.y)*size,1.);
}`;

export const DUST_FRAGMENT = `${HEAD}${NOISE}
in vec2 vPuff; flat in float vLife; flat in float vSeed; flat in float vHeat; out vec4 color; uniform float uTime;
void main(){
  float d=length(vPuff); if(d>1.) discard;
  float n=fbm(vec3(vPuff*1.7,vSeed+uTime*.05),5);
  float a=smoothstep(1.,.15,d)*smoothstep(.30,.72,n)*smoothstep(0.,.18,vLife)*(1.-smoothstep(.5,1.,vLife))*vHeat*.62;
  float hot=pow(1.-vLife,3.);
  vec3 c=mix(vec3(.060,.050,.044),vec3(.95,.27,.065),hot*.75)+vec3(1.,.62,.26)*pow(hot,3.)*smoothstep(.5,.8,n)*1.6;
  color=vec4(c*a,a);
}`;

/** The guardians: faceless figures of ceramic, coral, ash, and obsidian, drawn by stepping along each ray until it meets the body. */
export const FIGURE_VERTEX = `${HEAD}
uniform mat4 uView; uniform vec4 uGuard[4]; uniform float uPower[4]; uniform vec3 uRight; uniform vec3 uUp;
out vec3 vPosition; flat out int vWho;
void main(){
  vWho=gl_InstanceID; vec2 p=vec2(gl_VertexID&1,gl_VertexID>>1)*2.-1.;
  vPosition=uGuard[vWho].xyz+(uRight*p.x+uUp*p.y)*uGuard[vWho].w*.78;
  gl_Position=uPower[vWho]<=.01?vec4(2.,2.,2.,1.):uView*vec4(vPosition,1.);
}`;

export const FIGURE_FRAGMENT = `${HEAD}${NOISE}${LIGHT}
in vec3 vPosition; flat in int vWho; out vec4 color;
uniform mat4 uView; uniform vec4 uGuard[4]; uniform vec3 uSide[4]; uniform vec3 uFront[4]; uniform vec3 uPose[4]; uniform float uForce[4]; uniform float uTime;
uniform sampler2D uDepth; uniform float uMoving;
int part;
float limb(vec3 p,vec3 a,vec3 b,float ra,float rb){ vec3 q=p-a, e=b-a; float h=clamp(dot(q,e)/dot(e,e),0.,1.); return length(q-e*h)-mix(ra,rb,h); }
float ball(vec3 p,vec3 r){ float k=length(p/r); return k*(k-1.)/length(p/(r*r)); }
float blend(float a,float b,float k){ float h=max(k-abs(a-b),0.)/k; return min(a,b)-h*h*k*.25; }
/** Distance to the body, which is one unit tall and stands around the origin. It is nine heads tall. */
float body(vec3 p){
  float who=float(vWho), breath=sin(uTime*1.1+who)*.003;
  vec3 m=vec3(abs(p.x),p.y,p.z); float side=sign(p.x);
  // Ribs, waist, hips, chest, and shoulders.
  float d=ball(p-vec3(0,.195,0),vec3(.094,.105,.062+breath));
  d=blend(d,ball(p-vec3(0,.085,.002),vec3(.064,.085,.047)),.045);
  d=blend(d,ball(p-vec3(0,.005,-.002),vec3(.076,.052,.054)),.040);
  d=blend(d,ball(m-vec3(.040,.215,.046),vec3(.046,.034,.024)),.018);
  d=blend(d,limb(m,vec3(.018,.300,-.012),vec3(.105,.262,-.006),.024,.030),.030);
  d=blend(d,length(m-vec3(.124,.244,-.002))-.041,.022);
  d=blend(d,limb(p,vec3(0,.28,-.006),vec3(0,.345,.004),.030,.026),.022);
  // Arms: low at rest, back in flight, or at work. Metal lifts both, wind throws, the sea raises, light opens wide.
  float fly=uPose[vWho].x, brake=uPose[vWho].y, work=uPose[vWho].z*(1.-fly), lift=side*(who==1.?.05:who==2.?-.07:.02);
  vec3 elbow=mix(vec3(.172,.130,.012),vec3(.146,.105,-.050),fly), hand=mix(vec3(.190,.012,.072),vec3(.128,-.030,-.072),fly);
  elbow=mix(elbow,vWho==0?vec3(.205,.300,.050):vWho==1?vec3(.200,.150+lift,.100):vWho==2?vec3(.185,.185+lift,.115):vec3(.245,.232,.006),work);
  hand=mix(hand,vWho==0?vec3(.225,.440,.105):vWho==1?vec3(.205,.275+lift,.215):vWho==2?vec3(.150,.255+lift*1.6,.255):vec3(.372,.246,.034),work);
  elbow+=vec3(.05,.02,-.02)*brake; hand+=vec3(.09,.06,.02)*brake;
  vec3 fore=normalize(hand-elbow);
  float arm=limb(m,vec3(.128,.236,0),elbow,.034,.026);
  arm=blend(arm,ball(m-mix(vec3(.128,.236,0),elbow,.45),vec3(.034)),.02);
  arm=blend(arm,limb(m,elbow,hand,.027,.017),.012);
  float palm=blend(length(m-hand-fore*.016)-.020,limb(m,hand+fore*.020,hand+fore*.052,.013,.008),.012);
  d=blend(d,blend(arm,palm,.008),.020);
  // Legs: one knee bent at rest, straight in flight, and forward to brake.
  float bend=mix(side>0.?1.:.30,.04,fly);
  vec3 hip=vec3(.043,-.015,0), knee=vec3(mix(.050,.036,fly),-.225,.060*bend+.085*brake), foot=vec3(mix(.044,.026,fly),-.425+.05*bend+.03*brake,-.060*bend-.012+.135*brake);
  float leg=limb(m,hip,knee,.055,.036);
  leg=blend(leg,limb(m,knee,foot,.035,.020),.018);
  leg=blend(leg,ball(m-mix(knee,foot,.30)-vec3(.003,0,-.012),vec3(.030,.062,.030)),.020);
  leg=blend(leg,limb(m,foot,foot+vec3(.004,-.044,.030),.021,.013),.015);
  d=blend(d,leg,.028);
  // A smooth mask with no face, and a crest that differs for each: a crescent, a fin, a spindle, or two swept vanes.
  float head=blend(ball(p-vec3(0,.405,0),vec3(.039,.048,.047)),ball(p-vec3(0,.372,.014),vec3(.027,.028,.028)),.020);
  float hair=vWho==0?limb(m,vec3(.034,.425,-.012),vec3(.082,.500,-.030),.013,.003):vWho==1?limb(p,vec3(0,.440,.006),vec3(0,.455,-.115),.016,.004)
    :vWho==2?limb(p,vec3(0,.440,-.004),vec3(0,.555,-.030),.014,.003):limb(m,vec3(.030,.418,-.006),vec3(.070,.432,-.105),.013,.003);
  float skin=min(head,palm); d=min(d,skin);
  part=skin<d+.0025?1:(m.y<-.27||(m.x>.15&&length(m-mix(elbow,hand,.55))<.055))?3:0;
  if(hair<d){ d=hair; part=4; }
  // Cloth that moves with the pressure from the work.
  {
    // Two or four narrow ribbons that part from each other, never one sheet.
    bool four=vWho==1||vWho==3; float drop=clamp(.27-p.y,0.,.78), apart=(four?.030:.052)+(four?.10:.17)*drop*(1.-.5*fly)*(1.+.5*brake);
    float lane=abs(m.x-apart); if(four) lane=min(lane,abs(m.x-apart*2.1)); float wide=.017*(1.-.75*drop);
    // It streams straight back at speed, and flares when its wearer brakes.
    float back=mix(.30,.07,fly)+.55*brake, beat=uTime*(1.7+7.*fly);
    float wave=sin(drop*8.-beat+p.x*6.)*.05*drop+sin(drop*17.-beat*1.6+p.x*15.)*.016*drop+sin(p.x*36.+sin(drop*6.-uTime)*1.6)*.010*smoothstep(.02,.4,drop);
    vec3 q=vec3(max(lane-wide,0.),max(p.y-.27,0.)+max(-(four?.40:.50)+.05*sin(p.x*23.+uTime)-p.y,0.),p.z+.066+drop*back+wave);
    float cloth=(length(q)-.006)*.45; if(cloth<d){ d=cloth; part=2; }
  }
  return d;
}
void main(){
  vec4 g=uGuard[vWho]; vec3 x=uSide[vWho], z=uFront[vWho], y=normalize(cross(z,x)); mat3 to=mat3(x,y,z);
  vec3 ro=(uEye-g.xyz)*to/g.w, rd=normalize(vPosition-uEye)*to;
  float b=dot(ro,rd), h=b*b-dot(ro,ro)+.62; if(h<0.) discard;
  float s=max(0.,-b-sqrt(h)), end=-b+sqrt(h), d=1.;
  for(int i=0;i<72;i++){ d=body(ro+rd*s); if(d<.0012||s>end) break; s+=d*.9; }
  if(d>.004) discard;
  vec3 p=ro+rd*s; body(p); int kind=part; vec2 e=vec2(.0016,0);
  vec3 n=normalize(vec3(body(p+e.xyy)-body(p-e.xyy),body(p+e.yxy)-body(p-e.yxy),body(p+e.yyx)-body(p-e.yyx)));
  float crease=clamp(body(p+n*.035)/.035,.25,1.);
  n=to*n; vec3 at=g.xyz+to*p*g.w, v=normalize(uEye-at);
  vec3 suit=vWho==0?vec3(.34,.35,.36):vWho==1?vec3(.30,.105,.080):vWho==2?vec3(.105,.095,.130):vec3(.014,.013,.020);
  vec3 trim=vWho==0?vec3(.030,.075,.24):vWho==1?vec3(.42,.36,.31):vWho==2?vec3(.36,.30,.50):vec3(.13,.050,.055);
  vec3 ribbon=vWho==0?vec3(.030,.070,.21):vWho==1?vec3(.33,.20,.17):vWho==2?vec3(.19,.15,.30):vec3(.26,.12,.14);
  vec3 glow=vWho==0?vec3(.45,.62,1.):vWho==1?vec3(.16,.42,.95):vWho==2?vec3(.72,.55,1.):vec3(1.,.74,.62);
  vec3 base=kind==1?mix(suit,trim,vWho==3?.1:.35):kind==2?ribbon:kind==3||kind==4?trim:suit;
  // Plates with inlaid joints, slanted a different way on each guardian.
  if(kind==0){
    float slant=p.y+(vWho==0?abs(p.x):vWho==1?-abs(p.x):vWho==2?p.x:-p.x)*.8, joint=smoothstep(.05,.02,abs(fract(slant*11.)-.5));
    base=mix(base,trim,joint*.8); base*=.82+.36*noise(p*vec3(120.,60.,120.));
  }
  float wet=vWho==1&&kind!=4?1.:0., gloss=kind==1?16.:kind==2?9.:mix(38.,80.,wet), spec=kind==1?.10:kind==2?.008:mix(.12,.45,wet);
  vec3 h2=normalize(v+uSun); float sunny=max(dot(n,uSun),0.), rim=pow(1.-max(dot(n,v),0.),3.);
  vec3 c=base*(SUN*mix(sunny,pow(sunny*.75+.25,1.4),kind==1?.6:0.)+(skyLight(n)*3.+contactLight(at,n)*1.1)*crease)*mix(.6,1.,crease)+SUN*pow(max(dot(n,h2),0.),gloss)*spec;
  if(kind!=1&&kind!=2) c+=textureLod(uSky,reflect(-v,n),3.5).rgb*(.05+.6*rim)*.8;
  c+=glow*uForce[vWho]*(rim*(kind==2?.03:.22)+smoothstep(.16,.32,p.z)*.30);
  if(vWho==3){
    // Light comes from inside: first one upright slit in the mask and the joints, then all of it.
    float lit=uStar.w, eyes=kind==1?smoothstep(.006,.002,abs(p.x))*smoothstep(.040,.028,abs(p.y-.400))*step(0.,p.z):0.;
    c+=glow*(eyes*(2.+4.*lit)+(kind==3?.5:0.)*lit+rim*lit*.8+lit*lit*(.05+.12*fbm(p*16.+vec3(0.,-uTime*.6,0.),3)));
  }
  vec4 q=uView*vec4(at,1.); gl_FragDepth=q.z/q.w*.5+.5;
  // In flight they are drawn apart from the scene, so check here what stands in front.
  if(uMoving>.5&&texelFetch(uDepth,ivec2(gl_FragCoord.xy),0).r<gl_FragDepth) discard;
  color=vec4(haze(c,at),1.);
}`;

/** The gap of each collision: its middle, the line between the two worlds, and their sizes. All the work happens inside it. */
const GAPS = `
uniform vec4 uHold[${HOLDS}]; uniform vec4 uHoldAxis[${HOLDS}]; uniform vec2 uHoldSize[${HOLDS}]; uniform int uHoldCount;
/** Rings thrown, grown, and changed, and how far the shield has failed. */
uniform vec4 uStage;
/** Radius of the rings now and at full size, how far the sea has risen, and how far everything has turned. */
uniform vec4 uRing;
void sides(vec3 a,out vec3 u,out vec3 v){ u=normalize(cross(a,abs(a.y)>.9?vec3(1,0,0):vec3(0,1,0))); v=cross(a,u); }
/** How far the sea has crossed each gap, and the gap that its guardian works on. */
uniform float uSea[${HOLDS}]; uniform int uTide;
/** Radius of a full hoop in this gap. The sea is narrower, so it passes through without touching the glass. */
float hoop(int k){ return min(uHoldAxis[k].w*.62,min(uHoldSize[k].x,uHoldSize[k].y)*.85); }
float room(int k){ return hoop(k)*.72; }
/** The column of sea at m, from -1 on one world to 1 on the other: radius, and place along the line. */
vec2 column(int k,float m){
  float r=room(k)*mix(.50,.98,pow(abs(m),2.2))*(1.-.35*uStage.w), ground=m<0.?uHoldSize[k].x:uHoldSize[k].y;
  return vec2(r,m*(uHoldAxis[k].w*.5+pow(m,4.)*(r*r/(2.*ground)+.10)));
}
`;

/** What each guardian does: feed the gap from the ionosphere, raise the sea, throw the rings, or push with light. */
export const POWER_VERTEX = `${HEAD}${NOISE}${GAPS}
uniform mat4 uView; uniform vec2 uPixel; uniform float uTime; uniform int uPer; uniform int uSegments;
uniform vec4 uGuard[4]; uniform vec3 uSide[4]; uniform vec3 uFront[4]; uniform float uForce[4]; uniform vec4 uTrail[4]; uniform vec3 uPose[4];
uniform float uShield; uniform float uPush; uniform vec4 uWorld[${MAX_WORLDS_GL}]; uniform int uWorldCount;
out float vAlong; out float vSide; flat out vec4 vInk; flat out int vWho; flat out float vSeed;
vec3 h; int who, held; float slot;
vec3 path(float t){
  vec4 g=uGuard[who]; vec3 x=uSide[who], z=uFront[who], y=normalize(cross(z,x)); float a=h.z*6.2832, odd=mod(slot,2.)*2.-1.;
  // A thin trail in flight. From far away it is all that shows.
  if(slot<1.) return g.xyz-uTrail[who].xyz*t;
  if(who==3){
    // Light lands on the near side of every world, not only two of them.
    int k=int(slot)%max(1,uWorldCount); vec4 w=uWorld[k];
    vec3 palm=g.xyz+(x*odd*.37+y*.25+z*.03)*g.w, near=normalize(normalize(g.xyz-w.xyz)+(h-.5)*1.5);
    return mix(palm,w.xyz+near*(w.w+.6),t)+(h.zxy-.5)*sin(t*3.1416)*g.w*.7;
  }
  vec3 at=uHold[held].xyz, axis=uHoldAxis[held].xyz, u, v; sides(axis,u,v); float wide=room(held), half_=uHoldAxis[held].w*.5;
  if(who==0){
    vec3 hand=g.xyz+(x*odd*.225+y*.44+z*.105)*g.w;
    if(slot<float(uPer)*.12){ vec3 e=at+(u*cos(a)+v*sin(a))*wide; return mix(hand,e,t)+y*sin(t*3.1416)*length(e-hand)*(.05+.16*h.x)*odd; }
    bool first=mod(floor(slot/float(max(1,uHoldCount))),2.)<.5; float r=first?uHoldSize[held].x:uHoldSize[held].y, way=first?1.:-1.;
    vec3 c=at-axis*way*(r+half_), rim=normalize(axis*way+(u*cos(a)+v*sin(a))*(.18+.34*h.x));
    // It starts as aurora near a pole, slides over the ground to the side that faces the gap, and bridges the air of both worlds as a curtain outside the hoops.
    vec3 pole=normalize(vec3(0,h.y<.5?-1.:1.,0)+(h-.5)*.8);
    float slid=smoothstep(.10,.75,uShield), pours=smoothstep(.45,1.,uShield), s=t*pours;
    vec3 start=c+normalize(mix(pole,rim,slid)+vec3(1e-4,2e-4,0.))*(r+1.25+.7*h.x);
    vec3 drift=normalize(cross(start-c,axis)+vec3(1e-4))*(t-.5)*2.2*(1.-pours);
    float turn=a+s*(1.6+1.8*h.y)-uRing.w*.6, m=mix(-way,way*(.70+.30*h.y),s), r2=mix(length(cross(start-at,axis)),hoop(held)*(1.14+.55*m*m+.16*h.x),smoothstep(0.,.35,s));
    vec3 flow=at+axis*mix(dot(start-at,axis),m*half_,s)+(u*cos(turn)+v*sin(turn))*r2;
    return mix(start+drift,flow,smoothstep(0.,.12,s));
  }
  if(who==1){
    // Spray that turns with the column. A few streams still rise from the hands.
    if(slot<float(uPer)*.14){ vec2 c=column(held,held==0&&uSea[0]>.5?1.:-1.); vec3 hand=g.xyz+(x*odd*.205+y*.275+z*.215)*g.w, e=at+axis*c.y+(u*cos(a)+v*sin(a))*c.x; return mix(hand,e,t)+y*sin(t*3.1416)*length(e-hand)*.14*odd; }
    float m=mix(-1.,uSea[held]*2.-1.,clamp(h.x+(t-.5)*(.12+.2*h.y),0.,1.)); vec2 c=column(held,m);
    float turn=a+t*1.9-uRing.w*(1.2-.4*abs(m)); return at+axis*c.y+(u*cos(turn)+v*sin(turn))*c.x*(1.04+.22*h.z);
  }
  vec3 hand=g.xyz+(x*odd*.15+y*.255+z*.255)*g.w, e=at+axis*(h.x-.5)*half_+(u*cos(a)+v*sin(a))*uRing.x*hoop(held)/uRing.y;
  return mix(hand,e,t)+y*sin(t*3.1416)*length(e-hand)*.10*odd;
}
void main(){
  int i=gl_InstanceID%uPer; who=gl_InstanceID/uPer; slot=float(i); vWho=who; held=i%max(1,uHoldCount);
  h=vec3(hash1(vec3(slot,float(who),2.)),hash1(vec3(slot,float(who),5.)),hash1(vec3(slot,float(who),8.))); vSeed=h.y;
  float force=uForce[who], alpha=force, width=1.1; vec3 ink=vec3(.55,.68,1.); if(who<3&&uHoldCount==0) alpha=0.;
  if(slot<1.){ ink=who==0?vec3(.55,.70,1.):who==1?vec3(.25,.55,1.):who==2?vec3(.74,.60,1.):vec3(1.6,1.18,1.); alpha=uTrail[who].w*(who==3?1.:.55); width=who==3?2.2:1.3; }
  else if(who==0&&slot<float(uPer)*.12) alpha*=.16*smoothstep(.2,.6,uShield);
  else if(who==0){ held=(i/2)%max(1,uHoldCount); alpha=smoothstep(.02,.25,uShield)*.34; width=1.2+2.*h.y; ink=mix(vec3(.16,1.,.50),vec3(.58,.32,1.),smoothstep(.45,.9,h.x)); }
  else if(who==1){ if(slot<float(uPer)*.14) held=uTide; ink=mix(vec3(.015,.11,.42),vec3(.28,.48,.85),h.x*h.x); width=1.2+2.6*h.y; alpha=smoothstep(0.,.1,uSea[held])*(slot<float(uPer)*.14?.30*force:.34)*(1.-.6*uStage.w); }
  else if(who==2){ ink=vec3(.70,.52,1.); alpha*=slot<24.?.34*smoothstep(0.,.2,uStage.x)*(1.-uStage.z):0.; width=1.; }
  else { ink=mix(vec3(1.4,.90,.38),vec3(1.9,1.7,1.25),h.x); width=1.+5.*h.y*h.y; alpha*=.26*uPush; }
  vInk=vec4(ink,alpha); float t=float(gl_VertexID/2)/float(uSegments); vAlong=slot<1.?.06+t*.94:t; vSide=float(gl_VertexID%2)*2.-1.;
  if(alpha<=.003){ gl_Position=vec4(2.,2.,2.,1.); return; }
  vec4 p=uView*vec4(path(t),1.), q=uView*vec4(path(t+.01),1.);
  vec2 d=normalize((q.xy/q.w-p.xy/p.w)/uPixel+1e-6);
  p.xy+=vec2(-d.y,d.x)*vSide*width*uPixel*p.w; gl_Position=p;
}`;

/** Hoops of cold glass in every gap, each in three separate arcs. They unfold in front of the wind guardian, tumble, grow until they span the gap, and close into a standing globe around the water, one inside the other. */
export const RING_VERTEX = `${HEAD}${NOISE}${GAPS}
uniform mat4 uView; uniform float uTime; uniform vec4 uGuard[4]; uniform vec3 uSide[4]; uniform vec3 uFront[4]; uniform int uHoops;
out vec3 vPosition; out vec3 vNormal; out vec2 vUv; flat out float vRing;
const int AROUND=128, SIDES=8;
void main(){
  int k=gl_InstanceID/uHoops, j=gl_InstanceID%uHoops, quad=gl_VertexID/6, corner=gl_VertexID%6;
  int a=quad/SIDES+(corner==1||corner==2||corner==4?1:0), b=quad%SIDES+(corner==2||corner==4||corner==5?1:0);
  float turn=float(a)/float(AROUND)*6.2832, around=float(b)/float(SIDES)*6.2832, n=float(j)-float(uHoops-1)*.5, big=hoop(k)/uRing.y; vRing=float(j); vUv=vec2(turn,around);
  float out_=clamp(uStage.x*1.9-float(j)*.1,0.,1.); if(out_<=0.||uHoldCount==0){ gl_Position=vec4(2.,2.,2.,1.); return; }
  float e=smoothstep(0.,1.,out_), grown=smoothstep(0.,1.,uStage.y), locked=smoothstep(0.,.8,uStage.z);
  vec3 h=vec3(hash1(vec3(n,1.,2.)),hash1(vec3(n,4.,6.)),hash1(vec3(n,9.,3.))), axis=uHoldAxis[k].xyz, u, v; sides(axis,u,v); float space=uHoldAxis[k].w;
  // First scattered across the gap, then on their seats along the line between the two worlds.
  float spot=float(j)*2.4; vec3 loose=uHold[k].xyz+axis*(h.x-.5)*space*.5+(u*cos(spot)+v*sin(spot))*hoop(k)*(.3+.7*h.y), seat=uHold[k].xyz;
  vec3 place=mix(loose,seat,.82*grown+.18*locked)+axis*uStage.w*.10*sin(uTime*5.+n*2.);
  // Upright: the hoop turns toward vertical by up to 40 degrees, and stops there so that it stays between the two worlds.
  float lean=.30*uStage.w, phase=uTime*.45+n*.7, steep=asin(clamp(axis.y,-1.,1.)), left=sign(steep)*max(0.,abs(steep)-.70);
  vec3 level=length(axis.xz)>.05?normalize(vec3(axis.x,0.,axis.z)):u, stand=level*cos(left)+vec3(0.,sin(left),0.);
  // Each hoop is turned a little further around the upright line, so together they close into a globe.
  float yaw=n/float(uHoops-1)*1.35; stand=normalize(vec3(stand.x*cos(yaw)+stand.z*sin(yaw),stand.y,stand.z*cos(yaw)-stand.x*sin(yaw)));
  vec3 tumble=normalize(axis*.55+vec3(sin(n*2.1+uTime*1.1),cos(n*1.7+uTime*.8),sin(n*3.3-uTime*.9))), still=normalize(stand+(u*cos(phase)+v*sin(phase))*lean);
  vec3 way=normalize(mix(tumble,still,smoothstep(0.,.45,grown))), x, y; sides(way,x,y);
  vec4 g=uGuard[2]; vec3 up=cross(uFront[2],uSide[2]), arm=g.xyz+(up*.20+uFront[2]*.36)*g.w;
  vec3 c=mix(arm,place,e)+up*sin(e*3.1416)*g.w*.25; float r=mix(uRing.x,uRing.x*big*(1.-.055*float(j)),grown), thick=.010+r*.017, tall=.016+r*.027;
  vec3 dir=x*cos(turn)+y*sin(turn), at=c+dir*(r+cos(around)*thick)+way*sin(around)*tall;
  vNormal=normalize(dir*cos(around)*tall+way*sin(around)*thick); vPosition=at; gl_Position=uView*vec4(at,1.);
}`;
export const RING_FRAGMENT = `${HEAD}${NOISE}${LIGHT}
in vec3 vPosition; in vec3 vNormal; in vec2 vUv; flat in float vRing; out vec4 color; uniform float uTime; uniform vec4 uStage; uniform vec4 uRing;
void main(){
  vec3 n=normalize(vNormal), v=normalize(uEye-vPosition); float spin=vUv.x+uRing.w*(mod(vRing,2.)<.5?1.:-1.), turn=mod(spin,6.2832);
  // Three arcs with open space between them. The gaps show the turning too.
  if(abs(fract(turn*3./6.2832+vRing*.21)-.5)>.43) discard;
  // Engraved marks of different lengths, and three broad ones, so the turning is easy to see.
  float cells=turn*24./6.2832, id=floor(cells), cell=fract(cells), long_=.25+.65*hash1(vec3(id,vRing,3.));
  float face=abs(cos(vUv.y)), mark=smoothstep(.80,.93,face)*smoothstep(.06,.12,cell)*smoothstep(long_+.04,long_-.02,cell);
  float broad=smoothstep(.45,.60,face)*step(mod(id,8.),.5), worn=fbm(vec3(cos(spin),sin(spin),vUv.y*.3)*9.,4);
  vec3 glass=mix(vec3(.045,.050,.10),vec3(.15,.16,.27),worn); float f=.35+.65*pow(1.-max(dot(n,v),0.),4.);
  vec3 c=glass*(SUN*max(dot(n,uSun),0.)*.5+skyLight(n)*3.+contactLight(vPosition,n)*.8)+glass*textureLod(uSky,reflect(-v,n),2.+2.*worn).rgb*f*4.+glass*SUN*pow(max(dot(n,normalize(v+uSun)),0.),42.)*1.6;
  // The glass fills with violet light. Then the green of the ionosphere runs around the edge.
  float hot=smoothstep(0.,.55,uStage.z)*(1.-.75*uStage.w), lit=smoothstep(.45,1.,uStage.z)*(1.-.85*uStage.w), edge=smoothstep(.55,.95,abs(sin(vUv.y)));
  c+=vec3(.26,.07,.80)*hot*(.08+.34*worn);
  c+=mix(vec3(.40,.46,.75)*(.3+uStage.y*.4),vec3(.62,.34,1.15),hot)*max(mark,broad)*(1.-.6*uStage.w);
  c+=mix(vec3(.08,.80,.38),vec3(.45,.95,.70),pow(.5+.5*sin(spin*3.),4.))*edge*lit*.55;
  color=vec4(haze(c,vPosition),1.);
}`;

/** A turning column of sea from one world to the other, through the middle of the rings. */
export const SEA_VERTEX = `${HEAD}${NOISE}${GAPS}
uniform mat4 uView; uniform float uTime;
out vec3 vPosition; out vec3 vNormal; out vec2 vFlow; flat out float vRise; out float vCrest;
const int AROUND=120, RINGS=44;
vec3 wall(int k,float turn,float t,vec3 u,vec3 v){
  float m=t*2.-1., top=uSea[k]*1.12-t, open=smoothstep(0.,.10,top); vec2 c=column(k,m);
  // Three ridges wind around it. They turn with the water, and the edge of the rising sea is thrown outward.
  float ride=turn+uRing.w*(1.25-.35*abs(m)), ridge=sin(ride*3.+m*5.)*.5+sin(ride*5.-m*8.+1.)*.25, chop=noise(vec3(cos(ride),sin(ride),m*2.+uTime*.2)*3.2)-.5;
  float r=c.x*(1.+.10*ridge+.22*chop)*mix(1.35,1.,smoothstep(.0,.22,top))*open;
  return uHold[k].xyz+uHoldAxis[k].xyz*c.y+(u*cos(turn)+v*sin(turn))*r;
}
void main(){
  int k=gl_InstanceID, quad=gl_VertexID/6, corner=gl_VertexID%6; vRise=uSea[k];
  int a=quad/RINGS+(corner==1||corner==2||corner==4?1:0), b=quad%RINGS+(corner==2||corner==4||corner==5?1:0);
  float turn=float(a)/float(AROUND)*6.2832, t=float(b)/float(RINGS); if(uSea[k]<=.004||uHoldAxis[k].w<=.05){ gl_Position=vec4(2.,2.,2.,1.); return; }
  vec3 u,v; sides(uHoldAxis[k].xyz,u,v); vec3 p=wall(k,turn,t,u,v), q=wall(k,turn+.05,t,u,v), w=wall(k,turn,t+.02,u,v);
  vNormal=normalize(cross(w-p,q-p)+1e-6); vPosition=p; vFlow=vec2(turn,t); vCrest=1.-smoothstep(.0,.16,uSea[k]*1.12-t); gl_Position=uView*vec4(p,1.);
}`;
export const SEA_FRAGMENT = `${HEAD}${NOISE}${LIGHT}
in vec3 vPosition; in vec3 vNormal; in vec2 vFlow; flat in float vRise; in float vCrest; out vec4 color; uniform float uTime; uniform vec4 uStage; uniform vec4 uRing;
/** Where the fourth guardian stands, and how wide the water opens around it. */
uniform vec4 uSunPlace;
/** Foam in long spiral streaks. The middle turns faster, so two copies take turns before they stretch too far. */
float streaks(float phase,float seed){
  float m=vFlow.y*2.-1., turn=vFlow.x+uRing.w*1.15+(phase-.5)*2.6*(1.-abs(m))+m*2.4;
  return fbm(vec3(cos(turn)*2.4,sin(turn)*2.4,m*1.6+seed)+vec3(0.,0.,noise(vec3(turn*2.,m*3.,seed))*.5),5);
}
void main(){
  vec3 v=normalize(uEye-vPosition), n=normalize(vNormal); if(dot(n,v)<0.) n=-n;
  float a=fract(uTime/5.), b=fract(uTime/5.+.5), mix_=abs(a*2.-1.), m=abs(vFlow.y*2.-1.);
  float streak=mix(streaks(a,3.),streaks(b,11.),mix_), fine=noise(vPosition*7.+vec3(0.,uTime*1.4,0.));
  n=normalize(n+(vec3(noise(vPosition*4.+uTime*.9),noise(vPosition*4.+31.-uTime*.8),noise(vPosition*4.+67.))-.5)*.55+n.yzx*(streak-.5)*.8);
  float f=.03+.97*pow(1.-max(dot(n,v),0.),5.), foam=smoothstep(.57,.74,streak+.12*fine+.10*smoothstep(.72,1.,m)+.04*(1.-m)+.5*vCrest);
  vec3 lit=SUN*(max(dot(n,uSun),0.)*.55+.16)+skyLight(n)*2.+contactLight(vPosition,n)*.22;
  // Open ocean: navy in the deep, blue where light passes, and white only in the foam.
  vec3 water=mix(vec3(.003,.022,.085),vec3(.014,.125,.36),smoothstep(.32,.60,streak))*lit+vec3(.008,.085,.30)*(.07+.22*smoothstep(.36,.62,streak))*(1.-.7*uStage.w);
  vec3 c=mix(water,textureLod(uSky,reflect(-v,n),1.5).rgb*vec3(.55,.80,1.25),f)+SUN*pow(max(dot(n,normalize(v+uSun)),0.),110.)*1.8;
  c=mix(c,vec3(.60,.68,.76)*lit*.26,foam*.8);
  float torn=smoothstep(.10,.34,streak-.55*uStage.w+.05), alpha=clamp(mix(.72,.97,max(f,foam)),0.,1.)*torn*smoothstep(0.,.06,vRise)*(1.-smoothstep(.75,1.,uStage.w));
  if(uSunPlace.w>0.){
    // The water parts between the viewer and the light, and takes on its colour.
    vec3 way=normalize(uSunPlace.xyz-uEye), to=vPosition-uEye; float far=length(to-way*dot(to,way))/uSunPlace.w, ahead=smoothstep(-.6,0.,(dot(uSunPlace.xyz-uEye,way)-dot(to,way))/uSunPlace.w);
    alpha*=1.-.92*ahead*smoothstep(.85+.25*(streak-.5),.40,far);
    float near=length(vPosition-uSunPlace.xyz)/uSunPlace.w; c+=vec3(1.,.70,.34)*(.03+.16*foam)/(near*near*1.6+.6);
  }
  color=vec4(c*alpha,alpha);
}`;

/** The small universe that the guardians come from: a golden sea world inside its own disc of stars. */
export const HOME_VERTEX = `${HEAD}
uniform mat4 uView; uniform vec4 uHome; uniform vec3 uRight; uniform vec3 uUp; out vec3 vPosition;
void main(){ vec2 p=vec2(gl_VertexID&1,gl_VertexID>>1)*2.-1.; vPosition=uHome.xyz+(uRight*p.x+uUp*p.y)*uHome.w*3.4; gl_Position=uView*vec4(vPosition,1.); }`;
export const HOME_FRAGMENT = `${HEAD}${NOISE}
in vec3 vPosition; out vec4 color; uniform vec4 uHome; uniform vec3 uEye; uniform vec3 uSun; uniform float uTime; uniform float uCall;
void main(){
  vec3 o=(uEye-uHome.xyz)/uHome.w, d=normalize(vPosition-uEye); float b=dot(o,d), near2=dot(o,o)-b*b, hit=near2<1.?-b-sqrt(1.-near2):1e9;
  vec3 c=vec3(0); float a=0.;
  // The disc of stars and dust, tilted. The world hides the part behind it.
  vec3 tilt=normalize(vec3(.30,.90,.34)); float t=-dot(o,tilt)/dot(d,tilt); vec3 q=o+d*t; float r=length(q);
  vec3 u=normalize(cross(tilt,vec3(1,0,0))), w=cross(tilt,u); float turn=atan(dot(q,w),dot(q,u));
  float arm=.5+.5*cos(2.*turn-6.*log(r+.05)+uTime*.05), grain=fbm(vec3(q*5.),5);
  float disc=smoothstep(1.25,1.55,r)*smoothstep(3.3,1.7,r)*mix(.25,1.,arm*arm)*(.25+1.2*grain);
  vec3 dust=mix(vec3(1.,.72,.38),vec3(.55,.62,.85),smoothstep(1.5,3.,r))*disc*.50;
  dust+=vec3(1.,.9,.7)*step(.992,hash1(floor(q*26.)))*disc*1.4;
  if(t>0.&&t<hit){ c+=dust; a+=disc*.35; }
  if(hit<1e8){
    vec3 n=o+d*hit, p=n; float s=uTime*.03; p.xz=mat2(cos(s),-sin(s),sin(s),cos(s))*p.xz;
    float land=smoothstep(.47,.55,fbm(p*2.3+4.,6)), low=dot(n,uSun), day=smoothstep(-.12,.25,low), view=max(dot(n,-d),0.);
    vec3 ground=mix(vec3(.020,.075,.095),mix(vec3(.20,.15,.075),vec3(.34,.29,.20),fbm(p*7.,4)),land);
    vec3 cloud=vec3(.62)*smoothstep(.52,.74,fbm(p*3.4+vec3(uTime*.012,0,9.),5));
    vec3 body=(ground+cloud*.7)*vec3(4.5,4.05,3.55)*day*max(low,0.)*.8+vec3(1.,.62,.22)*land*(1.-day)*smoothstep(.62,.78,noise(p*30.))*1.4;
    body+=vec3(.95,.66,.32)*pow(1.-view,3.)*(.25+day)*.8+(1.-land)*pow(max(dot(reflect(d,n),uSun),0.),50.)*vec3(2.,1.6,1.);
    c=t>0.&&t<hit?mix(body,dust,min(1.,disc*.5)):body; a=1.;
  }else c+=vec3(1.,.72,.38)*exp(-(sqrt(near2)-1.)*7.)*.30*(1.+uCall*1.5);
  color=vec4(c,min(a,1.));
}`;

/** The light of the fourth guardian: a hot core, rays, and the wave that parts the worlds. */
export const STAR_FRAGMENT = `${HEAD}${NOISE}
in vec2 vUv; out vec4 color; uniform mat4 uInverse; uniform vec3 uEye; uniform vec3 uRight; uniform vec3 uUp; uniform vec4 uStar; uniform float uSize; uniform float uWave; uniform float uTime; uniform vec4 uHeart; uniform float uSeen;
void main(){
  vec4 p=uInverse*vec4(vUv*2.-1.,1.,1.); vec3 d=normalize(p.xyz/p.w-uEye), o=uEye-uStar.xyz, off=o-d*dot(o,d);
  float r=length(off)/uSize, turn=atan(dot(off,uUp),dot(off,uRight)), g=uStar.w;
  // Two slow layers of rays that drift against each other. Nothing repeats around the circle.
  vec2 ring=vec2(cos(turn),sin(turn));
  float rays=noise(vec3(ring*7.,uTime*.10))*noise(vec3(ring*19.,4.-uTime*.07)), fine=noise(vec3(ring*46.,uTime*.05));
  float halo=.10/(r*r+.42), corona=(.25+2.4*rays+.35*fine)*exp(-r*.95)*.20;
  vec3 c=vec3(1.,.80,.50)*g*(halo*min(g,1.6)+corona)+vec3(1.,.95,.86)*g*g*(.24*exp(-r*r*2.4)+.030*exp(-r*.55)/(r+.35)); c*=uSeen;
  if(uWave>.1){
    // The wave is a thin sphere, so it shows as a bright edge.
    vec3 h=uEye-uHeart.xyz; float near2=dot(h,h)-dot(h,d)*dot(h,d), x=sqrt(max(near2,0.))/uWave, fade=exp(-uWave*.032);
    float torn=.55+.9*fbm(normalize(h-d*dot(h,d))*5.+uWave*.05,4);
    if(x<1.) c+=mix(vec3(.55,.70,1.),vec3(1.,.86,.62),x)*fade*torn*(.030/sqrt(1.-x*x+.004));
    c+=vec3(1.,.88,.66)*fade*torn*exp(-pow((x-1.)*uWave*1.1,2.))*.45;
  }
  color=vec4(c,0.);
}`;

export const POWER_FRAGMENT = `${HEAD}${NOISE}
in float vAlong; in float vSide; flat in vec4 vInk; flat in int vWho; flat in float vSeed; out vec4 color; uniform float uTime;
void main(){
  float edge=1.-smoothstep(.2,1.,abs(vSide)), ends=smoothstep(0.,.05,vAlong)*(1.-smoothstep(.82,1.,vAlong));
  float speed=vWho==1?.55:vWho==3?.9:.28, flow=.30+1.1*smoothstep(.35,.8,noise(vec3(vAlong*9.-uTime*speed*4.,vSeed*70.,uTime*.3)));
  float a=vInk.a*edge*ends*flow; color=vec4(vInk.rgb*a,vWho==1?a*.55:0.);
}`;

/** Imports. Each curve reads both ends from the physics data, so it follows the moving plates. */
export const LINK_VERTEX = `${HEAD}${DATA}
layout(location=0) in vec2 aLink;
uniform mat4 uView; uniform vec2 uPixel; uniform vec4 uWorld[${MAX_WORLDS_GL}];
uniform int uSelected; uniform float uFocusWorld; uniform int uSegments; uniform ivec2 uPair; uniform float uSpread; uniform float uFaint;
out float vAlong; out float vSide; flat out vec4 vInk;
vec3 a,b,ua,ub; int wa,wb;
/** A path that stays above the surface of one world. */
vec3 over(vec3 c,vec3 from,vec3 to,float t){
  vec3 da=from-c, db=to-c; float la=length(da), lb=length(db);
  vec3 d=normalize(mix(da/la,db/lb,t)+vec3(1e-4,2e-4,0.));
  return c+d*(mix(la,lb,t)+length(from-to)*.14*4.*t*(1.-t));
}
vec3 curve(float t){
  if(wa==wb) return over(uWorld[wa].xyz,a,b,t);
  vec3 m=(a+b)*.5+(ua+ub)*length(a-b)*.24, loose=mix(mix(a,m,t),mix(m,b,t),t);
  if(uSpread<.01) return loose;
  // With the worlds apart, links between the same two folders share one cable. Each direction has its own.
  vec3 ca=uWorld[wa].xyz, cb=uWorld[wb].xyz, along=normalize(cb-ca), side=normalize(cross(along,vec3(0,0,1))+1e-4);
  float n=float(gl_InstanceID); vec2 j=vec2(fract(n*.7548),fract(n*.5698))-.5;
  vec3 lane=side*(.75+j.x*.8)+vec3(0,0,j.y*.8);
  vec3 ga=ca+along*(uWorld[wa].w+3.2)+lane, gb=cb-along*(uWorld[wb].w+3.2)+lane;
  vec3 tied=t<.3?over(ca,a,ga,t/.3):t<.7?mix(ga,gb,(t-.3)/.4):over(cb,gb,b,(t-.7)/.3);
  return mix(loose,tied,uSpread);
}
void main(){
  int i=int(aLink.x+.5), j=int(aLink.y+.5);
  vec4 pa=shardData(i,0), pb=shardData(j,0), qa=shardData(i,1), qb=shardData(j,1), sa=shardData(i,2), sb=shardData(j,2);
  ua=turn(qa,vec3(0,0,1)); ub=turn(qb,vec3(0,0,1)); a=pa.xyz+ua*pa.w; b=pb.xyz+ub*pb.w; wa=int(sa.z); wb=int(sb.z);
  bool cross_=wa!=wb, out_=uSelected==i, in_=uSelected==j;
  float alpha=cross_?mix(.16,.24,uSpread)*uFaint:0., width=1.1;
  vec3 ink=vec3(.62,.70,.78);
  if(uSelected>=0){ alpha=0.; if(out_||in_){ alpha=.95; width=1.7; ink=out_?vec3(1.5,1.55,1.6):vec3(1.9,.62,.20); } }
  else if(uPair.x>=0) alpha=wa==uPair.x&&wb==uPair.y?.6:0.;
  else if(uFocusWorld>=0.) alpha=(float(wa)==uFocusWorld||float(wb)==uFocusWorld)?(cross_?.42:.06)*uFaint:0.;
  else if(sa.x<0.||sb.x<0.) alpha=0.;
  vInk=vec4(ink,alpha);
  float t=float(gl_VertexID/2)/float(uSegments); vSide=float(gl_VertexID%2)*2.-1.; vAlong=t;
  if(alpha<=0.){ gl_Position=vec4(2.,2.,2.,1.); return; }
  vec4 p=uView*vec4(curve(t),1.), q=uView*vec4(curve(t+.01),1.);
  vec2 d=normalize((q.xy/q.w-p.xy/p.w)/uPixel+1e-6);
  p.xy+=vec2(-d.y,d.x)*vSide*width*uPixel*p.w; gl_Position=p;
}`;

export const LINK_FRAGMENT = `${HEAD}
in float vAlong; in float vSide; flat in vec4 vInk; out vec4 color; uniform float uTime; uniform int uSelected; uniform float uSpread;
void main(){
  float edge=1.-smoothstep(.35,1.,abs(vSide)), a=vInk.a*edge*smoothstep(0.,.04,vAlong)*(1.-smoothstep(.96,1.,vAlong));
  // Light runs from the file that imports to the file it uses.
  float pulse=.35+1.6*pow(fract(vAlong-uTime*.35),6.), run=uSelected>=0?pulse:mix(1.,pulse*1.2,uSpread);
  color=vec4(vInk.rgb*a*run,a);
}`;

export const COPY_FRAGMENT = `${HEAD}
in vec2 vUv; out vec4 color; uniform sampler2D uColor; void main(){ color=texture(uColor,vUv); }`;

/** One guardian in flight, smeared along the way it moves on the screen. Whatever is closer stays in front. */
export const SMEAR_FRAGMENT = `${HEAD}
in vec2 vUv; out vec4 color; uniform sampler2D uColor; uniform sampler2D uDepth; uniform vec2 uMotion; uniform float uFar;
void main(){
  if(texelFetch(uDepth,ivec2(gl_FragCoord.xy),0).r<uFar) discard;
  float start=fract(52.9829*fract(dot(gl_FragCoord.xy,vec2(.06711,.00584)))); vec4 sum=vec4(0);
  for(int i=0;i<18;i++) sum+=texture(uColor,vUv+uMotion*((float(i)+start)/18.-.5));
  color=sum/18.;
}`;

/** Half-size copy with the blur radius in alpha. */
export const FOCUS_FRAGMENT = `${HEAD}
in vec2 vUv; out vec4 color; uniform sampler2D uColor; uniform sampler2D uDepth;
uniform vec2 uRange; uniform float uFocus; uniform float uAperture;
void main(){
  float z=texture(uDepth,vUv).r*2.-1., d=2.*uRange.x*uRange.y/(uRange.y+uRange.x-z*(uRange.y-uRange.x));
  float blur=clamp(uAperture*(d-uFocus)/d,-1.,1.);
  // Stars stay points unless the camera is close to one tower.
  if(z>.999999) blur*=smoothstep(1.1,1.6,uAperture);
  color=vec4(min(texture(uColor,vUv).rgb,vec3(24.)),blur);
}`;

export const BOKEH_FRAGMENT = `${HEAD}
in vec2 vUv; out vec4 color; uniform sampler2D uColor; uniform vec2 uPixel; uniform float uSize;
void main(){
  vec4 mid=texture(uColor,vUv); vec3 sum=mid.rgb; float weight=1., widest=abs(mid.a);
  for(int i=1;i<44;i++){
    float r=sqrt(float(i)/44.), a=float(i)*2.39996;
    vec4 s=texture(uColor,vUv+vec2(cos(a),sin(a))*r*uSize*uPixel);
    // A sample counts only if its own blur reaches this pixel, so sharp edges do not bleed.
    float reach=s.a>mid.a?min(abs(s.a),abs(mid.a)*2.):abs(s.a), w=smoothstep(r-.12,r+.02,reach);
    sum+=s.rgb*w; weight+=w; widest=max(widest,w*abs(s.a)*step(s.a,0.));
  }
  color=vec4(sum/weight,widest);
}`;

export const DOWN_FRAGMENT = `${HEAD}
in vec2 vUv; out vec4 color; uniform sampler2D uColor; uniform vec2 uPixel; uniform float uCut;
void main(){
  vec3 c=vec3(0); for(int x=0;x<2;x++) for(int y=0;y<2;y++) c+=min(texture(uColor,vUv+(vec2(x,y)-.5)*uPixel*2.).rgb,vec3(18.));
  c*=.25; float l=max(c.r,max(c.g,c.b)); color=vec4(c*max(l-uCut,0.)/max(l,1e-4),1.);
}`;

export const UP_FRAGMENT = `${HEAD}
in vec2 vUv; out vec4 color; uniform sampler2D uColor; uniform vec2 uPixel;
void main(){ vec3 c=vec3(0); for(int x=-1;x<=1;x++) for(int y=-1;y<=1;y++) c+=texture(uColor,vUv+vec2(x,y)*uPixel).rgb; color=vec4(c/9.*.78,1.); }`;

export const GRADE_FRAGMENT = `${HEAD}
in vec2 vUv; out vec4 color; uniform sampler2D uColor; uniform sampler2D uSoft; uniform sampler2D uGlow; uniform float uTime;
float grain(vec2 p){ return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453); }
void main(){
  vec4 soft=texture(uSoft,vUv);
  vec3 c=mix(texture(uColor,vUv).rgb,soft.rgb,smoothstep(.06,.24,soft.a));
  c+=texture(uGlow,vUv).rgb*.13;
  vec2 q=vUv-.5; c*=1.-dot(q,q)*.75; c*=1.7;
  c=clamp(c*(2.51*c+.03)/(c*(2.43*c+.59)+.14),0.,1.);
  c=mix(c*12.92,1.055*pow(c,vec3(1./2.4))-.055,step(.0031308,c));
  color=vec4(c+(grain(gl_FragCoord.xy+fract(uTime)*61.)-.5)*.022,1.);
}`;
