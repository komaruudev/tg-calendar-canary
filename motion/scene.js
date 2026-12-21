import * as THREE from './three/three.module.min.js';

const ease = t => 1 - (1 - Math.min(1, t)) ** 3;
const colors = {
  green: [[.045, .94, .46], [.18, 1, .86]],
  yellow: [[1, .46, .012], [1, .92, .065]],
  red: [[1, .018, .036], [1, .12, .19]]
};

function particles(scene) {
  const coord = [], columns = 260, rows = 66;
  for (let i = 0; i < rows; i++) {
    for (let j = 0; j < columns; j++) coord.push(j / columns, i / rows, Math.random());
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(coord, 3));
  const uniforms = {
    zoneA: {value: new THREE.Vector3()}, zoneB: {value: new THREE.Vector3()},
    time: {value: 0}, morph: {value: 1}, intro: {value: 0}, pixel: {value: 1.85}
  };
  const dust = new THREE.Points(geo, new THREE.ShaderMaterial({
    transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, uniforms,
    vertexShader: `
      uniform vec3 zoneA,zoneB;uniform float time,morph,intro,pixel;
      varying vec3 tint;
      const float TAU=6.2831853;
      void main(){
       float u=position.x, v=position.y, j=position.z, t=time;
       float a=u*TAU+t*.24+(1.-intro)*(v*1.6+1.5);
       float s=v*TAU;
       float b=s+1.9*sin(a*3.+t*.72)+a*2.+t*.61;
       float bright=pow(0.5+0.5*cos(b),3.);
       float d=.685+.034*cos(a*3.+.54*t)+(.105+.044*sin(a*4.+t))*sin(b)+.03*sin(5.*a+s-t*.33);
       d+=(j-.5)*(.022+.24*pow(v,5.));
       vec2 ring=vec2(cos(a)*.71,sin(a))*d;
       float w=sin(u*TAU*1.9+v*1.9+t*1.3)+.45*sin(u*TAU*3.1-s-t*1.6);
       vec2 wave=vec2((u-.5)*2.12,-.235+(v-.5)*.21+w*(.045+.135*pow(sin(u*3.14),2.))+.03*(j-.5));
       float progress=smoothstep(.0,.68,morph+.001-.31*abs(2.*u-1.));
       vec2 pos=mix(ring,wave,progress);
       vec2 loose=vec2(cos(a+j),sin(a+j))*(.2+1.7*j);
       pos=mix(loose,pos,intro);
        vec3 lilac=mix(vec3(1.,.04,.12),vec3(1.,.51,.21),.5+.5*cos(a*2.+t*.37));
       vec3 c=mix(lilac,vec3(1.,.07,.27),smoothstep(.02,.98,.5+.5*sin(a+.9+t*.35)));
       c=mix(c,mix(zoneA,zoneB,.5+.5*cos(u*8.+t*.6)),morph);
       tint=c*(.38+.81*bright+.14*j)*(.5+.5*intro);
       if(j>.986)tint=c*1.7;
       gl_PointSize=(1.10+.76*bright+.42*j+step(.986,j)*1.5)*pixel;
       gl_Position=vec4(pos,0.,1.);
      }`,
    fragmentShader: `
      varying vec3 tint;
      void main(){
        float a=1.-smoothstep(.18,.5,length(gl_PointCoord-.5));
        gl_FragColor=vec4(tint,a);
      }`
  }));
  dust.frustumCulled = false;
  scene.add(dust);
  return (key, time, elapsed, delta) => {
    if (key !== 'ring') {
      const [a, b] = colors[key];
      uniforms.zoneA.value.fromArray(a);
      uniforms.zoneB.value.fromArray(b);
    }
    const target = key === 'ring' ? 0 : 1;
    uniforms.morph.value = THREE.MathUtils.damp(uniforms.morph.value, target, 8, Math.min(delta, .06));
    uniforms.time.value = time;
    uniforms.intro.value = ease(elapsed / 1.35);
  };
}

function sculpturesScene(scene) {
  const sculptures = [
    new THREE.TorusKnotGeometry(.66, .22, 220, 36, 2, 3),
    new THREE.IcosahedronGeometry(.96, 2),
    new THREE.TorusKnotGeometry(.60, .17, 280, 36, 3, 5),
    new THREE.SphereGeometry(.48, 72, 48)
  ];
  const steel = new THREE.ShaderMaterial({
    uniforms: {hue: {value: 0}},
    vertexShader: `
      varying vec3 N,P;
      void main(){
        N=normalMatrix*normal;
        P=(modelViewMatrix*vec4(position,1.)).xyz;
        gl_Position=projectionMatrix*vec4(P,1.);
      }`,
    fragmentShader: `
      varying vec3 N,P;uniform float hue;
      void main(){
       vec3 n=normalize(N);
       if(hue>.5&&hue<1.5)n=normalize(cross(dFdx(P),dFdy(P)));
       vec3 r=reflect(normalize(vec3(.13*P.x,.13*P.y,-1.)),n);
       float f=pow(max(0.,1.-abs(n.z)),2.4);
       float y=r.y+.18*sin(5.*r.x+2.7*r.z)+.08*cos(4.*r.z);
       vec3 deep=hue<.5?vec3(.21,.006,.035):hue<1.5?vec3(.32,.058,.02):hue<2.5?vec3(.15,.024,.20):vec3(.25,.01,.015);
       vec3 cool=hue<.5?vec3(1.,.19,.25):hue<1.5?vec3(1.,.55,.14):hue<2.5?vec3(.75,.35,.97):vec3(.98,.23,.095);
       vec3 c=mix(deep,cool,smoothstep(-.14,.67,y));
       c+=vec3(.94,.64,.68)*pow(max(0.,cos(y*6.+1.)),8.);
       c=mix(c,vec3(.97,.92,1.),smoothstep(.5,.8,y));
       c+=vec3(.95,.92,.89)*exp(-abs(y+.37)*15.);
       c+=vec3(.9,.28,.22)*pow(max(0.,-r.x),4.);
       c+=pow(max(0.,dot(r,normalize(vec3(.82,.1,.51)))),18.)*vec3(1.,1.,.93);
       c+=vec3(1.,.75,.71)*f;
       c*=.81+.19*n.y+.14*n.z;
       gl_FragColor=vec4(c,1.);
      }`
  });
  const model = new THREE.Mesh(sculptures[0], steel);
  scene.add(model);
  const orbit = [.69, .9, 1.08].map(radius => {
    const ring = new THREE.Mesh(new THREE.TorusGeometry(radius, .052, 18, 108), steel);
    model.add(ring);
    return ring;
  });
  return (idx, time, elapsed) => {
    model.geometry = sculptures[idx];
    steel.uniforms.hue.value = idx;
    orbit.forEach((a, i) => {
      a.visible = idx === 3;
      a.rotation.set(i * .93 + time * .5, .6 + i * .92, time * .4 + i * 1.1);
    });
    const turn = 1 - ease(elapsed / .94);
    model.rotation.set(.24 * Math.sin(time) + .38 + turn * 1.6,
      time * .54 + turn * 4.6, Math.sin(time * .6) * .32 - .33 + turn * 1.2);
    model.scale.setScalar((idx === 1 || idx === 3 ? .79 : .69) * (1 - .18 * turn));
    model.position.y = .018 * Math.cos(time * 1.3);
  };
}

// Each page has one visible effect. Reuse its WebGL context across all cards.
export function createScene(canvas, stats) {
  const renderer = new THREE.WebGLRenderer({canvas, alpha: true, antialias: !stats});
  renderer.setSize(stats ? 800 : 400, stats ? 700 : 380, false);
  const scene = new THREE.Scene();
  const camera = new THREE.OrthographicCamera(-1, 1, 1, -1, .1, 15);
  camera.position.z = 4;
  const draw = stats ? particles(scene) : sculpturesScene(scene);
  return (...args) => {
    draw(...args);
    renderer.render(scene, camera);
  };
}
