// Semua bentuk 3D dibuat dari kode. Tidak ada aset luar.
const T = window.THREE;

/* ---------- gaya lukis: cahaya bertingkat dan sapuan kuas untuk semua MeshLambertMaterial ---------- */
{
  const C = T.ShaderChunk;
  C.common += "\nvarying vec3 vCat;";
  C.begin_vertex += "\nvCat=position*vec3(length(modelMatrix[0].xyz),length(modelMatrix[1].xyz),length(modelMatrix[2].xyz));";
  C.lights_lambert_pars_fragment = `float acakCat(vec3 p){p=fract(p*.1031);p+=dot(p,p.zyx+31.32);return fract((p.x+p.y)*p.z);}
    float kuas(vec3 p){vec3 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(mix(acakCat(i),acakCat(i+vec3(1,0,0)),f.x),mix(acakCat(i+vec3(0,1,0)),acakCat(i+vec3(1,1,0)),f.x),f.y),mix(mix(acakCat(i+vec3(0,0,1)),acakCat(i+vec3(1,0,1)),f.x),mix(acakCat(i+vec3(0,1,1)),acakCat(i+vec3(1,1,1)),f.x),f.y),f.z);}
    float tingkat(float d){return smoothstep(.02,.14,d)*.5+smoothstep(.42,.56,d)*.5;}
  ` + C.lights_lambert_pars_fragment.replace(/saturate\(\s*dot\(\s*geometryNormal,\s*directLight\.direction\s*\)\s*\)/, "tingkat(dot(geometryNormal,directLight.direction))");
  C.lights_lambert_fragment += "\n{float jr=smoothstep(45.,110.,length(vViewPosition));float k=mix(kuas(vCat*vec3(.9,2.6,.9))*.6+kuas(vCat*vec3(3.1,.8,3.1)+7.)*.4,kuas(vCat*vec3(.07,.16,.07)+3.),jr);k=mix(k,.5,smoothstep(220.,600.,length(vViewPosition)));material.diffuseColor*=.8+.4*smoothstep(.3,.7,k);\n#if NUM_HEMI_LIGHTS > 0\nvec3 u=hemisphereLights[0].skyColor;u/=max(max(u.r,u.g),max(u.b,.001));vec3 w=material.diffuseColor;float l=dot(w,vec3(.3,.55,.15)),j=smoothstep(.12,.45,w.r-max(w.g,w.b)*1.15);material.diffuseColor=mix(w,l*pow(u,vec3(2.4))*1.9,.5*(1.-j*.8));\n#endif\n}";
}
/** Warna laut lepas: langit atas, cakrawala, dan air. */
export const LEPAS = { atas: "#0a4a8c", bawah: "#8fe3dc", air: "#0d7f97" };

/* ---------- ombak: rumus yang sama dipakai shader dan goyangan kapal ---------- */
const OMBAK = [[0.021, 0.013, 0.9, 0.75], [-0.017, 0.031, 1.2, 0.5], [0.047, -0.035, 1.7, 0.26], [0.09, 0.07, 2.4, 0.12]];
export const tinggiAir = (x, z, t) => OMBAK.reduce((a, [p, q, w, h]) => a + Math.sin(x * p + z * q + t * w) * h, 0);

export function buatLaut(warnaKabut) {
  const g = new T.PlaneGeometry(2600, 2600, 180, 180).rotateX(-Math.PI / 2);
  // rapat di tengah, renggang di tepi
  const p = g.attributes.position;
  for (let i = 0; i < p.count; i++) { const x = p.getX(i) / 1300, z = p.getZ(i) / 1300; p.setX(i, x * Math.abs(x) * 1300 * 0.85 + x * 195); p.setZ(i, z * Math.abs(z) * 1300 * 0.85 + z * 195); }
  const m = new T.ShaderMaterial({
    uniforms: { t: { value: 0 }, geser: { value: new T.Vector2() }, kabut: { value: new T.Color(warnaKabut) }, air: { value: new T.Color(LEPAS.air) }, surya: { value: new T.Vector3(0.5, 0.2, -0.8).normalize() } },
    vertexShader: `uniform float t;uniform vec2 geser;varying vec3 w;varying float h;
      void main(){vec3 p=position;vec2 q=p.xz+geser;h=${OMBAK.map(([a, b, c, d]) => `sin(q.x*${a.toFixed(4)}+q.y*${b.toFixed(4)}+t*${c.toFixed(2)})*${d.toFixed(2)}`).join("+")};
      p.y=h*smoothstep(1100.,500.,length(p.xz));w=vec3(q.x,p.y,q.y);gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);}`,
    fragmentShader: `uniform float t;uniform vec3 kabut,surya,air;varying vec3 w;varying float h;
      float hs(vec2 p){p=fract(p*vec2(.1031,.1137));p+=dot(p,p.yx+33.33);return fract((p.x+p.y)*p.y*1.7);}
      float ns(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(hs(i),hs(i+vec2(1,0)),f.x),mix(hs(i+vec2(0,1)),hs(i+vec2(1,1)),f.x),f.y);}
      const mat2 R=mat2(.8,.6,-.6,.8);
      float r(vec2 p){float a=ns(p*.16+vec2(t*.35,t*.1));p=R*p;a+=.55*ns(p*.41-vec2(t*.3,t*.5));p=R*p;return a+.3*ns(p*1.1+vec2(t*.9,-t*.4));}
      void main(){vec3 v=cameraPosition-w;float d=length(v);v/=d;
      vec2 q=w.xz;float k=1./(1.+d*.005),e=.5,r0=r(q);
      vec3 n=normalize(vec3((r0-r(q+vec2(e,0)))*1.1*k,1.,(r0-r(q+vec2(0,e)))*1.1*k));
      float f=pow(1.-max(dot(n,v),0.),3.5);
      float g=h*.5+r0*.9;vec3 dalam=mix(air*.28+vec3(.0,.006,.03),air*.62,smoothstep(.1,.35,g));dalam=mix(dalam,air,smoothstep(1.,1.22,g)*.75);
      vec3 c=mix(dalam,mix(air,kabut,.42),smoothstep(.08,.6,f)*.8);
      float s=max(dot(reflect(-surya,n),v),0.);
      c+=vec3(1.,.82,.55)*(smoothstep(.55,.75,pow(s,90.))*.8+pow(s,18.)*.2);
      c=mix(c,vec3(.93,.97,.92),smoothstep(2.15,2.6,h*.75+r0)*.5*k);
      gl_FragColor=vec4(mix(c,kabut,smoothstep(120.,950.,d)),1.);
      #include <colorspace_fragment>
      }`,
  });
  const o = new T.Mesh(g, m); o.frustumCulled = false; return o;
}

export function buatLangit(atas, bawah, surya) {
  return new T.Mesh(new T.SphereGeometry(1900, 32, 20), new T.ShaderMaterial({
    side: T.BackSide, depthWrite: false,
    uniforms: { a: { value: new T.Color(atas) }, b: { value: new T.Color(bawah) }, s: { value: surya } },
    vertexShader: "varying vec3 d;void main(){d=normalize(position);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}",
    fragmentShader: `uniform vec3 a,b,s;varying vec3 d;
      float hs(vec2 p){p=fract(p*vec2(.1031,.1137));p+=dot(p,p.yx+33.33);return fract((p.x+p.y)*p.y*1.7);}
      float nn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(hs(i),hs(i+vec2(1,0)),f.x),mix(hs(i+vec2(0,1)),hs(i+vec2(1,1)),f.x),f.y);}
      float f2(vec2 p){return nn(p)*.55+nn(p*2.1+5.)*.28+nn(p*vec2(3.,6.))*.17;}
      void main(){vec3 e=normalize(d);float y=max(e.y,0.);vec3 c=mix(b,a,pow(y,.55));
      float q=max(dot(e,s),0.);c+=vec3(1.,.72,.4)*pow(q,5.)*.5+vec3(1.,.95,.82)*smoothstep(.9975,.9985,q);
      // awan bertumpuk seperti sapuan kuas: tepi atas tegas, bawahnya larut ke warna langit
      vec2 u=vec2(atan(e.x,-e.z)*3.,y*9.);float w=f2(u*vec2(.7,.55)+3.),v=f2(u*vec2(1.6,1.2)+11.);
      float pita=smoothstep(.03,.14,y)*smoothstep(.75,.3,y);
      c=mix(c,mix(b,vec3(1.),.45),smoothstep(.5,.6,w)*pita*.55);c=mix(c,mix(a,b,.55),smoothstep(.56,.62,v)*pita*.4);
      // berkas cahaya dari matahari
      vec3 k=normalize(cross(s,vec3(0,1,0))),j=cross(k,s);float z=atan(dot(e,j),dot(e,k));
      c+=mix(b,vec3(1.,.95,.8),.5)*smoothstep(.45,.8,nn(vec2(z*9.,2.)))*smoothstep(.2,.95,q)*(1.-smoothstep(.97,1.,q))*.16;
      gl_FragColor=vec4(c,1.);
      #include <colorspace_fragment>
      }`,
  }));
}

/** Pulau di latar: satu gunung api dan beberapa bukit. */
export function buatPulau() {
  const g = new T.Group();
  const bukit = (sudut, jauh, r, h, warna, api) => {
    const k = new T.ConeGeometry(r, h, 40, 14, true), p = k.attributes.position;
    for (let i = 0; i < p.count; i++) {
      const y = p.getY(i) / h + 0.5, a = Math.atan2(p.getZ(i), p.getX(i)), s = (1 - y) ** (api ? 1.7 : 0.75) / Math.max(1 - y, 0.001) * (1 + 0.1 * Math.sin(a * 5 + y * 9) + 0.06 * Math.sin(a * 11));
      p.setX(i, p.getX(i) * (y > 0.999 ? 1 : s) + (api && y > 0.94 ? Math.cos(a) * r * 0.05 : 0)); p.setZ(i, p.getZ(i) * (y > 0.999 ? 1 : s) + (api && y > 0.94 ? Math.sin(a) * r * 0.05 : 0));
      if (api && y > 0.94) p.setY(i, h * 0.42);
    }
    k.computeVertexNormals();
    const m = new T.Mesh(k, new T.MeshLambertMaterial({ color: warna, fog: false }));
    m.position.set(Math.sin(sudut) * jauh, h / 2 - 6, -Math.cos(sudut) * jauh); g.add(m);
  };
  bukit(0.25, 1250, 420, 330, "#4f9db4", true);
  bukit(0.62, 1150, 260, 90, "#2f7f93"); bukit(-0.15, 1180, 200, 70, "#3a8a9c");
  bukit(2.6, 1200, 380, 120, "#56a3b6"); bukit(2.95, 1240, 240, 170, "#68b0c0");
  bukit(4.4, 1200, 330, 100, "#4f9db4"); bukit(4.75, 1260, 200, 60, "#68b0c0");
  return g;
}

/* ---------- kain layar, dengan lubang sesuai kerusakan ---------- */
const kainJadi = {};
function kain(jenis, rusak) {
  const kunci = jenis + rusak;
  if (kainJadi[kunci]) return kainJadi[kunci];
  const c = document.createElement("canvas"); c.width = c.height = 256; const x = c.getContext("2d");
  x.fillStyle = jenis === "voc" ? "#efe6cf" : "#d9b67a"; x.fillRect(0, 0, 256, 256);
  if (jenis === "voc") { x.strokeStyle = "#cbbf9f"; x.lineWidth = 2; for (let i = 1; i < 8; i++) { x.beginPath(); x.moveTo(i * 32, 0); x.lineTo(i * 32, 256); x.stroke(); } }
  else {
    x.fillStyle = "#c39d60"; for (let i = 0; i < 16; i += 2) x.fillRect(i * 16, 0, 16, 256);
    x.fillStyle = "#b23a22"; x.fillRect(0, 26, 256, 26); x.fillRect(0, 204, 256, 26);
    x.fillStyle = "#f0d9a4"; for (let i = 0; i < 8; i++) for (const y of [39, 217]) { x.beginPath(); x.moveTo(i * 32 + 16, y - 10); x.lineTo(i * 32 + 27, y); x.lineTo(i * 32 + 16, y + 10); x.lineTo(i * 32 + 5, y); x.fill(); }
  }
  x.globalCompositeOperation = "destination-out";
  let s = 7; const r = () => (s = (s * 16807) % 2147483647) / 2147483647;
  for (let i = 0; i < rusak * 7; i++) { const a = r() * 256, b = r() * 256, l = 8 + r() * 20; x.beginPath(); for (let k = 0; k < 9; k++) { const u = (k / 9) * 6.283, d = l * (0.5 + r() * 0.8); x.lineTo(a + Math.cos(u) * d, b + Math.sin(u) * d); } x.fill(); }
  const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace;
  return (kainJadi[kunci] = t);
}

/* ---------- lambung: penampang yang disambung dari buritan ke haluan ---------- */
function lambung(L, B, H, o) {
  const N = 26, M = 9, pos = [], warna = [], idx = [], c = new T.Color();
  const tepi = (u) => H * (0.55 + o.haluan * Math.max(0, u - 0.55) ** 2 * 4 + o.buritan * Math.max(0, 0.42 - u) ** 2 * 5);
  const lebar = (u) => (B / 2) * Math.min(1, (1 - Math.max(0, (u - 0.5) / 0.5) ** o.lancip)) * (o.bulat ? 1 - Math.max(0, (0.4 - u) / 0.4) ** 2.6 : 1 - 0.3 * Math.max(0, (0.35 - u) / 0.35));
  for (let i = 0; i <= N; i++) {
    const u = i / N, z = (0.5 - u) * L, b = Math.max(lebar(u), 0.05), y1 = tepi(u), y0 = -H * 0.45 * (1 - Math.max(0, (u - 0.7) / 0.3) ** 2);
    for (let s = 0; s <= 2 * M; s++) {
      const v = s / M - 1, k = Math.abs(v), y = y0 + (y1 - y0) * k ** 1.5, x = Math.sign(v) * b * Math.min(1, k ** 0.55 * (1.06 - 0.1 * k));
      pos.push(x, y, z + (u > 0.9 ? 0 : 0));
      const f = (y - y0) / (y1 - y0);
      c.set(f > 0.93 ? o.bibir : f > 0.76 ? o.pita : f > 0.7 ? o.bibir : o.dasar); warna.push(c.r, c.g, c.b);
    }
  }
  const R = 2 * M + 1;
  for (let i = 0; i < N; i++) for (let s = 0; s < 2 * M; s++) { const a = i * R + s; idx.push(a, a + 1, a + R, a + 1, a + R + 1, a + R); }
  const tengah = pos.length / 3; pos.push(0, tepi(0) * 0.5, L / 2); c.set(o.pita); warna.push(c.r, c.g, c.b);
  for (let s = 0; s < 2 * M; s++) idx.push(tengah, s + 1, s);
  const g = new T.BufferGeometry(); g.setAttribute("position", new T.Float32BufferAttribute(pos, 3)); g.setAttribute("color", new T.Float32BufferAttribute(warna, 3)); g.setIndex(idx); g.computeVertexNormals();
  const dek = [], di = [];
  for (let i = 0; i <= N; i++) { const u = i / N, b = Math.max(lebar(u) * 0.93, 0.04), y = tepi(u) - H * 0.13, z = (0.5 - u) * L; dek.push(-b, y, z, b, y, z); if (i < N) { const a = i * 2; di.push(a, a + 1, a + 2, a + 1, a + 3, a + 2); } }
  const d = new T.BufferGeometry(); d.setAttribute("position", new T.Float32BufferAttribute(dek, 3)); d.setIndex(di); d.computeVertexNormals();
  return { g, d, tepi, lebar };
}

const mat = (w, x = {}) => new T.MeshLambertMaterial({ color: w, ...x });

export function buatKapal(t) {
  const G = new T.Group(), L = t.panjang, B = t.lebar, voc = t.pihak === "voc", H = voc ? B * 0.72 + 1 : B * 0.5 + 0.9;
  const o = voc ? { haluan: 0.5, buritan: 1.05, lancip: 2.4, bulat: false, dasar: "#33304a", pita: "#d98a3c", bibir: "#1a1a33" }
    : { haluan: 1.25, buritan: 0.95, lancip: 1.8, bulat: true, dasar: "#5c3440", pita: t.meriam > 10 ? "#d8452e" : "#c26a3c", bibir: "#f0d9a4" };
  const b = lambung(L, B, H, o);
  G.add(new T.Mesh(b.g, new T.MeshLambertMaterial({ vertexColors: true, side: T.DoubleSide })), new T.Mesh(b.d, mat("#b98d58", { side: T.DoubleSide })));
  const kotak = (w, h, d, x, y, z, warna, ke = G) => { const m = new T.Mesh(new T.BoxGeometry(w, h, d), mat(warna)); m.position.set(x, y, z); ke.add(m); return m; };
  const tiang = (r, h, x, y, z, warna = "#5a3a20", ke = G) => { const m = new T.Mesh(new T.CylinderGeometry(r * 0.6, r, h, 7), mat(warna)); m.position.set(x, y + h / 2, z); ke.add(m); return m; };

  // meriam dan lubangnya
  const n = Math.min(t.meriam / 2, 10);
  for (let i = 0; i < n; i++) for (const s of [-1, 1]) {
    const u = 0.3 + (0.42 * (i + 0.5)) / n, x = s * b.lebar(u), y = b.tepi(u) * (voc ? 0.62 : 0.9), z = (0.5 - u) * L;
    if (voc) kotak(0.25, 0.85, 0.95, x * 0.99, y, z, "#a5331f");
    const m = new T.Mesh(new T.CylinderGeometry(0.16, 0.22, 1.7, 8).rotateZ(Math.PI / 2), mat("#22262a")); m.position.set(x + s * 0.35, y, z); G.add(m);
  }

  const layar = [];                             // {poros, kain, tinggi}
  const pasang = (z, tinggi, w, h, jenis, y0) => {
    const poros = new T.Group(); poros.position.set(0, y0, z); G.add(poros);
    const g = new T.PlaneGeometry(w, h, 10, 6), p = g.attributes.position;
    for (let i = 0; i < p.count; i++) { const a = p.getX(i) / w, c = p.getY(i) / h; p.setZ(i, -(1 - (2 * a) ** 2) * (1 - (2 * c) ** 2 * 0.6) * w * 0.16); }
    g.translate(0, -h / 2, 0); g.computeVertexNormals();
    const m = new T.MeshLambertMaterial({ map: kain(voc ? "voc" : "n", 0), side: T.DoubleSide, alphaTest: 0.5, emissive: "#7a5f38" });
    const k = new T.Mesh(g, m), miring = new T.Group(); miring.position.y = tinggi; miring.rotation.z = jenis === "tanja" ? 0.32 : 0; miring.add(k);
    const andang = new T.Mesh(new T.CylinderGeometry(0.13, 0.13, w * 1.06, 6).rotateZ(Math.PI / 2), mat("#5a3a20")); miring.add(andang);
    let bawah = null; if (jenis === "tanja") { bawah = andang.clone(); bawah.position.y = -h; miring.add(bawah); }
    poros.add(miring); layar.push({ poros, kain: k, bawah, h, m });
  };
  const dek = (z) => b.tepi(0.5 - z / L) - H * 0.13;
  if (voc) {
    // geladak buritan bertingkat, jendela, lentera
    const y = b.tepi(0.1);
    kotak(B * 0.72, H * 0.42, L * 0.2, 0, y - H * 0.02, L * 0.38, "#7a4a26"); kotak(B * 0.62, H * 0.34, L * 0.1, 0, y + H * 0.32, L * 0.43, "#c98f3c");
    for (let i = -1; i <= 1; i++) kotak(B * 0.14, H * 0.22, 0.2, i * B * 0.2, y, L * 0.482, "#f7d27a");
    kotak(0.5, 0.8, 0.5, 0, y + H * 0.7, L * 0.48, "#f7c65a");
    const ranc = new T.Mesh(new T.CylinderGeometry(0.12, 0.24, L * 0.3, 6), mat("#5a3a20")); ranc.rotation.x = -1.15; ranc.position.set(0, b.tepi(1) + L * 0.05, -L * 0.6); G.add(ranc);
    [[-0.27, 0.8], [0.02, 1], [0.3, 0.62]].forEach(([z, s], i) => {
      const h = L * 0.78 * s, y0 = dek(z * L); tiang(L * 0.011, h, 0, y0, z * L);
      pasang(z * L, h * 0.6, L * 0.42 * s, h * 0.42, "persegi", y0); if (i < 2 || L > 35) pasang(z * L, h * 0.95, L * 0.3 * s, h * 0.3, "persegi", y0);
    });
  } else {
    const lama = L > 40 ? [[-0.3, 0.72], [-0.02, 1], [0.27, 0.8]] : L > 24 ? [[-0.2, 1], [0.2, 0.75]] : [[-0.06, 1]];
    for (const [z, s] of lama) {
      const h = L * (L < 18 ? 0.72 : L > 40 ? 0.56 : 0.6) * s, y0 = dek(z * L);
      for (const [dx, dz] of [[-0.18, 0.02], [0.18, 0.02], [0, -0.05]]) { const m = tiang(L * 0.008 + 0.05, h, dx * B, y0, z * L + dz * L, "#8a6a3c"); m.rotation.z = (dx * B) / h; m.rotation.x = (dz * L) / h; }   // tiang tripod
      pasang(z * L, h * 0.97, L * 0.58 * s, h * 0.72, "tanja", y0);
    }
    // rumah geladak beratap daun, dua kemudi samping
    const zr = L * 0.33, yr = b.tepi(0.17) - H * 0.1; kotak(B * 0.55, H * 0.36, L * 0.15, 0, yr + H * 0.14, zr, "#9c7443");
    const atap = new T.Mesh(new T.CylinderGeometry(B * 0.44, B * 0.44, L * 0.18, 10, 1, false, 0, Math.PI).rotateZ(Math.PI / 2).rotateY(Math.PI / 2), mat("#c9a961", { side: T.DoubleSide })); atap.scale.y = 0.6; atap.position.set(0, yr + H * 0.3, zr); G.add(atap);
    for (const s of [-1, 1]) { const k = kotak(0.16, H * 1.5, 0.7, s * b.lebar(0.12) * 1.1, H * 0.1, L * 0.4, "#4d2f1a"); k.rotation.x = 0.25; }
  }
  // bendera
  const c = document.createElement("canvas"); c.width = 48; c.height = 32; const x = c.getContext("2d");
  const pita = voc ? ["#b5271d", "#f4f0e4", "#22407c"] : ["#a8281a"]; pita.forEach((w, i) => { x.fillStyle = w; x.fillRect(0, (i * 32) / pita.length, 48, 32 / pita.length + 1); }); if (!voc) { x.fillStyle = "#f7c65a"; x.beginPath(); x.arc(20, 16, 8, 0, 7); x.fill(); }
  const bt = new T.CanvasTexture(c); bt.colorSpace = T.SRGBColorSpace;
  const bendera = new T.Mesh(new T.PlaneGeometry(L * 0.13, L * 0.085, 8, 1).translate(L * 0.065, 0, 0), new T.MeshBasicMaterial({ map: bt, side: T.DoubleSide }));
  tiang(0.1, H * 1.4, 0, b.tepi(0.02), L * 0.485); bendera.position.set(0, b.tepi(0.02) + H * 1.25, L * 0.485); G.add(bendera);
  // dayung
  const dayung = [];
  if (t.dayung > 1) { const j = Math.round(L / 3.2); for (let i = 0; i < j; i++) for (const s of [-1, 1]) { const u = 0.24 + (0.5 * i) / j, p = new T.Group(); p.position.set(s * b.lebar(u), b.tepi(u) * 0.8, (0.5 - u) * L); const m = kotak(B * 0.8 + 1.4, 0.12, 0.2, s * (B * 0.4 + 0.7), 0, 0, "#c9a067", p); m.name = "d"; p.userData = { s, i }; G.add(p); dayung.push(p); } }
  // orang di geladak
  const orang = new T.InstancedMesh(new T.CapsuleGeometry(0.26, 0.75, 2, 6), mat("#ffffff"), 36), q = new T.Object3D(), w = new T.Color();
  for (let i = 0; i < 36; i++) { const u = 0.26 + 0.5 * ((i * 0.618) % 1); q.position.set(((i * 0.37) % 1 - 0.5) * 1.5 * b.lebar(u), b.tepi(u) - H * 0.13 + 0.6, (0.5 - u) * L); q.updateMatrix(); orang.setMatrixAt(i, q.matrix); orang.setColorAt(i, w.set(voc ? ["#2c3a4c", "#7d2b22", "#d8cdb2"][i % 3] : ["#7c4a2b", "#b23a22", "#e2c888"][i % 3])); }
  G.add(orang);

  let tingkat = 0; const kelopak = [1, 1];
  return {
    G, H, L,
    perbarui(k, angin, waktu, dt, tenggelam) {
      const rel = Math.atan2(Math.sin(angin - k.h), Math.cos(angin - k.h)), brace = Math.max(-0.95, Math.min(0.95, -rel * 0.42));
      kelopak[0] += ([0.1, 0.6, 1][k.naik] - kelopak[0]) * Math.min(1, dt * 2);
      for (const l of layar) { l.poros.rotation.y += (brace - l.poros.rotation.y) * Math.min(1, dt * 1.5); l.kain.scale.y = kelopak[0]; l.kain.scale.z = 0.4 + 0.8 * Math.min(1, k.v / 9); if (l.bawah) l.bawah.position.y = -l.h * kelopak[0]; }
      const b = k.layar > 85 ? 0 : k.layar > 60 ? 1 : k.layar > 30 ? 2 : 4;
      if (b !== tingkat) { tingkat = b; for (const l of layar) { l.m.map = kain(voc ? "voc" : "n", b); l.m.needsUpdate = true; } }
      bendera.rotation.y = -(angin - k.h) + Math.PI / 2 + Math.sin(waktu * 5) * 0.12;
      for (const d of dayung) { const f = waktu * 2.6; d.rotation.y = Math.sin(f) * 0.42 * d.userData.s; d.rotation.z = d.userData.s * (-0.34 + Math.max(0, Math.cos(f)) * 0.26); }
      orang.count = Math.ceil(Math.min(36, t.kru) * Math.max(0, k.kru / t.kru));
      const x = k.x, z = -k.y, c = Math.cos(k.h), s = Math.sin(k.h), a = L * 0.35;
      const hd = tinggiAir(x + s * a, z - c * a, waktu), hb = tinggiAir(x - s * a, z + c * a, waktu), kn = tinggiAir(x + c * B, z + s * B, waktu), kr = tinggiAir(x - c * B, z - s * B, waktu);
      G.position.set(x, (hd + hb) / 2 - (1 - k.lambung / t.lambung) * H * 0.22 - tenggelam * (H * 2.2 + L * 0.35), z);
      G.rotation.set(0, 0, 0); G.rotateY(-k.h); G.rotateX(Math.atan2(hd - hb, 2 * a) + tenggelam * 0.55); G.rotateZ(Math.atan2(kr - kn, 2 * B) * 0.7 + Math.sin(rel) * 0.09 * (k.v / 10) * kelopak[0] + k.putar * 0.35 + tenggelam * 0.5);
    },
  };
}

/* ---------- asap, percikan, serpihan ---------- */
export function buatEfek(adegan) {
  const c = document.createElement("canvas"); c.width = c.height = 64; const x = c.getContext("2d"), g = x.createRadialGradient(32, 32, 2, 32, 32, 31);
  g.addColorStop(0, "rgba(255,255,255,.95)"); g.addColorStop(0.5, "rgba(255,255,255,.45)"); g.addColorStop(1, "rgba(255,255,255,0)"); x.fillStyle = g; x.fillRect(0, 0, 64, 64);
  const tex = new T.CanvasTexture(c), kolam = [];
  for (let i = 0; i < 260; i++) { const s = new T.Sprite(new T.SpriteMaterial({ map: tex, transparent: true, depthWrite: false })); s.visible = false; adegan.add(s); kolam.push({ s, u: 0, l: 1, v: new T.Vector3(), a: 1, b: 1, g: 0, o: 1 }); }
  let n = 0;
  return {
    lepas(p, v, warna, umur, a, b, o = 0.9, g = 0) { const e = kolam[n++ % kolam.length]; e.s.visible = true; e.s.position.copy(p); e.v.copy(v); e.s.material.color.set(warna); e.l = e.u = umur; e.a = a; e.b = b; e.o = o; e.g = g; },
    jalan(dt) { for (const e of kolam) if (e.s.visible) { e.u -= dt; if (e.u <= 0) { e.s.visible = false; continue; } const f = 1 - e.u / e.l; e.v.y -= e.g * dt; e.s.position.addScaledVector(e.v, dt); e.v.multiplyScalar(1 - 0.9 * dt); e.s.scale.setScalar(e.a + (e.b - e.a) * Math.sqrt(f)); e.s.material.opacity = e.o * (1 - f); } },
  };
}
