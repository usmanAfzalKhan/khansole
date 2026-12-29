// Surface textures, painted once by the graphics card when the game loads. Nothing to download.
import * as THREE from 'three';
export const NOISE = `
float h1(vec2 p,float n){p=mod(p,n);p=fract(p*vec2(.1031,.1130)+.071);p+=dot(p,p.yx+33.33);return fract((p.x+p.y)*p.x*97.31);}
vec2 h2(vec2 p,float n){return vec2(h1(p,n),h1(p+17.3,n));}
float vn(vec2 p,float n){vec2 i=floor(p),f=fract(p);f=f*f*f*(f*(f*6.-15.)+10.);return mix(mix(h1(i,n),h1(i+vec2(1,0),n),f.x),mix(h1(i+vec2(0,1),n),h1(i+vec2(1,1),n),f.x),f.y);}
float fb(vec2 u,float n,int o){float a=.5,s=0.,t=0.;for(int i=0;i<o;i++){s+=a*vn(u*n+float(i)*3.7,n);t+=a;a*=.5;n*=2.;}return s/t;}
vec3 vor(vec2 u,float n){vec2 p=u*n,i=floor(p),f=fract(p);float a=9.,b=9.;float id=0.;for(int y=-1;y<=1;y++)for(int x=-1;x<=1;x++){vec2 g=vec2(x,y),o=.15+.7*h2(i+g,n);float d=length(g+o-f);if(d<a){b=a;a=d;id=h1(i+g+5.,n);}else if(d<b)b=d;}return vec3(a,b-a,id);}
`;
const SURF = [
/* 0 metal wall panels */ `
vec2 c=u*2.;vec2 i=floor(c),f=fract(c);float k=h1(i,2.),w=1.,z=1.;if(k>.5){f.x=fract(f.x*2.);z=2.;}else if(k>.2){f.y=fract(f.y*3.);w=3.;}
vec2 e=min(f,1.-f)*vec2(.5/z,.5/w);float d=min(e.x,e.y);float g=smoothstep(.0012,.0035,d);float lip=smoothstep(.011,.0135,d);
float bolt=1.;{vec2 q=vec2(e.x,e.y)-.02;bolt=smoothstep(.0042,.0028,length(q));}
float vent=0.;if(k>.86){vec2 q=abs(f-.5);if(q.x<.3&&q.y<.3){vent=smoothstep(.35,.5,abs(fract(f.y*14.)-.5));}}
float n=fb(u,6.,6),n2=fb(u+.3,40.,4);float sc=smoothstep(.8,.84,vn(u*vec2(5.,230.)+n*2.,1e4))*smoothstep(.52,.7,n);float drip=smoothstep(.55,.8,vn(vec2(u.x*64.,u.y*3.),64.))*smoothstep(.4,.7,n);
h=g*.35+lip*.05+bolt*.12-vent*.3+n2*.018-sc*.012;float dirt=clamp(smoothstep(.45,.8,n)*.45+(1.-smoothstep(.0,.03,d))*.35+drip*.35,0.,1.);
float rust=smoothstep(.62,.74,fb(u+.7,6.,6))*smoothstep(.45,.62,n2);
col=vec3(.6+.07*(k-.5))*mix(1.,.5,dirt)*(.94+.12*n2);col=mix(col,vec3(.24,.13,.075),rust*.7);col*=mix(.35,1.,g)*(1.-vent*.75);
rough=mix(.4,.78,dirt)+rust*.25-sc*.12;metal=.6*(1.-rust)*(1.-dirt*.6);`,
/* 1 cliff rock */ `
vec2 q=u+.045*vec2(fb(u,6.,4),fb(u+.5,6.,4));float n=fb(u,3.,8),m=fb(q+.2,14.,5),rd=1.-abs(fb(q,5.,6)*2.-1.),r2=1.-abs(fb(q+.6,11.,5)*2.-1.);
float y=u.y+n*.1+.012*m;float st=vn(vec2(1.,y*22.),22.),s2=vn(vec2(3.,y*61.+u.x*.0),61.);float led=smoothstep(.35,.6,st);
float cr=smoothstep(.93,.995,rd)*smoothstep(.4,.6,n),c2=smoothstep(.95,.995,r2);
h=n*.62+m*.2+led*.13+s2*.05-cr*.22-c2*.08;
col=mix(vec3(.2,.13,.105),vec3(.46,.32,.24),clamp(n*.75+st*.35+m*.3-.22,0.,1.));col=mix(col,vec3(.52,.41,.33),smoothstep(.55,.8,s2)*.3);col=mix(col,vec3(.3,.17,.13),smoothstep(.5,.75,st)*.35);col*=(1.-cr*.5)*(1.-c2*.25)*(.8+.35*m);rough=.88-.1*st;metal=0.;`,
/* 2 ground */ `
float n=fb(u,5.,6),m=fb(u+.4,24.,5);vec3 p=vor(u+.01*m,38.),q=vor(u+.4,15.);float peb=(1.-smoothstep(.1,.42,p.x))*step(.55,p.z),sto=(1.-smoothstep(.12,.36,q.x))*step(.82,q.z);
float rip=.5+.5*sin((u.y*24.+n*5.+u.x*3.)*6.2832);rip*=smoothstep(.45,.65,n);
h=n*.45+m*.25+peb*.2+sto*.5+rip*.07;col=mix(vec3(.23,.155,.115),vec3(.45,.325,.235),n*.6+m*.45);col=mix(col,vec3(.36,.31,.28)*(.6+.7*p.z),peb*.7);col=mix(col,vec3(.33,.27,.24)*(.6+.6*m),sto);rough=.93-.12*sto;metal=0.;`,
/* 3 walkway: grip plate */ `
vec2 c=u*24.;vec2 i=floor(c),f=fract(c)-.5;float a=mod(i.x+i.y,2.)<1.?.785:-.785;mat2 r=mat2(cos(a),-sin(a),sin(a),cos(a));vec2 q=r*f;float lug=smoothstep(.3,.24,length(q*vec2(1.,3.6)));
vec2 e=min(fract(u*2.),1.-fract(u*2.));float d=min(e.x,e.y),g=smoothstep(.004,.012,d);float n=fb(u,6.,6),n2=fb(u,40.,3);
h=g*.5+lug*.3*g+n2*.05;float dirt=smoothstep(.35,.7,n);col=vec3(.34)*(.85+.3*n2)*mix(1.,.5,dirt)+lug*.09;col=mix(col,vec3(.36,.26,.19),dirt*.45);col*=mix(.35,1.,g);rough=mix(.45,.9,dirt)-lug*.08;metal=.7*(1.-dirt);`,
/* 4 armour wear: r scratches, g grime, b chips, a height */ `
float n=fb(u,6.,6),m=fb(u+.37,40.,4);float s1=smoothstep(.86,.9,vn(vec2(u.x*5.+u.y*3.,(u.y*2.-u.x)*110.)+n*3.,1e4)),s2=smoothstep(.88,.92,vn(vec2(u.y*6.,(u.x*3.+u.y)*90.)+n*2.,1e4));
vec3 v=vor(u+.02*m,17.);col=vec3(.5+(m-.5)*.9+(s1+s2)*.2,smoothstep(.2,.65,n*.7+m*.3),smoothstep(.5,.9,n)*.55+m*.42);h=.5+(m-.5)*.35-(s1+s2)*.25;rough=0.;metal=0.;`,
];
export function paint(renderer, size = 1024) {
  const cam = new THREE.Camera(), sc = new THREE.Scene(), q = new THREE.Mesh(new THREE.PlaneGeometry(2, 2)); sc.add(q); q.frustumCulled = false;
  const rt = (half) => { const t = new THREE.WebGLRenderTarget(size, size, { type: half ? THREE.HalfFloatType : THREE.UnsignedByteType, generateMipmaps: true, minFilter: THREE.LinearMipmapLinearFilter, magFilter: THREE.LinearFilter, wrapS: THREE.RepeatWrapping, wrapT: THREE.RepeatWrapping, depthBuffer: false }); t.texture.anisotropy = 4; return t; };
  const run = (k, mode, half, str = 1) => {
    const t = rt(half);
    q.material = new THREE.ShaderMaterial({ depthTest: false, vertexShader: 'varying vec2 vU;void main(){vU=uv;gl_Position=vec4(position.xy,0.,1.);}', fragmentShader: `varying vec2 vU;${NOISE}
void S(vec2 u,out float h,out vec3 col,out float rough,out float metal){${SURF[k]}}
void main(){float h,r,m;vec3 c;S(vU,h,c,r,m);${mode === 0 ? (k === 4 ? 'gl_FragColor=vec4(c,h);' : 'gl_FragColor=vec4(c,1.);') : mode === 1 ? `float e=1./${size}.;float a,b,x,y;vec3 z;S(vU+vec2(e,0.),a,z,x,y);S(vU+vec2(0.,e),b,z,x,y);vec3 n=normalize(vec3((h-a)*${(str * size / 100).toFixed(2)},(h-b)*${(str * size / 100).toFixed(2)},1.));gl_FragColor=vec4(n*.5+.5,h);` : 'gl_FragColor=vec4(1.,clamp(r,.05,1.),clamp(m,0.,1.),h);'}}` });
    renderer.setRenderTarget(t); renderer.render(sc, cam); q.material.dispose(); return t.texture;
  };
  const set = (k, s) => ({ map: run(k, 0, true), normalMap: run(k, 1, false, s), orm: run(k, 2, false) });
  const out = { panel: set(0, 1.1), rock: set(1, 5.5), sand: set(2, 1.5), deck: set(3, .9), wear: run(4, 0, true) };
  renderer.setRenderTarget(null); return out;
}
