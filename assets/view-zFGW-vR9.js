import{S as U,c as A,C as G,L as B,H as Z,D as X,P as N,a as O,B as _,W as j,T as V,b as q,M,j as E,d as I,e as L,F as J,R as K,f as Q,g as $,h as ee,i as ae,k as te,l as oe,m as se}from"./index-DcpFpM49.js";const re=`uniform sampler2D coast, ripples;
uniform vec3 sea;
uniform float horizon, night, aspect, drift, travel, tick, focal, playerX, cameraX, cameraZ, height, turn, isAir, turbo;
varying vec2 pos;

void main() {
  // Project the view ray onto y=0 using the same pitch and FOV as the chase camera.
  float slope = (.5-pos.y)/focal;
  float depth = height * (1.0 - .26*slope) / max(.0001, slope+.26);
  float x = (pos.x-.5)*aspect/focal * (depth+.26*height)*.968 + cameraX;
  float z = depth-cameraZ;
  float u = clamp(pos.x*.958+.021+drift,.002,.998);
  float line = .5-.26*focal;
  float v = 1.-pos.y;
  float atlasY = 1.-night*.5;
  float bgY = min(.985, .008 + v*horizon/line);
  vec3 image = texture2D(coast, vec2(u,atlasY-.5*bgY)).rgb;
  if (v < line+.026) {gl_FragColor=vec4(image,1.);return;}

  vec2 p = vec2(x, z + travel);
  vec2 uv = p * vec2(.065,.125);
  vec2 a = texture2D(ripples, uv+vec2(tick*.013,0.)).rg;
  vec2 b = texture2D(ripples, uv.yx*.38-vec2(0.,tick*.022)).rg;
  vec2 c = texture2D(ripples, uv*.122+vec2(tick*.018,0.)).rg;
  vec2 w = (a-.5)*.24+(b-.5)*.58+(c-.5)*.72;
  float wave = w.x+w.y;
  float dist = clamp((v-line)*1.45,0.,1.);
  float sparkle = smoothstep(.28,.48,wave);
  float caustic = pow(max(0.,1.-abs(w.x*.94-w.y)*5.),5.);
  vec3 color = sea*(.76+wave*.46+dist*.31);
  color += vec3(.23,.57,.6)*caustic*dist*(1.-night*.68);
  float reflY = clamp(horizon+.095+wave*.13 + .024*sin(uv.y*6.),horizon-.08,.98);
  vec3 reflectColor = texture2D(coast,vec2(clamp(u+w.y*.16,.01,.99), atlasY-.5*reflY)).rgb;
  color = mix(color,reflectColor,.64-.45*dist+night*.15);
  color += (vec3(.86,.96,1.)-color)*sparkle*(.82-night*.38);
  float localX = x-playerX;
  float shadow = length(vec2(localX,z*.62));
  color *= .62+.38*smoothstep(.3,1.07,shadow+wave*.15);
  float wake = max(0.,-z);
  float wakeDist = abs(localX+turn*wake*.43);
  float trail = abs(wakeDist-(.51+.54*wake));
  float foam = 1.-smoothstep(.02,.23+wake*.19,trail+wave*.27);
  foam += (1.-smoothstep(.01,.17+.19*wake,wakeDist+wave*.18))*step(.66,wake);
  foam *= (1.-smoothstep(-.5,.44,z))*(1.-isAir);
  color = mix(color,mix(vec3(.85,.98,1.),vec3(.24,1.,1.),turbo*.62),clamp(foam*(.86+wave),0.,1.));
  gl_FragColor=vec4(mix(image,color,smoothstep(line+.031,line+.102,v)),1.);
}
`,h=new U,c=document.querySelector("canvas"),z=new j({canvas:c,antialias:!0,powerPreference:"high-performance"}),s=new N(58,.5,.1,145);s.rotation.x=-Math.atan(.26);const{boat:b,otter:ne}=E();b.scale.set(.94,.82,.87);const C=new Z(16775935,10018047,1.9),F=new X(16774877,2.3);F.position.set(4,6,2);const k=new X(16775134,2.6);k.position.set(-3,3,-4);h.add(C,F,k,b);h.fog=new J(9366271,45,97);const R=new Uint8Array(16384*2);crypto.getRandomValues(R);const v=new L(R,128,128,K);v.wrapS=v.wrapT=Q;v.magFilter=$;v.minFilter=ee;v.generateMipmaps=!0;v.needsUpdate=!0;const t={coast:{value:new q},sea:{value:new G},ripples:{value:v},horizon:{value:0},night:{value:0},aspect:{value:1},drift:{value:0},travel:{value:0},tick:{value:0},focal:{value:1},playerX:{value:0},cameraX:{value:0},cameraZ:{value:0},height:{value:0},turn:{value:0},isAir:{value:0},turbo:{value:0}},P=new ae(new te(2,2),new oe({uniforms:t,depthWrite:!1,depthTest:!1,vertexShader:"varying vec2 pos; void main(){ pos = uv; gl_Position=vec4(position.xy,0.,1.); }",fragmentShader:re}));P.frustumCulled=!1;P.renderOrder=-1;h.add(P);const D=new Map,ie=new V;async function ce(o){const e=A[o].id;D.has(e)||D.set(e,await ie.loadAsync("/ocean-racing-play/"+e+".png"))}function pe(o,e){const l=A[o];t.coast.value=D.get(l.id),t.horizon.value=l.horizon,t.night.value=Number(e),t.sea.value.setHex(l.sea[Number(e)],B),h.fog.color.set(e?803192:9366271),C.color.set(e?12240895:16775935),C.groundColor.set(e?4747976:10018047),F.color.set(e?9560063:16774877),k.color.set(e?l.id==="miami"?16728765:7400191:16775134),k.intensity=e?4:2.6}const S=new _,n=new Float32Array(1650*3),i=Float32Array.from(n,()=>Math.random());S.setAttribute("position",new se(n,3));const p=32,W=new Uint8Array(p*p*4).fill(255);for(let o=0;o<p;o++)for(let e=0;e<p;e++)W[(o*p+e)*4+3]=255*M.smoothstep(16-Math.hypot(e-15.5,o-15.5),0,8);const Y=new L(W,p,p);Y.needsUpdate=!0;const g=new O(S,new I({map:Y,color:15859711,size:.055,transparent:!0,opacity:.74,depthWrite:!1}));g.frustumCulled=!1;h.add(g);new ResizeObserver(()=>{z.setPixelRatio(Math.min(devicePixelRatio,2,1600/c.clientHeight)),z.setSize(c.clientWidth,c.clientHeight,!1),s.aspect=c.clientWidth/c.clientHeight,t.aspect.value=s.aspect,s.updateProjectionMatrix()}).observe(c);let f=0,x=0,m=0;function ve(o,e,l,d,u,w,H){f+=o,x=(x+l*o)%8192,m=M.damp(m,Number(H),6,o);const y=M.clamp((l-14)/36,0,1);if(s.fov=58+y*6+m*5,s.position.set(d*.66,3.67+w*.57,e?8.82:6.85),s.updateProjectionMatrix(),b.position.set(d,w+.028*Math.sin(f*6),0),b.rotation.set(.025*Math.sin(f*5)+w*.13,-u*.23-(e?.36:.035),-u*.24-(e?.14:0)),ne.rotation.z=-u*.18+.034*Math.sin(f*3),t.travel.value=x,t.tick.value=f,t.drift.value=d*.005+.011*Math.sin(x*.012),t.playerX.value=d,t.cameraX.value=s.position.x,t.cameraZ.value=s.position.z,t.height.value=s.position.y,t.focal.value=s.projectionMatrix.elements[5]/2,t.turn.value=u,t.turbo.value=y*.55+m*.45,t.isAir.value=Math.min(1,w*4),g.visible=w<.25,g.position.x=d,g.visible){for(let a=0;a<n.length;a+=3){const r=(i[a]+f*(1.9+i[a+2]))%1,T=a%2?1:-1;if(a%5===0){n[a]=(i[a+2]-.5)*(.15+r*.54)-u*(r+.17)+(e?-.41-.53*r:-.04),n[a+1]=.1+i[a+1]*.21*r,n[a+2]=1.16+r*1.28;continue}n[a]=T*(.48+r*(.48+i[a+1]*1.24+m*.42+y*.36))-u*r,n[a+1]=r*(1-r)*(i[a+2]*3.25+m+y)+.02,n[a+2]=r*(1.55+i[a+1]*1.2)+i[a+2]*.44}S.attributes.position.needsUpdate=!0}z.render(h,s)}export{pe as daylight,ve as draw,ce as loadCoast,h as scene};
