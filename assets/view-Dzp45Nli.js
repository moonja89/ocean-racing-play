import{S as E,c as x,C as J,L as K,H as Q,D as H,P as $,M as U,a as j,B as ee,W as te,T as ae,b as oe,d as L,j as se,e as ne,f as Z,g as G,h as _,i as re,R as ie,F as le,k as ce,l as pe,m as ve,n as fe}from"./index-DRBb_or9.js";const he=`uniform sampler2D coast, ripples;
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
`,ue=`uniform float tick;
uniform sampler2D ripples;
varying vec2 pos;

void main() {
  float t = 1. - pos.y;
  float x = (pos.x - .5) * 4.;
  float path = abs(x) - (.57 + .24*t + .44*t*t);
  if (abs(path) > .6) discard;

  // 양쪽이 서로 다른 리듬으로 흔들리도록 진행 방향으로 노이즈를 흘린다.
  float phase = t * 12. - tick * 15. + sign(x) * 2.;
  vec2 uv = vec2(path * .15 + sign(x)*.24, (t - tick * 1.6) * .058);
  vec2 flow = texture2D(ripples, uv, -1.).rg - .5;
  float wave = .04*sin(phase) + .018*sin(phase*2.3) + .08*flow.x;
  float d = path + wave * (.45 + t);
  float taper = sin(t * 3.14159);
  float core = abs(d) / (.026 + taper * (.11 + .09*flow.y));
  float strand = abs(d - .22*taper + wave) / (.016 + .038*taper);
  float inner = abs(d + .18*taper + .07*flow.y) / (.012 + .032*taper);
  float heat = 1. - min(core, min(strand, inner)) - .6*t*t + .3*flow.y;
  float glow = (1. - smoothstep(0., .5, abs(path))) * taper;
  float alpha = max(.55*glow, smoothstep(-.38, .1, heat));
  vec3 flame = mix(vec3(1.,.09,.015), vec3(1.,.72,.02), smoothstep(.0,.52,heat));
  flame = mix(flame, vec3(1.,1.,.84), smoothstep(.44,.84,heat));
  vec2 sparks = vec2(path * 7., t * 6. - tick * 10.);
  vec2 seed = texture2D(ripples, (floor(sparks) + .5) / 128.).rg;
  vec2 offset = fract(sparks) - (.25 + .5 * seed);
  float ember = (1. - smoothstep(.03, .12, length(offset * vec2(1., .38)))) * step(.5, seed.y);
  flame = mix(flame, vec3(1., .86, .23), ember);
  gl_FragColor = vec4(flame, max(alpha, ember) * smoothstep(0., .32, taper));
}
`,m=new E,f=document.querySelector("#world"),F=new te({canvas:f,antialias:!0,powerPreference:"high-performance"}),n=new $(58,.5,.1,145);n.rotation.x=-Math.atan(.26);const{boat:b,otter:de}=se();b.scale.set(.94,.82,.87);const R=new Q(16775935,10018047,1.9),Y=new H(16774877,2.3);Y.position.set(4,6,2);const X=new H(16775134,2.6);X.position.set(-3,3,-4);const y=ne();y.scale.setScalar(.79);m.add(R,Y,X,b,y);m.fog=new le(9366271,45,97);const B=new Uint8Array(16384*2);crypto.getRandomValues(B);const d=new _(B,128,128,ie);d.wrapS=d.wrapT=ce;d.magFilter=pe;d.minFilter=ve;d.generateMipmaps=!0;d.needsUpdate=!0;const t={coast:{value:new oe},sea:{value:new J},ripples:{value:d},horizon:{value:0},night:{value:0},aspect:{value:1},drift:{value:0},travel:{value:0},tick:{value:0},focal:{value:1},playerX:{value:0},cameraX:{value:0},cameraZ:{value:0},height:{value:0},turn:{value:0},isAir:{value:0},turbo:{value:0}},W=new U(new Z(2,2),new G({uniforms:t,depthWrite:!1,depthTest:!1,vertexShader:"varying vec2 pos; void main(){ pos = uv; gl_Position=vec4(position.xy,0.,1.); }",fragmentShader:he}));W.frustumCulled=!1;W.renderOrder=-1;m.add(W);const h=new Map,me=new ae,P=new Map;async function we(s){const e=x[s].id;if(!h.has(e)){if(!P.has(e)){const r=me.loadAsync("/ocean-racing-play/"+e+".png").then(o=>{h.set(e,o),F.initTexture(o),x[O].id===e&&(t.coast.value=o)}).finally(()=>P.delete(e));P.set(e,r)}return P.get(e)}}let O=0;function xe(s,e){const r=x[s];O=s,h.has(r.id)||we(s).catch(()=>{}),t.coast.value=h.get(r.id)??h.get(x[0].id);for(const[o,i]of h)o===x[0].id||o===r.id||o===x[s+1]?.id||(i.dispose(),h.delete(o));t.horizon.value=r.horizon,t.night.value=Number(e),t.sea.value.setHex(r.sea[Number(e)],K),m.fog.color.set(e?803192:9366271),R.color.set(e?12240895:16775935),R.groundColor.set(e?4747976:10018047),Y.color.set(e?9560063:16774877),X.color.set(e?r.id==="miami"?16728765:7400191:16775134),X.intensity=e?4:2.6}const T=new ee,p=new Float32Array(1650*3),v=Float32Array.from(p,()=>Math.random());T.setAttribute("position",new fe(p,3));const u=32,N=new Uint8Array(u*u*4).fill(255);for(let s=0;s<u;s++)for(let e=0;e<u;e++)N[(s*u+e)*4+3]=255*L.smoothstep(16-Math.hypot(e-15.5,s-15.5),0,8);const V=new _(N,u,u);V.needsUpdate=!0;const k=new j(T,new re({map:V,color:15859711,size:.055,transparent:!0,opacity:.74,depthWrite:!1}));k.frustumCulled=!1;m.add(k);const M=new U(new Z(4,3.5),new G({uniforms:{tick:t.tick,ripples:t.ripples},transparent:!0,depthWrite:!1,vertexShader:"varying vec2 pos; void main(){ pos = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }",fragmentShader:ue}));M.renderOrder=1;m.add(M);new ResizeObserver(()=>{F.setPixelRatio(Math.min(devicePixelRatio,2,1600/f.clientHeight)),F.setSize(f.clientWidth,f.clientHeight,!1),n.aspect=f.clientWidth/f.clientHeight,t.aspect.value=n.aspect,n.updateProjectionMatrix()}).observe(f);let w=0,C=0,g=0;function ye(s,e,r,o,i,c,A,q,z,S){w+=s,C=(C+r*s)%8192,g=L.damp(g,Number(A||q),6,s);const D=L.clamp((r-14)/36,0,1);if(n.fov=58+D*6+g*5+(z?c*4.5:0),n.position.set(o*.66+S*c*.22,3.67+c*.57,e?8.82:6.85),n.updateProjectionMatrix(),b.position.set(o,c+.028*Math.sin(w*6),0),b.rotation.set(.025*Math.sin(w*5)+c*.13,z*Math.PI*2-i*.23-(e?.36:.035),-i*.24-(e?.14:0)),y.visible=S!==0,y.visible&&(y.position.set(o+S*2.05,c*1.35,-.3-2.4*z),y.rotation.set((.5-z)*2,S*.94,0,"YXZ")),de.rotation.z=-i*.18+.034*Math.sin(w*3),t.travel.value=C,t.tick.value=w,t.drift.value=o*.005+.011*Math.sin(C*.012),t.playerX.value=o,t.cameraX.value=n.position.x,t.cameraZ.value=n.position.z,t.height.value=n.position.y,t.focal.value=n.projectionMatrix.elements[5]/2,t.turn.value=i,t.turbo.value=D*.55+g*.45,t.isAir.value=Math.min(1,c*4),M.visible=A,A&&(M.position.set(o-i*.27,b.position.y+.59,1.24),M.rotation.set(-1.29+c*.2,-i*.22,0,"YXZ")),k.visible=c<.25,k.position.x=o,k.visible){for(let a=0;a<p.length;a+=3){const l=(v[a]+w*(1.9+v[a+2]))%1,I=a%2?1:-1;if(a%5===0){p[a]=(v[a+2]-.5)*(.15+l*.54)-i*(l+.17)+(e?-.41-.53*l:-.04),p[a+1]=.1+v[a+1]*.21*l,p[a+2]=1.16+l*1.28;continue}p[a]=I*(.48+l*(.48+v[a+1]*1.24+g*.42+D*.36))-i*l,p[a+1]=l*(1-l)*(v[a+2]*3.25+g+D)+.02,p[a+2]=l*(1.55+v[a+1]*1.2)+v[a+2]*.44}T.attributes.position.needsUpdate=!0}F.render(m,n)}export{xe as daylight,ye as draw,we as loadCoast,m as scene};
