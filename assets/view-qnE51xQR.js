import{S as O,c as f,C as _,L as q,H as V,D as T,P as I,a as E,B as J,W as K,T as Q,b as $,M as X,j,d as ee,e as ae,f as W,F as te,R as oe,g as se,h as re,i as ie,k as ne,l as le,m as ce,n as ve}from"./index-DTfeotBl.js";const pe=`uniform sampler2D coast, ripples;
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
`,b=new O,u=document.querySelector("canvas"),C=new K({canvas:u,antialias:!0,powerPreference:"high-performance"}),r=new I(58,.5,.1,145);r.rotation.x=-Math.atan(.26);const{boat:D,otter:ue}=j();D.scale.set(.94,.82,.87);const A=new V(16775935,10018047,1.9),L=new T(16774877,2.3);L.position.set(4,6,2);const F=new T(16775134,2.6);F.position.set(-3,3,-4);const y=ee();y.scale.setScalar(.79);b.add(A,L,F,D,y);b.fog=new te(9366271,45,97);const H=new Uint8Array(16384*2);crypto.getRandomValues(H);const m=new W(H,128,128,oe);m.wrapS=m.wrapT=se;m.magFilter=re;m.minFilter=ie;m.generateMipmaps=!0;m.needsUpdate=!0;const t={coast:{value:new $},sea:{value:new _},ripples:{value:m},horizon:{value:0},night:{value:0},aspect:{value:1},drift:{value:0},travel:{value:0},tick:{value:0},focal:{value:1},playerX:{value:0},cameraX:{value:0},cameraZ:{value:0},height:{value:0},turn:{value:0},isAir:{value:0},turbo:{value:0}},R=new ne(new le(2,2),new ce({uniforms:t,depthWrite:!1,depthTest:!1,vertexShader:"varying vec2 pos; void main(){ pos = uv; gl_Position=vec4(position.xy,0.,1.); }",fragmentShader:pe}));R.frustumCulled=!1;R.renderOrder=-1;b.add(R);const d=new Map,fe=new Q,P=new Map;async function de(o){const e=f[o].id;if(!d.has(e)){if(!P.has(e)){const i=fe.loadAsync("/ocean-racing-play/"+e+".png").then(s=>{d.set(e,s),C.initTexture(s),f[U].id===e&&(t.coast.value=s)}).finally(()=>P.delete(e));P.set(e,i)}return P.get(e)}}let U=0;function me(o,e){const i=f[o];U=o,d.has(i.id)||de(o).catch(()=>{}),t.coast.value=d.get(i.id)??d.get(f[0].id);for(const[s,c]of d)s===f[0].id||s===i.id||s===f[(o+1)%f.length].id||(c.dispose(),d.delete(s));t.horizon.value=i.horizon,t.night.value=Number(e),t.sea.value.setHex(i.sea[Number(e)],q),b.fog.color.set(e?803192:9366271),A.color.set(e?12240895:16775935),A.groundColor.set(e?4747976:10018047),L.color.set(e?9560063:16774877),F.color.set(e?i.id==="miami"?16728765:7400191:16775134),F.intensity=e?4:2.6}const Y=new J,l=new Float32Array(1650*3),p=Float32Array.from(l,()=>Math.random());Y.setAttribute("position",new ve(l,3));const h=32,G=new Uint8Array(h*h*4).fill(255);for(let o=0;o<h;o++)for(let e=0;e<h;e++)G[(o*h+e)*4+3]=255*X.smoothstep(16-Math.hypot(e-15.5,o-15.5),0,8);const Z=new W(G,h,h);Z.needsUpdate=!0;const x=new E(Y,new ae({map:Z,color:15859711,size:.055,transparent:!0,opacity:.74,depthWrite:!1}));x.frustumCulled=!1;b.add(x);new ResizeObserver(()=>{C.setPixelRatio(Math.min(devicePixelRatio,2,1600/u.clientHeight)),C.setSize(u.clientWidth,u.clientHeight,!1),r.aspect=u.clientWidth/u.clientHeight,t.aspect.value=r.aspect,r.updateProjectionMatrix()}).observe(u);let w=0,S=0,g=0;function we(o,e,i,s,c,v,B,k,M){w+=o,S=(S+i*o)%8192,g=X.damp(g,Number(B),6,o);const z=X.clamp((i-14)/36,0,1);if(r.fov=58+z*6+g*5+(k?v*4.5:0),r.position.set(s*.66+M*v*.22,3.67+v*.57,e?8.82:6.85),r.updateProjectionMatrix(),D.position.set(s,v+.028*Math.sin(w*6),0),D.rotation.set(.025*Math.sin(w*5)+v*.13,k*Math.PI*2-c*.23-(e?.36:.035),-c*.24-(e?.14:0)),y.visible=M!==0,y.visible&&(y.position.set(s+M*2.05,v*1.35,-.3-2.4*k),y.rotation.set((.5-k)*2,M*.94,0,"YXZ")),ue.rotation.z=-c*.18+.034*Math.sin(w*3),t.travel.value=S,t.tick.value=w,t.drift.value=s*.005+.011*Math.sin(S*.012),t.playerX.value=s,t.cameraX.value=r.position.x,t.cameraZ.value=r.position.z,t.height.value=r.position.y,t.focal.value=r.projectionMatrix.elements[5]/2,t.turn.value=c,t.turbo.value=z*.55+g*.45,t.isAir.value=Math.min(1,v*4),x.visible=v<.25,x.position.x=s,x.visible){for(let a=0;a<l.length;a+=3){const n=(p[a]+w*(1.9+p[a+2]))%1,N=a%2?1:-1;if(a%5===0){l[a]=(p[a+2]-.5)*(.15+n*.54)-c*(n+.17)+(e?-.41-.53*n:-.04),l[a+1]=.1+p[a+1]*.21*n,l[a+2]=1.16+n*1.28;continue}l[a]=N*(.48+n*(.48+p[a+1]*1.24+g*.42+z*.36))-c*n,l[a+1]=n*(1-n)*(p[a+2]*3.25+g+z)+.02,l[a+2]=n*(1.55+p[a+1]*1.2)+p[a+2]*.44}Y.attributes.position.needsUpdate=!0}C.render(b,r)}export{me as daylight,we as draw,de as loadCoast,b as scene};
