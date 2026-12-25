import{a as e,n as t,t as n}from"./jsx-runtime-Wy9s6hX0.js";import{d as r,f as i,u as a}from"./rtx5090-model-CLt0VaAS.js";var o=e(t(),1),s=`
attribute vec3 aPos;
attribute vec3 aNormal;
attribute vec2 aUv;
attribute float aMat;
attribute float aAo;
uniform mat4 uProj;
uniform mat4 uModel;
varying vec3 vWorldPos;
varying vec3 vLocalPos;
varying vec3 vWorldNormal;
varying vec2 vUv;
varying float vMat;
varying float vAo;

void main() {
  vec4 wp = uModel * vec4(aPos, 1.0);
  vWorldPos = wp.xyz;
  vLocalPos = aPos;
  vWorldNormal = normalize((uModel * vec4(aNormal, 0.0)).xyz);
  vUv = aUv;
  vMat = aMat;
  vAo = aAo;
  gl_Position = uProj * wp;
}
`,c=`
precision highp float;

varying vec3 vWorldPos;
varying vec3 vLocalPos;
varying vec3 vWorldNormal;
varying vec2 vUv;
varying float vMat;
varying float vAo;

uniform sampler2D uTex;
uniform float uTime;
uniform float uPassGlass;

const float PI = 3.14159265359;

vec3 studioEnv(vec3 R, float rough) {
  float upGrad    = smoothstep(-0.35, 0.92, R.y);
  float frontFill = smoothstep(-0.20, 0.88, R.z);

  float stripA = smoothstep(0.68 - rough * 0.22, 0.98, dot(R, normalize(vec3(-0.46, 0.82, 0.34))));
  float stripB = smoothstep(0.72 - rough * 0.22, 0.98, dot(R, normalize(vec3( 0.62, 0.56, 0.54))));
  float stripC = smoothstep(0.78 - rough * 0.18, 0.98, dot(R, normalize(vec3( 0.04, 0.24, 0.97))));
  float rimCool = smoothstep(0.52, 0.96, dot(R, normalize(vec3(-0.80, -0.18, 0.56))));

  vec3 col = mix(vec3(0.032, 0.035, 0.040), vec3(0.18, 0.19, 0.21), upGrad);
  col += vec3(0.10, 0.11, 0.12) * frontFill;
  col += vec3(0.86, 0.88, 0.92) * stripA * (1.20 - rough * 0.65);
  col += vec3(0.82, 0.85, 0.90) * stripB * (0.95 - rough * 0.50);
  col += vec3(0.84, 0.86, 0.90) * stripC * (0.48 - rough * 0.28);
  col += vec3(0.24, 0.38, 0.65) * rimCool * 0.08;
  return col;
}

vec3 evalLight(vec3 N, vec3 V, vec3 L, vec3 lightCol, vec3 albedo, float metallic, float rough, vec3 F0) {
  vec3 H = normalize(V + L);
  float NdotL = max(dot(N, L), 0.0);
  if (NdotL <= 0.0) return vec3(0.0);

  float NdotV = max(dot(N, V), 0.001);
  float NdotH = max(dot(N, H), 0.0);
  float HdotV = max(dot(H, V), 0.0);

  float a = rough * rough;
  float a2 = a * a;
  float denom = (NdotH * NdotH * (a2 - 1.0) + 1.0);
  float D = a2 / (PI * denom * denom + 0.0001);

  float k = (rough + 1.0) * (rough + 1.0) / 8.0;
  float G = (NdotV / (NdotV * (1.0 - k) + k)) * (NdotL / (NdotL * (1.0 - k) + k));

  vec3 F = F0 + (1.0 - F0) * pow(1.0 - HdotV, 5.0);

  vec3 spec = (D * G * F) / (4.0 * NdotV * NdotL + 0.001);
  vec3 kD = (vec3(1.0) - F) * (1.0 - metallic);
  return (kD * albedo / PI + spec) * lightCol * NdotL;
}

float hash21(vec2 p) {
  p = fract(p * vec2(123.34, 456.21));
  p += dot(p, p + 45.32);
  return fract(p.x * p.y);
}

// Live 60fps Animated Video Playback on the 14.9" HYTE Nexus Corner IPS Display:
// Flowing liquid-chrome cyber aurora ribbons + rising micro energy embers + animated spectrum wave
vec3 nexusVideo(vec2 uv, float t) {
  vec3 bg = mix(vec3(0.010, 0.014, 0.024), vec3(0.028, 0.044, 0.088), smoothstep(0.0, 1.0, uv.y));

  // Multiple counter-drifting volumetric silk plasma waves (looks like an animated 4K loop video!)
  for (int i = 0; i < 4; i++) {
    float fi = float(i);
    float speed = 0.42 + fi * 0.14;
    float waveX = 0.50
      + 0.30 * sin(uv.y * (3.6 + fi * 1.1) - t * speed + fi * 1.7)
      + 0.14 * cos(uv.y * 6.8 + t * (speed * 0.7) + fi);
    float d = abs(uv.x - waveX);
    float ribbon = exp(-d * d * (26.0 + fi * 8.0));
    float core = exp(-d * d * (180.0 + fi * 40.0));
    vec3 colA = mix(vec3(0.06, 0.28, 0.96), vec3(0.04, 0.82, 0.98), 0.5 + 0.5 * sin(t * 0.6 + fi * 1.5 + uv.y * 2.2));
    bg += colA * ribbon * 0.46 + vec3(0.72, 0.90, 1.00) * core * 0.34;
  }

  // Soft rising holographic embers inside the vertical canvas
  vec2 grid = uv * vec2(8.0, 26.0) - vec2(0.0, t * 1.8);
  vec2 gid = floor(grid);
  vec2 gf = fract(grid) - 0.5;
  float h = hash21(gid);
  if (h > 0.78) {
    vec2 jitter = vec2(hash21(gid + 7.1) - 0.5, hash21(gid + 19.3) - 0.5) * 0.45;
    float dDot = length(gf - jitter);
    float spark = exp(-dDot * dDot * 52.0) * (0.4 + 0.6 * sin(t * 3.5 + h * 18.0));
    bg += vec3(0.32, 0.78, 1.0) * spark * 0.75;
  }

  // Animated media/telemetry equalizer visualizer bars in the lower card window (v in 0.18..0.32)
  if (uv.y > 0.19 && uv.y < 0.30 && uv.x > 0.16 && uv.x < 0.84) {
    float bx = (uv.x - 0.16) / 0.68;
    float colIdx = floor(bx * 18.0);
    float barFrac = fract(bx * 18.0);
    float barH = 0.22 + 0.75 * abs(sin(t * 4.2 + colIdx * 0.75) * cos(t * 2.1 - colIdx * 0.4));
    float localY = (uv.y - 0.19) / 0.11;
    if (barFrac > 0.22 && barFrac < 0.78 && localY < barH) {
      vec3 eqCol = mix(vec3(0.14, 0.52, 1.0), vec3(0.18, 0.95, 1.0), localY);
      bg += eqCol * 0.72;
    }
  }

  // Subtle dark OLED-edge bezel vignette
  float edge = smoothstep(0.0, 0.08, uv.x) * smoothstep(1.0, 0.92, uv.x)
             * smoothstep(0.0, 0.04, uv.y) * smoothstep(1.0, 0.96, uv.y);
  return bg * mix(0.28, 1.0, edge);
}

void main() {
  int mid = int(floor(vMat + 0.5));
  if (uPassGlass < 0.5 && mid == 5) discard;
  if (uPassGlass > 0.5 && mid != 5) discard;

  vec3 N = normalize(vWorldNormal);
  if (!gl_FrontFacing) N = -N;
  vec3 V = normalize(-vWorldPos);

  if (mid == 5) {
    vec3 R = reflect(-V, N);
    float NdotV = max(dot(N, V), 0.0);
    float fresnel = 0.03 + 0.97 * pow(1.0 - NdotV, 5.2);
    vec3 envRefl = studioEnv(R, 0.03);
    float sheenBand = exp(-pow((vUv.x * 0.85 - vUv.y * 0.55 - 0.14) * 4.8, 2.0)) * 0.16;
    vec3 col = vec3(0.008, 0.009, 0.011) + envRefl * (fresnel * 0.72 + 0.035) + vec3(0.70, 0.76, 0.85) * sheenBand;
    col = (col * (2.51 * col + 0.03)) / (col * (2.43 * col + 0.59) + 0.14);
    col = pow(clamp(col, 0.0, 1.0), vec3(1.0 / 2.2));
    float alpha = clamp(0.11 + fresnel * 0.44 + sheenBand * 0.18, 0.10, 0.48);
    gl_FragColor = vec4(col, alpha);
    return;
  }

  float ao = vAo;
  vec3 albedo = vec3(0.005, 0.0055, 0.0065);
  float metallic = 0.08;
  float rough = 0.48;
  vec3 customF0 = vec3(0.014);
  vec3 emissive = vec3(0.0);

  if (mid == 0) {
    float grain = (hash21(floor(vLocalPos.xz * 280.0 + vLocalPos.y * 210.0)) - 0.5) * 0.001;
    albedo = vec3(0.004, 0.0043, 0.005) + grain;
    metallic = 0.05;
    rough = 0.54;
    customF0 = vec3(0.008);
  } else if (mid == 1) {
    float brush = sin(vLocalPos.x * 210.0 + vLocalPos.y * 32.0) * 0.0012;
    albedo = vec3(0.007, 0.008, 0.010) + brush;
    metallic = 0.24;
    rough = 0.38;
    customF0 = vec3(0.016);
  } else if (mid == 2) {
    // 14.9" Corner IPS Display playing live 60fps cyber-wave video behind frosted translucent Nexus HUD cards!
    vec2 suv = clamp((vUv - vec2(18.0 / 1024.0, 18.0 / 1024.0)) / vec2(320.0 / 1024.0, 988.0 / 1024.0), 0.0, 1.0);
    vec3 videoCol = nexusVideo(suv, uTime);
    vec4 hud = texture2D(uTex, vUv);
    vec3 composite = mix(videoCol, hud.rgb, hud.a);
    albedo = vec3(0.002, 0.0025, 0.003);
    metallic = 0.03;
    rough = 0.06;
    customF0 = vec3(0.026);
    emissive = composite * 0.84;
  } else if (mid == 3) {
    vec4 t = texture2D(uTex, vUv);
    albedo = t.rgb * 0.24;
    metallic = 0.16;
    rough = 0.42;
    customF0 = vec3(0.018);
    float isSlot = 1.0 - smoothstep(0.02, 0.07, dot(t.rgb, vec3(0.333)));
    ao *= mix(1.0, 0.12, isSlot);
  } else if (mid == 4) {
    // Machined brushed stainless steel / titanium captive thumbscrews, panel bolts & ball-stud pins
    float knurl = sin(vLocalPos.x * 360.0 + vLocalPos.y * 360.0 + vLocalPos.z * 360.0) * 0.03;
    albedo = vec3(0.56, 0.60, 0.66) + knurl;
    metallic = 0.94;
    rough = 0.20;
    customF0 = albedo;
  } else if (mid == 6) {
    albedo = vec3(0.08, 0.35, 0.72);
    metallic = 0.08;
    rough = 0.25;
    customF0 = vec3(0.03);
    emissive = vec3(0.14, 0.44, 0.84) * 0.46;
  } else if (mid == 7) {
    albedo = vec3(0.0035, 0.004, 0.0048);
    metallic = 0.04;
    rough = 0.46;
    customF0 = vec3(0.012);
  } else if (mid == 8) {
    albedo = vec3(0.003, 0.0035, 0.0042);
    metallic = 0.05;
    rough = 0.12;
    customF0 = vec3(0.038);
  } else if (mid == 9) {
    albedo = vec3(0.56, 0.44, 0.18);
    metallic = 0.90;
    rough = 0.22;
    customF0 = albedo;
  }

  float sweep = sin(uTime * 0.85 - 0.2);
  vec3 L1 = normalize(vec3(-2.4 + sweep * 1.4, 4.8, 3.8));
  vec3 L2 = normalize(vec3( 3.6, 2.2, 4.0));
  vec3 L3 = normalize(vec3(-1.8, -1.8, 3.6));

  vec3 color = vec3(0.0);
  color += evalLight(N, V, L1, vec3(1.65, 1.68, 1.72), albedo, metallic, rough, customF0);
  color += evalLight(N, V, L2, vec3(0.95, 0.97, 1.02), albedo, metallic, rough, customF0);
  color += evalLight(N, V, L3, vec3(0.24, 0.30, 0.42), albedo, metallic, rough, customF0);

  vec3 R = reflect(-V, N);
  float NdotV = max(dot(N, V), 0.0);
  vec3 F = customF0 + (1.0 - customF0) * pow(1.0 - NdotV, 5.0);
  vec3 envSpec = studioEnv(R, rough) * F * (1.0 - rough * 0.45);
  vec3 ambientDiff = albedo * vec3(0.22, 0.23, 0.26) * (1.0 - metallic);

  color = (color + envSpec + ambientDiff) * ao + emissive;

  float softboxOffset = (R.y - 0.44 - sweep * 0.08) * 7.5;
  float softbox = exp(-softboxOffset * softboxOffset) * smoothstep(-0.48, 0.74, R.z);
  color += vec3(0.84, 0.88, 0.94) * softbox * customF0 * (1.0 - rough) * 0.32;

  float rim = pow(1.0 - NdotV, 3.8);
  color += vec3(0.16, 0.20, 0.28) * rim * 0.14 * ao;

  if (mid == 0 || mid == 7) {
    color *= 0.18;
  } else if (mid == 1) {
    color *= 0.42;
  }

  color = (color * (2.51 * color + 0.03)) / (color * (2.43 * color + 0.59) + 0.14);
  color = pow(clamp(color, 0.0, 1.0), vec3(1.0 / 2.2));

  gl_FragColor = vec4(color, 1.0);
}
`;function l(e,t,n,r,i,a){e.beginPath(),e.moveTo(t+a,n),e.lineTo(t+r-a,n),e.quadraticCurveTo(t+r,n,t+r,n+a),e.lineTo(t+r,n+i-a),e.quadraticCurveTo(t+r,n+i,t+r-a,n+i),e.lineTo(t+a,n+i),e.quadraticCurveTo(t,n+i,t,n+i-a),e.lineTo(t,n+a),e.quadraticCurveTo(t,n,t+a,n),e.closePath()}function u(){let e=document.createElement(`canvas`);e.width=1024,e.height=1024;let t=e.getContext(`2d`);t.clearRect(0,0,1024,1024);let n=(e,n,r=.52)=>{l(t,44,e,268,n,12),t.fillStyle=`rgba(6, 9, 15, ${r})`,t.fill(),t.strokeStyle=`rgba(185, 210, 245, 0.24)`,t.lineWidth=1.25,t.stroke()};n(64,114,.48),t.beginPath(),t.arc(178,121,21,0,Math.PI*2),t.strokeStyle=`rgba(210,225,245,0.22)`,t.lineWidth=2.5,t.stroke(),t.beginPath(),t.arc(178,121,21,-Math.PI*.45,Math.PI*.85),t.strokeStyle=`rgba(125, 211, 252, 0.90)`,t.lineWidth=2.5,t.stroke(),n(194,114,.48),t.beginPath(),t.arc(178,251,21,0,Math.PI*2),t.strokeStyle=`rgba(210,225,245,0.22)`,t.lineWidth=2.5,t.stroke(),t.beginPath(),t.arc(178,251,21,-Math.PI*.5,Math.PI*1.15),t.strokeStyle=`rgba(111, 155, 255, 0.90)`,t.lineWidth=2.5,t.stroke(),n(324,88,.52),l(t,66,363,224,6,3),t.fillStyle=`rgba(255,255,255,0.16)`,t.fill(),l(t,66,363,224*.7,6,3),t.fillStyle=`rgba(232,242,255,0.88)`,t.fill(),n(428,110,.56),t.fillStyle=`rgba(240, 246, 255, 0.92)`,t.font=`600 22px 'Segoe UI', sans-serif`,t.textAlign=`center`,t.fillText(`01:09PM`,178,490),n(554,110,.56),t.fillStyle=`rgba(220, 232, 248, 0.86)`,t.font=`600 21px 'Segoe UI', sans-serif`,t.textAlign=`center`,t.fillText(`10:09AM`,178,616),n(680,112,.14),t.beginPath(),t.arc(286,702,5,0,Math.PI*2),t.fillStyle=`rgba(56, 189, 248, 0.92)`,t.fill(),n(808,122,.5),l(t,62,826,40,40,8),t.fillStyle=`rgba(56, 189, 248, 0.65)`,t.fill();for(let e=0;e<4;e++)t.beginPath(),t.arc(130+e*42,846,5.5,0,Math.PI*2),t.fillStyle=e===0?`rgba(185,215,250,0.68)`:`rgba(255,255,255,0.28)`,t.fill();for(let e=0;e<5;e++)t.beginPath(),t.arc(84+e*46,900,5,0,Math.PI*2),t.fillStyle=`rgba(215,230,248,0.40)`,t.fill();t.fillStyle=`#14161b`,t.fillRect(372,20,628,500),t.save(),t.beginPath(),t.rect(372,20,628,500),t.clip();let r=596/12;for(let e=0;e<12;e++)for(let n=0;n<26;n++){let i=388+e*r,a=36+n*18;t.beginPath(),t.moveTo(i+5,a+2),t.lineTo(i+r-6,a+6),t.lineTo(i+r-6,a+18-3),t.lineTo(i+5,a+18-7),t.closePath(),t.fillStyle=`#020304`,t.fill(),t.strokeStyle=`rgba(110, 120, 138, 0.16)`,t.lineWidth=.8,t.stroke()}t.restore(),t.fillStyle=`#121419`,t.fillRect(372,545,628,459);for(let e=0;e<22;e++)for(let n=0;n<16;n++){let r=386+e*27.272727272727273,i=559+n*26.9375;t.fillStyle=`#020304`,t.fillRect(r+3,i+3,21.272727272727273,20.9375),t.strokeStyle=`rgba(105, 115, 132, 0.14)`,t.lineWidth=.7,t.strokeRect(r+3,i+3,21.272727272727273,20.9375)}return e}var d=class{verts=[];pushV(e,t,n,r,i=1){this.verts.push(e[0],e[1],e[2],t[0],t[1],t[2],n[0],n[1],r,i)}addQuad(e,t,n,r,i,a,o,s,c,l,u=1){this.pushV(e,i,a,l,u),this.pushV(t,i,o,l,u),this.pushV(n,i,s,l,u),this.pushV(e,i,a,l,u),this.pushV(n,i,s,l,u),this.pushV(r,i,c,l,u)}addBox(e,t,n,r,i,a,o,s=1,c=[0,0,1,1],l){let u=r*.5,d=i*.5,f=a*.5,p=e-u,m=e+u,h=t-d,g=t+d,_=n-f,v=n+f,[y,b,x,S]=c,C=[[0,0],[1,0],[1,1],[0,1]],w=[[y,b],[x,b],[x,S],[y,S]],T=e=>l===`all`||l===e?w:C,E=T(`left`);this.addQuad([p,h,v],[m,h,v],[m,g,v],[p,g,v],[0,0,1],E[0],E[1],E[2],E[3],o,s);let D=T(`right`);this.addQuad([m,h,_],[p,h,_],[p,g,_],[m,g,_],[0,0,-1],D[0],D[1],D[2],D[3],o,s);let O=T(`front`);this.addQuad([m,h,v],[m,h,_],[m,g,_],[m,g,v],[1,0,0],O[0],O[1],O[2],O[3],o,s);let k=T(`back`);this.addQuad([p,h,_],[p,h,v],[p,g,v],[p,g,_],[-1,0,0],k[0],k[1],k[2],k[3],o,s);let A=T(`top`);this.addQuad([p,g,v],[m,g,v],[m,g,_],[p,g,_],[0,1,0],A[0],A[1],A[2],A[3],o,s);let j=T(`bottom`);this.addQuad([p,h,_],[m,h,_],[m,h,v],[p,h,v],[0,-1,0],j[0],j[1],j[2],j[3],o,s*.84)}addBolt(e,t,n,r,i,a=.032,o=.034,s=.075){let c=a*.44,l=(a,o,s)=>{let c=Math.cos(o)*a,l=Math.sin(o)*a;return r===`z`?[e+c,t+l,n+s*i]:r===`x`?[e+s*i,t+c,n+l]:[e+c,t+s*i,n+l]},u=r===`z`?[0,0,i]:r===`x`?[i,0,0]:[0,i,0];for(let e=0;e<12;e++){let t=e/12*Math.PI*2,n=(e+1)/12*Math.PI*2,i=r===`z`?[Math.cos(t),Math.sin(t),0]:r===`x`?[0,Math.cos(t),Math.sin(t)]:[Math.cos(t),0,Math.sin(t)];this.addQuad(l(a,t,0),l(a,n,0),l(a,n,o),l(a,t,o),i,[0,0],[1,0],[1,1],[0,1],4,.96),this.pushV(l(0,0,o),u,[.5,.5],4,1),this.pushV(l(a,t,o),u,[1,0],4,.95),this.pushV(l(a,n,o),u,[1,1],4,.95),this.addQuad(l(c,t,-s),l(c,n,-s),l(c,n,0),l(c,t,0),i,[0,0],[1,0],[1,1],[0,1],1,.85)}}addBeveledPolygonY(e,t,n,r,i,a,o,s=1){let c=e.length;if(c<3)return;let l=0,u=0;for(let t of e)l+=t[0],u+=t[1];l/=c,u/=c;let d=0;for(let t=0;t<c;t++){let n=e[t],r=e[(t+1)%c];d+=n[0]*r[1]-r[0]*n[1]}let f=d>0?[...e].reverse():e,p=n-i,m=f.map(([e,t])=>{let n=e-l,i=t-u,a=Math.hypot(n,i)||1,o=Math.min(r,a*.45);return[e-n/a*o,t-i/a*o]});for(let e=1;e<c-1;e++){let r=m[0],i=m[e],c=m[e+1];this.pushV([r[0],n,r[1]],[0,1,0],[.5,.5],a,s),this.pushV([i[0],n,i[1]],[0,1,0],[.5,.5],a,s),this.pushV([c[0],n,c[1]],[0,1,0],[.5,.5],a,s);let l=f[0],u=f[e+1],d=f[e];this.pushV([l[0],t,l[1]],[0,-1,0],[.5,.5],o,s*.78),this.pushV([u[0],t,u[1]],[0,-1,0],[.5,.5],o,s*.78),this.pushV([d[0],t,d[1]],[0,-1,0],[.5,.5],o,s*.78)}for(let e=0;e<c;e++){let l=f[e],u=f[(e+1)%c],d=m[e],h=m[(e+1)%c],g=u[0]-l[0],_=u[1]-l[1],v=Math.hypot(g,_)||1,y=_/v,b=-g/v;this.addQuad([l[0],t,l[1]],[u[0],t,u[1]],[u[0],p,u[1]],[l[0],p,l[1]],[y,0,b],[0,0],[1,0],[1,1],[0,1],o,s*.92);let x=r/(Math.hypot(r,i)||1),S=i/(Math.hypot(r,i)||1);this.addQuad([l[0],p,l[1]],[u[0],p,u[1]],[h[0],n,h[1]],[d[0],n,d[1]],[y*S,x,b*S],[0,0],[1,0],[1,1],[0,1],a,s)}}addSculptedFan(e,t,n,r,i,a){let o=i===`y`?[0,a,0]:i===`z`?[0,0,a]:[a,0,0],s=r*2.08,c=r*.24,l=r*.36;for(let r of[-1,1])for(let a of[-1,1]){let o=r*(s*.5-l*.5),u=a*(s*.5-l*.5);i===`y`?this.addBox(e+o,t,n+u,l,c,l,0,.85):i===`z`?this.addBox(e+o,t+u,n,l,l,c,0,.85):this.addBox(e,t+o,n+u,c,l,l,0,.85)}let u=(r,a,o)=>{let s=Math.cos(a)*r,c=Math.sin(a)*r;return i===`y`?[e+s,t+o,n+c]:i===`z`?[e+s,t+c,n+o]:[e+o,t+s,n+c]},d=r*.88;for(let e=0;e<28;e++){let t=e/28*Math.PI*2,n=(e+1)/28*Math.PI*2;this.addQuad(u(d,t,c*.5),u(r,t,c*.5),u(r,n,c*.5),u(d,n,c*.5),o,[0,0],[1,0],[1,1],[0,1],0,.92),this.addQuad(u(r,t,-c*.5),u(r,n,-c*.5),u(r,n,c*.5),u(r,t,c*.5),o,[0,0],[1,0],[1,1],[0,1],7,.82),this.addQuad(u(d,n,-c*.5),u(d,t,-c*.5),u(d,t,c*.5),u(d,n,c*.5),o,[0,0],[1,0],[1,1],[0,1],7,.72)}let f=r*.27;for(let e=0;e<7;e++){let t=e/7*Math.PI*2,n=.54;for(let e=0;e<4;e++){let i=e/4,s=(e+1)/4,c=f+(r*.85-f)*i,l=f+(r*.85-f)*s,d=t+i*n,p=t+s*n,m=.45-.1*i,h=u(c,d,.016*a),g=u(l,p,.014*a),_=u(l,p+m,-.018*a),v=u(c,d+m*.82,-.014*a);this.addQuad(h,g,_,v,o,[0,0],[1,0],[1,1],[0,1],7,.92)}}for(let e=0;e<18;e++){let t=e/18*Math.PI*2,n=(e+1)/18*Math.PI*2;this.pushV(u(0,0,c*.25*a),o,[.5,.5],1,1),this.pushV(u(f,t,c*.18*a),o,[1,0],1,.94),this.pushV(u(f,n,c*.18*a),o,[1,1],1,.94)}}},f=-1.58,p=1.6,m=-1.09,h=1.09,g=1.02,_=.51,v=[[f,m],[p,m],[p,_],[g,h],[f,h]],y=[18/1024,18/1024,338/1024,1006/1024],b=[374/1024,506/1024,996/1024,1002/1024],x=[374/1024,22/1024,996/1024,476/1024];function S(e){let t=new d,n=n=>e?.(n,t.verts.length/10);n(`core-chassis`),t.addBox(-.24,.05,-.34,2.36,2.52,.04,0,.92),t.addBox(-.74,.44,-.312,.88,.96,.016,7,.62),t.addBox(-.74,.44,-.302,.46,.52,.012,1,.78);for(let e of[-1.24,-.34,.16])for(let n of[-.62,.18,.94])t.addBox(e,n,-.305,.022,.022,.022,9,.95);for(let e=0;e<3;e++)t.addBox(.06,.78-e*.6,-.31,.16,.4,.016,7,.5);t.addBox(.76,.05,-.32,.92,2.48,.036,3,.92,b,`all`),t.addBox(-1.55,.68,.36,.048,1.24,1.4,3,.92,b,`all`),t.addBox(-1.55,1.32,.36,.052,.06,1.46,0,.95),t.addBox(-1.55,-1.24,.36,.052,.06,1.46,0,.95),t.addBox(-1.55,-.02,.68,.046,.14,.62,7,.68);for(let e=0;e<7;e++)t.addBox(-1.545,-.24-e*.135,.76,.024,.088,.46,3,.92,x,`all`),t.addBox(-1.54,-.24-e*.135,.51,.014,.095,.018,1,.85);for(let e=0;e<4;e++)t.addBox(-1.545,-.62,.04+e*.105,.024,.82,.068,1,.92),t.addBox(-1.525,-.2,.04+e*.105,.024,.028,.028,4,.98);t.addBox(-1.54,.05,1.055,.065,2.58,.065,0,.95),t.addBox(1.565,.05,-1.055,.065,2.58,.065,0,.95),t.addBox(-1.54,.05,-1.055,.065,2.58,.065,0,.95),n(`top-cap`),t.addBox(-.08,1.375,0,2.94,.018,2.04,7,.45),t.addBeveledPolygonY(v,1.385,1.58,.042,.042,0,0,1),t.addBox(-.22,1.582,-.04,2.28,.008,1.46,3,.94,b,`top`),n(`top-bracket`),t.addBox(-.16,1.31,.18,2.34,.064,.8,1,.9);for(let e=0;e<3;e++)t.addSculptedFan(-.94+e*.78,1.23,.18,.35,`y`,-1);n(`bottom-deck`),t.addBeveledPolygonY(v,-1.49,-1.26,.038,.036,0,0,.98),t.addBox(-.32,-1.257,.24,1.94,.008,1.08,3,.92,x,`top`),t.addBox(-.14,-1.535,-.78,2.48,.09,.28,7,.72),t.addBox(-.24,-1.535,.72,2.18,.09,.26,7,.72);{let e=.4850000000000001,n=-.4850000000000002,r=Math.hypot(e,n)||1,i=e/r,a=n/r,o=.4850000000000002/r,s=e/r,c=(r,c,l,u,d)=>{let f=1.1+e*r+o*u,p=1.0750000000000002+n*r+s*u,m=-1.375;t.addQuad([f-i*c,m-l,p-a*c],[f+i*c,m-l,p+a*c],[f+i*c,m+l,p+a*c],[f-i*c,m+l,p-a*c],[o,0,s],[0,0],[1,0],[1,1],[0,1],d,1)};c(.14,.015,.015,.009,4),c(.14,.01,.01,.01,6),c(.32,.025,.011,.009,4),c(.32,.02,.007,.01,7),c(.5,.024,.012,.009,4),c(.5,.017,.007,.01,7),c(.68,.025,.011,.009,4),c(.68,.02,.007,.01,7),c(.84,.011,.011,.009,4),c(.84,.006,.006,.01,7)}n(`bottom-filter`),t.addBox(-.28,-1.36,.24,1.92,.032,1.02,1,.85);for(let e=0;e<3;e++)t.addSculptedFan(-.9+e*.64,-1.31,.24,.3,`y`,1);n(`riser-kit`),t.addBox(-.52,-.58,.24,1.12,.11,.34,0,.96),t.addBox(-.52,-.522,.24,1.04,.018,.12,1,.92),t.addBox(-.52,-.51,.24,.86,.016,.042,7,.72),t.addBox(-.04,-.506,.24,.055,.024,.056,4,.95),t.addBox(-.72,-.36,-.06,.28,.34,.02,7,.72),t.addBox(-.34,-.36,-.06,.28,.34,.02,7,.72),t.addBox(-.72,-.2,-.2,.28,.02,.26,7,.72),t.addBox(-.34,-.2,-.2,.28,.02,.26,7,.72),n(`psu-chamber`),t.addBox(-.98,-.78,-.72,1.04,.88,.62,0,.94),t.addBox(-.98,-.78,-1.032,.78,.68,.008,3,.92,x,`right`),t.addBox(-.96,.38,-.72,.76,.48,.18,1,.9),t.addBox(-.96,.96,-.72,.76,.42,.18,1,.9),t.addBox(.18,.04,-.68,.2,2.24,.1,7,.82),n(`side-fans`),t.addBox(.74,.05,-.44,.78,2.34,.042,1,.9);for(let e=0;e<3;e++)t.addSculptedFan(.74,-.72+e*.76,-.4,.35,`z`,1);n(`right-panel`),t.addBox(-.02,.05,-1.075,3.04,2.58,.042,0,.96),t.addBox(-.92,-.4,-1.098,.94,1.24,.008,3,.94,b,`right`),t.addBox(.72,.05,-1.098,.82,2.28,.008,3,.94,b,`right`),n(`touch-screen`);{let e=g,n=h,r=p,i=_,a=.5800000000000001,o=-.5800000000000001,s=Math.hypot(a,o)||1,c=.5800000000000001/s,l=a/s,u=-1.26,d=1.385,f=.052,m=e-c*f,v=n-l*f,b=r-c*f,x=i-l*f;t.addQuad([e,u,n],[r,u,i],[r,d,i],[e,d,n],[c,0,l],[0,0],[1,0],[1,1],[0,1],8,.98),t.addQuad([b,u,x],[m,u,v],[m,d,v],[b,d,x],[-c,0,-l],[0,0],[1,0],[1,1],[0,1],1,.88),t.addQuad([e,u,n],[e,d,n],[m,d,v],[m,u,v],[-.5800000000000001/s,0,.5800000000000001/s],[0,0],[1,0],[1,1],[0,1],8,.9),t.addQuad([r,d,i],[r,u,i],[b,u,x],[b,d,x],[a/s,0,o/s],[0,0],[1,0],[1,1],[0,1],8,.9),t.addQuad([e,d,n],[r,d,i],[b,d,x],[m,d,v],[0,1,0],[0,0],[1,0],[1,1],[0,1],8,.95),t.addQuad([m,u,v],[b,u,x],[r,u,i],[e,u,n],[0,-1,0],[0,0],[1,0],[1,1],[0,1],8,.84);let S=.056,C=e+a/s*S+c*.008,w=n+o/s*S+l*.008,T=r-a/s*S+c*.008,E=i-o/s*S+l*.008,D=-1.215,O=1.34,[k,A,j,M]=y;t.addQuad([C,D,w],[T,D,E],[T,O,E],[C,O,w],[c,0,l],[k,A],[j,A],[j,M],[k,M],2,1)}n(`left-glass`),t.addBox(-.27,1.352,1.0750000000000002,2.54,.056,.028,8,.96),t.addBox(-.27,-1.238,1.0750000000000002,2.54,.056,.028,8,.96),t.addBox(-1.515,.057,1.0750000000000002,.05,2.54,.028,8,.96),t.addBox(.995,.057,1.0750000000000002,.038,2.54,.028,8,.96),t.addBox(-.26,.057,1.0750000000000002,2.47,2.52,.014,5,1),n(`front-glass`),t.addBox(1.5850000000000002,1.352,-.27,.028,.056,1.54,8,.96),t.addBox(1.5850000000000002,-1.238,-.27,.028,.056,1.54,8,.96),t.addBox(1.5850000000000002,.057,.492,.028,2.54,.038,8,.96),t.addBox(1.5850000000000002,.057,-1.025,.028,2.54,.05,8,.96),t.addBox(1.5850000000000002,.057,-.26,.014,2.52,1.47,5,1),n(`bolts-left`);for(let e of[-1.45,.92])for(let n of[-1.18,1.29])t.addBolt(e,n,1.092,`z`,1,.024,.026,.07);n(`bolts-front`);for(let e of[.43,-.96])for(let n of[-1.18,1.29])t.addBolt(1.602,n,e,`x`,1,.024,.026,.07);n(`bolts-top`);for(let e of[-1.42,.68])for(let n of[-.94,.94])t.addBolt(e,1.58,n,`y`,1,.026,.026,.08);n(`bolts-right`);for(let e of[-.88,.98])t.addBolt(-1.46,e,-1.092,`z`,-1,.028,.032,.075);return new Float32Array(t.verts)}var C=n();function w(e,t,n){let r=Math.max(0,Math.min(1,(e-t)/(n-t)));return r*r*(3-2*r)}function T(e,t,n,r,i){return Math.min(w(e,t,n),1-w(e,r,i))}function E(e){let t=e.createProgram();for(let[n,r]of[[e.VERTEX_SHADER,s],[e.FRAGMENT_SHADER,c]]){let i=e.createShader(n);e.shaderSource(i,r),e.compileShader(i),e.attachShader(t,i),e.deleteShader(i)}if(e.linkProgram(t),!e.getProgramParameter(t,e.LINK_STATUS))return e.deleteProgram(t),null;e.useProgram(t);let n=n=>e.getUniformLocation(t,n),o=n(`uProj`),l=n(`uModel`),d=n(`uTime`),f=n(`uPassGlass`),p=e.createTexture();e.bindTexture(e.TEXTURE_2D,p),e.pixelStorei(e.UNPACK_FLIP_Y_WEBGL,1),e.texImage2D(e.TEXTURE_2D,0,e.RGBA,e.RGBA,e.UNSIGNED_BYTE,u()),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_WRAP_S,e.CLAMP_TO_EDGE),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_WRAP_T,e.CLAMP_TO_EDGE),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_MIN_FILTER,e.LINEAR_MIPMAP_LINEAR),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_MAG_FILTER,e.LINEAR),e.generateMipmap(e.TEXTURE_2D);let m=e.getExtension(`EXT_texture_filter_anisotropic`)||e.getExtension(`WEBKIT_EXT_texture_filter_anisotropic`);if(m){let t=e.getParameter(m.MAX_TEXTURE_MAX_ANISOTROPY_EXT);e.texParameterf(e.TEXTURE_2D,m.TEXTURE_MAX_ANISOTROPY_EXT,Math.min(16,t))}e.enable(e.DEPTH_TEST);let h=[`aPos`,`aNormal`,`aUv`,`aMat`,`aAo`].map(n=>e.getAttribLocation(t,n)),g=[3,3,2,1,1],_=[],v=[],y=S((e,t)=>{v[v.length-1]?.part!==e&&v.push({part:e,first:t})});for(let e=0;e<v.length;e++)_.push({...v[e],count:(v[e+1]?.first??y.length/10)-v[e].first});let b=e.createBuffer();e.bindBuffer(e.ARRAY_BUFFER,b),e.bufferData(e.ARRAY_BUFFER,y,e.STATIC_DRAW);let x=()=>{e.bindBuffer(e.ARRAY_BUFFER,b);let t=0;h.forEach((n,r)=>{e.enableVertexAttribArray(n),e.vertexAttribPointer(n,g[r],e.FLOAT,!1,40,t),t+=g[r]*4})};return{draw(t,n,s,c){e.clear(e.COLOR_BUFFER_BIT|e.DEPTH_BUFFER_BIT),e.viewport(0,0,n,s);let u=n/s;e.uniformMatrix4fv(o,!1,r(.64,u,.1,45)),e.uniform1f(d,c);let p=T(t,.04,.16,.84,.95),m=T(t,.11,.27,.75,.87),h=T(t,.14,.31,.72,.85),g=T(t,.17,.35,.68,.82),v=T(t,.21,.39,.64,.79),y=T(t,.25,.43,.59,.75),b=Math.max(6.8,9.6/u)+3.15*g,S=i(0,-.08-.12*g,-b,.22+.08*g,-.42+.12*g-.44*t,0,1),C=e=>{let t=0,n=0,r=0,o=0,s=0;switch(e){case`bolts-left`:r=1.44*m+.38*p,t=-.26*m,s=.14*m;break;case`bolts-front`:t=1.42*m+.38*p,r=-.24*m,s=-.14*m;break;case`bolts-top`:n=1.06*g+.36*p;break;case`bolts-right`:r=-1.3*v-.38*p,s=-.1*v;break;case`left-glass`:r=1.44*m,t=-.26*m,s=.14*m;break;case`front-glass`:t=1.42*m,r=-.24*m,s=-.14*m;break;case`touch-screen`:t=1.12*h,r=.78*h,n=.06*h;break;case`top-cap`:n=1.06*g;break;case`top-bracket`:n=.58*y;break;case`bottom-deck`:n=-.86*g;break;case`bottom-filter`:n=-.45*y,r=.3*y;break;case`right-panel`:r=-1.3*v,s=-.1*v;break;case`psu-chamber`:r=-.72*y,t=-.24*y;break;case`side-fans`:r=.44*y,t=.28*y;break;case`riser-kit`:r=.76*y,n=-.12*y,o=.04*y}return a(S,i(t,n,r,o,s,0,1))};x(),e.disable(e.BLEND),e.depthMask(!0),e.uniform1f(f,0);for(let{part:t,first:n,count:r}of _)e.uniformMatrix4fv(l,!1,C(t)),e.drawArrays(e.TRIANGLES,n,r);e.enable(e.BLEND),e.blendFunc(e.SRC_ALPHA,e.ONE_MINUS_SRC_ALPHA),e.depthMask(!1),e.uniform1f(f,1);for(let{part:t,first:n,count:r}of _)(t===`left-glass`||t===`front-glass`)&&(e.uniformMatrix4fv(l,!1,C(t)),e.drawArrays(e.TRIANGLES,n,r));e.depthMask(!0),e.disable(e.BLEND)},dispose(){e.deleteBuffer(b),e.deleteTexture(p),e.deleteProgram(t)}}}function D(){let e=(0,o.useRef)(null),t=(0,o.useRef)(null),[n,r]=(0,o.useState)(!0);return(0,o.useEffect)(()=>{let n=e.current,i=t.current;if(!n||!i)return;let a=null,o=0,s=!1,c=-1,l=performance.now(),u=l,d=e=>{if(o=0,!s)return;if(!a){let e=i.getContext(`webgl`,{alpha:!0,antialias:!0});if(a=e&&E(e),!a){r(!1);return}}let t=n.getBoundingClientRect(),f=i.clientHeight,p=Math.max(0,Math.min(1,-t.top/Math.max(1,t.height-f))),m=Math.min(.05,Math.max(.001,(e-u)*.001));u=e,c<0?c=p:(c+=(p-c)*(1-Math.exp(-11*m)),Math.abs(p-c)<5e-4&&(c=p));let h=Math.min(devicePixelRatio,1.75,Math.sqrt(25e5/Math.max(1,i.clientWidth*f))),g=Math.max(1,Math.round(i.clientWidth*h)),_=Math.max(1,Math.round(f*h));(i.width!==g||i.height!==_)&&(i.width=g,i.height=_);let v=6+(e-l)*.001;a.draw(c,g,_,v),o=requestAnimationFrame(d)},f=()=>{s&&!o&&(o=requestAnimationFrame(d))},p=new IntersectionObserver(([e])=>{s=e.isIntersecting,s?(c=-1,u=performance.now(),f()):o&&=(cancelAnimationFrame(o),0)});p.observe(n),window.addEventListener(`scroll`,f,{passive:!0}),window.addEventListener(`resize`,f);let m=()=>{a=null,f()},h=e=>e.preventDefault();return i.addEventListener(`webglcontextlost`,h),i.addEventListener(`webglcontextrestored`,m),()=>{p.disconnect(),cancelAnimationFrame(o),window.removeEventListener(`scroll`,f),window.removeEventListener(`resize`,f),i.removeEventListener(`webglcontextlost`,h),i.removeEventListener(`webglcontextrestored`,m),a?.dispose()}},[]),n?(0,C.jsx)(`section`,{ref:e,className:`case-inspection`,"aria-label":`HYTE Y70 Touch Infinite dual-chamber PC case assembly`,children:(0,C.jsx)(`div`,{className:`case-inspection-stage`,children:(0,C.jsx)(`canvas`,{ref:t,role:`img`,"aria-label":`HYTE Y70 Touch Infinite Pitch Black gaming case with 14.9-inch 2.5K IPS corner touchscreen, panoramic tempered glass panels, dual-chamber backbone, and vertical PCIe 4.0 GPU riser`})})}):null}export{D as default};