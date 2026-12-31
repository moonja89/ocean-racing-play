import{S as ie,W as ne,P as re,w as le,H as ce,D as I,x as pe,F as fe,y as q,R as ve,z as he,L as me,A as de,C as ue,T as we,B as E,E as J,I as K,J as ge,K as ye,N as xe,M as A,O as be,Q as ke,c as x,U as Me,d as Q,V as ze,a as Z}from"./models-Cp2AX9Vl.js";const De=`uniform sampler2D coast, ripples;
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
`,Se=`uniform float tick;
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
`;function Re(w){const f=new ie,M=new ne({canvas:w,antialias:!0,powerPreference:"high-performance"}),o=new re(58,.5,.1,145);o.rotation.x=-Math.atan(.26);const{boat:z,otter:$}=le();z.scale.set(.94,.82,.87);const L=new ce(16775935,10018047,1.9),W=new I(16774877,2.3);W.position.set(4,6,2);const P=new I(16775134,2.6);P.position.set(-3,3,-4);const b=pe();b.scale.setScalar(.79),f.add(L,W,P,z,b),f.fog=new fe(9366271,45,97);const _=new Uint8Array(16384*2);crypto.getRandomValues(_);const h=new q(_,128,128,ve);h.wrapS=h.wrapT=he,h.magFilter=me,h.minFilter=de,h.generateMipmaps=!0,h.needsUpdate=!0;const t={skyRace:{value:0},coast:{value:new we},sea:{value:new ue},ripples:{value:h},horizon:{value:0},night:{value:0},aspect:{value:1},drift:{value:0},travel:{value:0},tick:{value:0},focal:{value:1},playerX:{value:0},cameraX:{value:0},cameraZ:{value:0},height:{value:0},turn:{value:0},isAir:{value:0},turbo:{value:0}},Y=new E(new J(2,2),new K({uniforms:t,depthWrite:!1,depthTest:!1,vertexShader:"varying vec2 pos; void main(){ pos = uv; gl_Position=vec4(position.xy,0.,1.); }",fragmentShader:De}));Y.frustumCulled=!1,Y.renderOrder=-1,f.add(Y);let G=!1;const m=new Map,j=new ge,R=new Map;async function N(a){const e=x[a].id;if(!m.has(e)){if(!R.has(e)){const c=j.loadAsync("/ocean-racing-play/"+e+(a===Z||x[a].hazard?".jpg":".png")).then(i=>{if(G)return i.dispose();m.set(e,i),M.initTexture(i),x[T].id===e&&(t.coast.value=i)}).finally(()=>R.delete(e));R.set(e,c)}return R.get(e)}}let d,T=0;function ee(a,e){const c=x[a];T=a;const i=a===Z;t.skyRace.value=Number(i),o.rotation.x=-Math.atan(i?.105:.26),i&&!d&&(d=Me(),f.add(d.whale)),d&&(d.whale.visible=i),m.has(c.id)||N(a).catch(()=>{}),t.coast.value=m.get(c.id)??m.get(x[Q].id);for(const[r,l]of m)r===x[Q].id||r===c.id||r===x[a+1]?.id||(l.dispose(),m.delete(r));t.horizon.value=c.horizon,t.night.value=Number(e),t.sea.value.setHex(c.sea[Number(e)],ze),f.fog.color.set(e?803192:9366271),L.color.set(e?12240895:16775935),L.groundColor.set(e?4747976:10018047),W.color.set(e?9560063:16774877),P.color.set(e?c.id==="miami"?16728765:7400191:16775134),P.intensity=e?4:2.6}const U=new ye,v=new Float32Array(1650*3),u=Float32Array.from(v,()=>Math.random());U.setAttribute("position",new xe(v,3));const g=32,O=new Uint8Array(g*g*4).fill(255);for(let a=0;a<g;a++)for(let e=0;e<g;e++)O[(a*g+e)*4+3]=255*A.smoothstep(16-Math.hypot(e-15.5,a-15.5),0,8);const V=new q(O,g,g);V.needsUpdate=!0;const D=new be(U,new ke({map:V,color:15859711,size:.055,transparent:!0,opacity:.74,depthWrite:!1}));D.frustumCulled=!1,f.add(D);const S=new E(new J(4,3.5),new K({uniforms:{tick:t.tick,ripples:t.ripples},transparent:!0,depthWrite:!1,vertexShader:"varying vec2 pos; void main(){ pos = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }",fragmentShader:Se}));S.renderOrder=1,f.add(S);const B=new ResizeObserver(()=>{M.setPixelRatio(Math.min(devicePixelRatio,2,1600/w.clientHeight)),M.setSize(w.clientWidth,w.clientHeight,!1),o.aspect=w.clientWidth/w.clientHeight,t.aspect.value=o.aspect,o.updateProjectionMatrix()});B.observe(w);let p=0,C=0,y=0;function te(a,e,c,i,r,l,H,ae,F,X,oe){p+=a,C=(C+c*a)%8192,y=A.damp(y,Number(H||ae),6,a);const k=A.clamp((c-14)/36,0,1);if(o.fov=58+k*6+y*5+(F?l*4.5:0),o.position.set(i*.66+X*l*.22,3.67+l*.57,e?8.82:6.85),T===Z&&d){o.fov=62+k*6+y*7,o.position.set(i*.75,3.2+l*1.04,e?8.4:7.3);const s=32*Math.tan(Math.PI*o.fov/360)*2*o.aspect/16.5,n=d.whale;n.scale.setScalar(s),n.position.x=A.damp(n.position.x,o.position.x+oe*.75,2.4,a),n.position.y=o.position.y+6+k*1.6+.65*Math.sin(p*1.52),n.position.z=o.position.z-32,n.rotation.set(.12,.18+.14*Math.cos(p*.87),.025+.08*Math.sin(p*1.51)),d.swim(p)}if(o.updateProjectionMatrix(),z.position.set(i,l+.028*Math.sin(p*6),0),z.rotation.set(.025*Math.sin(p*5)+l*.13,F*Math.PI*2-r*.23-(e?.36:.035),-r*.24-(e?.14:0)),b.visible=X!==0,b.visible&&(b.position.set(i+X*2.05,l*1.35,-.3-2.4*F),b.rotation.set((.5-F)*2,X*.94,0,"YXZ")),$.rotation.z=-r*.18+.034*Math.sin(p*3),t.travel.value=C,t.tick.value=p,t.drift.value=i*.005+.011*Math.sin(C*.012),t.playerX.value=i,t.cameraX.value=o.position.x,t.cameraZ.value=o.position.z,t.height.value=o.position.y,t.focal.value=o.projectionMatrix.elements[5]/2,t.turn.value=r,t.turbo.value=k*.55+y*.45,t.isAir.value=Math.min(1,l*4),S.visible=H,H&&(S.position.set(i-r*.27,z.position.y+.59,1.24),S.rotation.set(-1.29+l*.2,-r*.22,0,"YXZ")),D.visible=l<.25,D.position.x=i,D.visible){for(let s=0;s<v.length;s+=3){const n=(u[s]+p*(1.9+u[s+2]))%1,se=s%2?1:-1;if(s%5===0){v[s]=(u[s+2]-.5)*(.15+n*.54)-r*(n+.17)+(e?-.41-.53*n:-.04),v[s+1]=.1+u[s+1]*.21*n,v[s+2]=1.16+n*1.28;continue}v[s]=se*(.48+n*(.48+u[s+1]*1.24+y*.42+k*.36))-r*n,v[s+1]=n*(1-n)*(u[s+2]*3.25+y+k)+.02,v[s+2]=n*(1.55+u[s+1]*1.2)+u[s+2]*.44}U.attributes.position.needsUpdate=!0}M.render(f,o)}return{scene:f,loadCoast:N,daylight:ee,draw:te,dispose(){G=!0,B.disconnect();for(const a of m.values())a.dispose();h.dispose(),M.dispose()}}}export{Re as createView};
