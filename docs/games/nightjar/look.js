// The last step of every frame: tone, colour, soft edges, speed blur and a little grain.
import * as THREE from 'three';
export const GRADE = {
  uniforms: { tDiffuse: { value: null }, aa: { value: new THREE.Vector2(0, 0) }, t: { value: 0 }, hurt: { value: 0 }, low: { value: 0 }, dead: { value: 0 }, speed: { value: 0 }, expo: { value: 1.45 } },
  vertexShader: 'varying vec2 u;void main(){u=uv;gl_Position=vec4(position.xy,0.,1.);}',
  fragmentShader: `varying vec2 u;uniform sampler2D tDiffuse;uniform vec2 aa;uniform float t,hurt,low,dead,speed,expo;
float hh(vec2 p){vec3 q=fract(vec3(p.xyx)*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}
vec3 film(vec3 x){return clamp((x*(2.51*x+.03))/(x*(2.43*x+.59)+.14),0.,1.);}
float lm(vec3 c){float l=dot(max(c,0.),vec3(.3,.59,.11));return sqrt(l/(l+.35));}
vec3 tap(vec2 p){return min(texture2D(tDiffuse,p).rgb,vec3(12.));}
vec3 soft(vec3 m){float M=lm(m),a=lm(tap(u+aa*vec2(-.5,-.5))),b=lm(tap(u+aa*vec2(.5,-.5))),d=lm(tap(u+aa*vec2(-.5,.5))),e=lm(tap(u+aa*vec2(.5,.5)));float lo=min(M,min(min(a,b),min(d,e))),hi=max(M,max(max(a,b),max(d,e)));if(hi-lo<max(.03,hi*.09))return m;
vec2 g=vec2(-((a+b)-(d+e)),(a+d)-(b+e));g=clamp(g/(min(abs(g.x),abs(g.y))+max((a+b+d+e)*.03,.004)),-8.,8.)*aa;vec3 A=.5*(tap(u-g/6.)+tap(u+g/6.)),B=A*.5+.25*(tap(u-g*.5)+tap(u+g*.5));float l=lm(B);return l<lo||l>hi?A:B;}
void main(){vec2 c=u-.5;vec3 k=texture2D(tDiffuse,u).rgb;if(aa.x>0.)k=soft(k);float r=dot(c,c);
if(speed>.02){float j=hh(gl_FragCoord.xy+t);vec3 s=k;for(int i=1;i<5;i++)s+=tap(u-c*r*speed*.16*(float(i)+j));k=mix(k,s/5.,smoothstep(.02,.2,r));}
k=max(k,0.)*expo;k=film(k*1.25);float L=dot(k,vec3(.3,.59,.11));k=mix(vec3(L),k,1.14-dead*.9);k=mix(k,k*k*(3.-2.*k),.45);k+=vec3(.004,.0,.01)*(1.-L);
float v=smoothstep(.12,.52,r);k*=1.-v*.5;k=mix(k,vec3(.7,.05,.03),clamp((hurt*.38+low*(.25+.2*sin(t*6.)))*smoothstep(.1,.5,r),0.,.7));
k=mix(k*12.92,1.055*pow(max(k,1e-4),vec3(1./2.4))-.055,step(.0031308,k));k+=(hh(gl_FragCoord.xy+fract(t)*91.)-.5)*.02;gl_FragColor=vec4(k,1.);}`,
};
