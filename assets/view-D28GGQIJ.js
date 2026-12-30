import{S as $,c as g,P as j,s as ee,d as _,C as ae,L as te,H as oe,D as G,a as Y,M as F,b as B,e as se,B as ne,W as ie,T as re,f as le,j as ce,g as pe,h as N,i as O,k as q,l as ve,R as fe,F as he,m as me,n as ue,o as de,p as we}from"./index-CS0ZWQNy.js";const ge=`uniform sampler2D coast, ripples;
uniform vec3 sea;
uniform float skyRace, horizon, night, aspect, drift, travel, tick, focal, playerX, cameraX, cameraZ, height, turn, isAir, turbo;
varying vec2 pos;

void main() {
  // Project the view ray onto y=0 using the same pitch and FOV as the chase camera.
  float slope = (.5-pos.y)/focal;
  float pitch = mix(.26,.105,skyRace);
  float depth = height * (1.0 - pitch*slope) / max(.0001, slope+pitch);
  float x = (pos.x-.5)*aspect/focal * (depth+pitch*height)*inversesqrt(1.+pitch*pitch) + cameraX;
  float z = depth-cameraZ;
  float u = clamp(pos.x*.958+.021+drift,.002,.998);
  float line = .5-pitch*focal;
  float v = 1.-pos.y;
  float atlasY = 1.-night*.5;
  float bgY = min(.985, .008 + v*horizon/line);
  vec3 image = texture2D(coast, vec2(u,atlasY-.5*bgY)).rgb;
  if (skyRace > .5) {
    image = texture2D(coast, vec2(u, pos.y)).rgb;
    if (v <= line) { gl_FragColor=vec4(image,1.);return; }
  } else if (v < line+.026) {gl_FragColor=vec4(image,1.);return;}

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
  if (skyRace > .5) {
    float bend = sin((z + travel * .40)*.097)*smoothstep(6.,44.,z)*min(z*.17,8.);
    float span = 4.1 + .05*max(z,0.);
    float edge = abs(x - bend) - span + wave*.18;
    float foamLine = smoothstep(-.48,0.,edge);
    color = vec3(.008,.46,.74) + vec3(.04,.47,.39) * (wave+.28+caustic*.36);
    color += vec3(.69,.8,.9)*(sparkle*.84 + foamLine*.83);
    // 물길 양쪽에 흐르는 빛으로 착지 가속과 원근감을 강조한다.
    float rails = abs(x - bend) / span;
    float streak = 1. - smoothstep(.0,.09,abs(fract(rails*5.0 + wave*.09)-.5));
    float pulse = smoothstep(.60,.98,sin(p.y*.41 + floor(rails*5.)*9. + sign(x)));
    color += vec3(.65,1.,1.)*streak*pulse*smoothstep(.4,.78,rails)*(.36+turbo);
    float waterfall = max(0.,edge)*3.0;
    vec2 fall = texture2D(ripples,vec2(p.y*.15,waterfall*.04-tick*.8)).rg;
    if (edge>0.) color = mix(vec3(.018,.47,.85), vec3(.82,1.,1.),fall.x*fall.y + .65*exp(-waterfall));
    image = mix(image,color,(1.-smoothstep(.6,1.35,edge)) * smoothstep(line+.013,line+.058,v));
    color = image;
  }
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
`,ye=`uniform float tick;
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
`,m=new $,d=document.querySelector("#world"),X=new ie({canvas:d,antialias:!0,powerPreference:"high-performance"}),o=new j(58,.5,.1,145);o.rotation.x=-Math.atan(.26);const{boat:M,otter:xe}=ce();M.scale.set(.94,.82,.87);const W=new oe(16775935,10018047,1.9),T=new G(16774877,2.3);T.position.set(4,6,2);const A=new G(16775134,2.6);A.position.set(-3,3,-4);const k=pe();k.scale.setScalar(.79);m.add(W,T,A,M,k);m.fog=new he(9366271,45,97);const I=new Uint8Array(16384*2);crypto.getRandomValues(I);const x=new q(I,128,128,fe);x.wrapS=x.wrapT=me;x.magFilter=ue;x.minFilter=de;x.generateMipmaps=!0;x.needsUpdate=!0;const a={skyRace:{value:0},coast:{value:new le},sea:{value:new ae},ripples:{value:x},horizon:{value:0},night:{value:0},aspect:{value:1},drift:{value:0},travel:{value:0},tick:{value:0},focal:{value:1},playerX:{value:0},cameraX:{value:0},cameraZ:{value:0},height:{value:0},turn:{value:0},isAir:{value:0},turbo:{value:0}},H=new B(new N(2,2),new O({uniforms:a,depthWrite:!1,depthTest:!1,vertexShader:"varying vec2 pos; void main(){ pos = uv; gl_Position=vec4(position.xy,0.,1.); }",fragmentShader:ge}));H.frustumCulled=!1;H.renderOrder=-1;m.add(H);const w=new Map,be=new re,R=new Map;async function ke(s){const e=g[s].id;if(!w.has(e)){if(!R.has(e)){const c=be.loadAsync("/ocean-racing-play/"+e+(s===Y||g[s].hazard?".jpg":".png")).then(n=>{w.set(e,n),X.initTexture(n),g[U].id===e&&(a.coast.value=n)}).finally(()=>R.delete(e));R.set(e,c)}return R.get(e)}}let h,U=0;function ze(s,e){const c=g[s];U=s;const n=s===Y;a.skyRace.value=Number(n),o.rotation.x=-Math.atan(n?.105:.26),n&&!h&&(h=ee(),m.add(h.whale)),h&&(h.whale.visible=n),w.has(c.id)||ke(s).catch(()=>{}),a.coast.value=w.get(c.id)??w.get(g[_].id);for(const[r,l]of w)r===g[_].id||r===c.id||r===g[s+1]?.id||(l.dispose(),w.delete(r));a.horizon.value=c.horizon,a.night.value=Number(e),a.sea.value.setHex(c.sea[Number(e)],te),m.fog.color.set(e?803192:9366271),W.color.set(e?12240895:16775935),W.groundColor.set(e?4747976:10018047),T.color.set(e?9560063:16774877),A.color.set(e?c.id==="miami"?16728765:7400191:16775134),A.intensity=e?4:2.6}const Z=new ne,v=new Float32Array(1650*3),f=Float32Array.from(v,()=>Math.random());Z.setAttribute("position",new we(v,3));const y=32,V=new Uint8Array(y*y*4).fill(255);for(let s=0;s<y;s++)for(let e=0;e<y;e++)V[(s*y+e)*4+3]=255*F.smoothstep(16-Math.hypot(e-15.5,s-15.5),0,8);const E=new q(V,y,y);E.needsUpdate=!0;const z=new se(Z,new ve({map:E,color:15859711,size:.055,transparent:!0,opacity:.74,depthWrite:!1}));z.frustumCulled=!1;m.add(z);const S=new B(new N(4,3.5),new O({uniforms:{tick:a.tick,ripples:a.ripples},transparent:!0,depthWrite:!1,vertexShader:"varying vec2 pos; void main(){ pos = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }",fragmentShader:ye}));S.renderOrder=1;m.add(S);new ResizeObserver(()=>{X.setPixelRatio(Math.min(devicePixelRatio,2,1600/d.clientHeight)),X.setSize(d.clientWidth,d.clientHeight,!1),o.aspect=d.clientWidth/d.clientHeight,a.aspect.value=o.aspect,o.updateProjectionMatrix()}).observe(d);let p=0,C=0,u=0;function Se(s,e,c,n,r,l,L,J,D,P,K){p+=s,C=(C+c*s)%8192,u=F.damp(u,Number(L||J),6,s);const b=F.clamp((c-14)/36,0,1);if(o.fov=58+b*6+u*5+(D?l*4.5:0),o.position.set(n*.66+P*l*.22,3.67+l*.57,e?8.82:6.85),U===Y&&h){o.fov=62+b*6+u*7,o.position.set(n*.75,3.2+l*1.04,e?8.4:7.3);const t=32*Math.tan(Math.PI*o.fov/360)*2*o.aspect/16.5,i=h.whale;i.scale.setScalar(t),i.position.x=F.damp(i.position.x,o.position.x+K*.75,2.4,s),i.position.y=o.position.y+6+b*1.6+.65*Math.sin(p*1.52),i.position.z=o.position.z-32,i.rotation.set(.12,.18+.14*Math.cos(p*.87),.025+.08*Math.sin(p*1.51)),h.swim(p)}if(o.updateProjectionMatrix(),M.position.set(n,l+.028*Math.sin(p*6),0),M.rotation.set(.025*Math.sin(p*5)+l*.13,D*Math.PI*2-r*.23-(e?.36:.035),-r*.24-(e?.14:0)),k.visible=P!==0,k.visible&&(k.position.set(n+P*2.05,l*1.35,-.3-2.4*D),k.rotation.set((.5-D)*2,P*.94,0,"YXZ")),xe.rotation.z=-r*.18+.034*Math.sin(p*3),a.travel.value=C,a.tick.value=p,a.drift.value=n*.005+.011*Math.sin(C*.012),a.playerX.value=n,a.cameraX.value=o.position.x,a.cameraZ.value=o.position.z,a.height.value=o.position.y,a.focal.value=o.projectionMatrix.elements[5]/2,a.turn.value=r,a.turbo.value=b*.55+u*.45,a.isAir.value=Math.min(1,l*4),S.visible=L,L&&(S.position.set(n-r*.27,M.position.y+.59,1.24),S.rotation.set(-1.29+l*.2,-r*.22,0,"YXZ")),z.visible=l<.25,z.position.x=n,z.visible){for(let t=0;t<v.length;t+=3){const i=(f[t]+p*(1.9+f[t+2]))%1,Q=t%2?1:-1;if(t%5===0){v[t]=(f[t+2]-.5)*(.15+i*.54)-r*(i+.17)+(e?-.41-.53*i:-.04),v[t+1]=.1+f[t+1]*.21*i,v[t+2]=1.16+i*1.28;continue}v[t]=Q*(.48+i*(.48+f[t+1]*1.24+u*.42+b*.36))-r*i,v[t+1]=i*(1-i)*(f[t+2]*3.25+u+b)+.02,v[t+2]=i*(1.55+f[t+1]*1.2)+f[t+2]*.44}Z.attributes.position.needsUpdate=!0}X.render(m,o)}export{ze as daylight,Se as draw,ke as loadCoast,m as scene};
