function unboxScene(scene, box, lid, bows, knot, camera) {
  const T=THREE, {sin,cos,PI}=Math;
  const step=T.MathUtils.smoothstep, mix=T.MathUtils.lerp;
  const group=parent=>{const g=new T.Group();parent.add(g);return g};
  const effect=group(scene), envelope=group(effect), letter=group(effect);
  effect.visible=false;
  const flat=color=>new T.MeshBasicMaterial({color,side:T.DoubleSide});
  const cream=flat(0xfff5de), ochre=flat(0xc28e3f);
  const plane=new T.PlaneGeometry();
  function piece(parent,geo,mat,x=0,y=0,z=0) {
    const m=new T.Mesh(geo,mat);
    parent.add(m);m.position.set(x,y,z);
    return m;
  }
  function panel(parent,mat,x,y,z,w,h) {
    const m=piece(parent,plane,mat,x,y,z);
    m.scale.set(w,h,1);
    return m;
  }

  // 信封的两侧、下襟和翻盖各自有折线，信纸从中间抽出。
  function fold(parent,coords,z,color) {
    const path=new T.Shape(coords.map(([x,y])=>new T.Vector2(x,y)));
    const face=piece(parent,new T.ShapeGeometry(path),flat(color),0,0,z);
    const rim=new T.BufferGeometry().setFromPoints(coords.map(([x,y])=>new T.Vector3(x,y,.004)));
    face.add(new T.LineLoop(rim,new T.LineBasicMaterial({color:0xc6944a})));
    return face;
  }
  panel(envelope,flat(0xe7b871),0,0,-.08,2.4,1.48);
  panel(envelope,flat(0x8e2730),0,0,-.07,2.33,1.41);
  for(const s of [-1,1]) {
    fold(envelope,[[s*1.2,.74],[0,-.12],[s*1.2,-.74]],.04,0xf5deb3);
  }
  fold(envelope,[[-1.2,-.74],[0,.12],[1.2,-.74]],.055,0xfff1d4);
  const flap=group(envelope);
  flap.position.set(0,.74,.076);
  fold(flap,[[-1.2,0],[0,-.96],[1.2,0]],0,0xfff7e9);
  const seal=group(envelope);
  seal.position.set(0,-.18,.104);
  const wax=new T.MeshPhongMaterial({color:0xc12119,shininess:16,specular:0x79261e});
  piece(seal,new T.CylinderGeometry(.179,.19,.052,40),wax).rotation.x=PI/2;
  piece(seal,new T.TorusGeometry(.146,.011,6,40),flat(0xe26846),0,0,.035);
  const gold=flat(0xffda92);
  for(let i=0;i<6;i++) {
    const arm=group(seal);
    arm.rotation.z=i*PI/3;
    panel(arm,gold,0,.055,.04,.011,.11);
    for(const s of [-1,1]) panel(arm,gold,s*.016,.078,.04,.011,.044).rotation.z=-s*.8;
  }
  const wings=[];
  panel(letter,cream,0,0,0,1,1/3);
  for(const s of [-1,1]) {
    const wing=group(letter);
    wing.position.y=s/6;
    const face=panel(wing,flat(0xfff5de),0,s/6,0,1,1/3);
    panel(wing,ochre,0,s*.31,.003,.95,.003);
    for(const x of [-.475,.475]) {
      panel(wing,ochre,x,s*.155,.003,.003,.31);
      panel(letter,ochre,x,s/12,.003,.003,1/6);
    }
    wings.push({wing,face,s});
  }

  // 光源藏在盒壁内，扇形光束和星尘共用盒口坐标。
  const light=new T.PointLight(0xffb54d,0,4.8,1.6);
  box.add(light);light.position.y=.28;
  const rays=group(effect);
  const additive={transparent:true,depthWrite:false,blending:T.AdditiveBlending};
  const lens=document.createElement('canvas');
  lens.width=lens.height=128;
  const ctx=lens.getContext('2d'),g=ctx.createRadialGradient(64,64,0,64,64,64);
  for(const [r,c] of [[0,'#ffffed'],[.16,'#ffef9cee'],[.42,'#ffb53466'],[1,'#ff7c1200']])g.addColorStop(r,c);
  ctx.fillStyle=g;ctx.fillRect(0,0,128,128);
  const halo=new T.Sprite(new T.SpriteMaterial({...additive,map:new T.CanvasTexture(lens)}));
  rays.add(halo);
  halo.position.set(0,.21,.35);
  const shafts=new T.BufferGeometry(), vertices=[], colors=[];
  for(let i=0;i<22;i++) {
    const a=-1.25+i*.119, len=1.6+1.5*sin(4.3*i)**2, w=.035+.065*sin(i*12.3)**2;
    for(const angle of [a-w,a,a+w]) {
      vertices.push(0,0,0,len*sin(angle),len*cos(angle),-.32);
      colors.push(1,.8,.33,.48, .9,.48,.08,angle===a?.045:0);
    }
  }
  const indices=[];
  for(let i=0;i<vertices.length/3;i+=6) indices.push(i,i+1,i+3,i,i+3,i+5);
  shafts.setIndex(indices);
  shafts.setAttribute('position',new T.Float32BufferAttribute(vertices,3));
  shafts.setAttribute('color',new T.Float32BufferAttribute(colors,4));
  const beams=piece(rays,shafts,new T.MeshBasicMaterial({...additive,vertexColors:true,side:T.DoubleSide}));

  const seeds=[], positions=[];
  for(let i=0;i<370;i++) {
    const a=i*2.39996, r=.6+Math.random()*2.7;
    positions.push(0,0,0);
    seeds.push(sin(a)*r,cos(a)*r+1.4,Math.random()*2.8-1.2,Math.random());
  }
  const dust=new T.BufferGeometry();
  dust.setAttribute('position',new T.Float32BufferAttribute(positions,3));
  dust.setAttribute('seed',new T.Float32BufferAttribute(seeds,4));
  const clock={value:0};
  const sparkles=new T.Points(dust,new T.ShaderMaterial({
    ...additive,uniforms:{clock},
    vertexShader:`
      uniform float clock;
      attribute vec4 seed;
      varying float alpha;
      void main() {
        float t=clamp((clock-.79-seed.w*.37)/1.55,0.,1.);
        vec3 p=seed.xyz*(1.-pow(1.-t,3.));
        p.y-=t*t*1.65;
        vec4 mv=modelViewMatrix*vec4(p,1.);
        gl_Position=projectionMatrix*mv;
        gl_PointSize=(9.+31.*pow(seed.w,4.))*5.9/-mv.z;
        alpha=smoothstep(0.,.055,t)*(1.-smoothstep(.44,1.,t))*(.73+.27*cos(16.*t+seed.x*23.));
      }`,
    fragmentShader:`
      varying float alpha;
      void main(){
        vec2 p=gl_PointCoord*2.-1.;
        float d=length(p);
        float crossLight=pow(max(0.,1.-abs(p.x*p.y)*19.),6.)*max(0.,1.-d);
        gl_FragColor=vec4(1.,.78+.22*crossLight,.35+crossLight*.44,alpha*(exp(-d*d*13.)+crossLight));
      }`
  }));
  sparkles.frustumCulled=false;
  effect.add(sparkles);

  // 同一时间轴叠加各物件的运动，重播和跳过不依赖上一次的帧数。
  return (t,size) => {
    const loosen=step(t,.025,.53), rise=step(t,.34,1.1), drift=step(t,.84,1.93);
    const away=step(t,1.7,2.48);
    effect.visible=t>0;
    for(let i=0;i<bows.length;i++) {
      const b=bows[i];
      b.morphTargetInfluences[0]=step(t,(i%2)*.095,.5+(i%2)*.08);
      b.position.y=.10*sin(loosen*PI);
      b.rotation.z=(i<2?-1:1)*.09*sin(loosen*PI);
    }
    knot.rotation.z=-.1+loosen*PI;
    knot.scale.setScalar(1-loosen*.62);
    // 窄屏向后上方抛起，宽屏向侧面翻落。
    const narrow=size?.narrow;
    if(narrow) {
      lid.position.set(.08*rise-1.14*drift,1.8*rise+8*drift**2,-.85*rise-2*drift);
    } else {
      lid.position.set(.26*rise+2.75*drift,1.8*rise+.46*sin(drift*PI)-4*drift,-.64*rise-.7*drift);
    }
    lid.visible=drift<1||!narrow;
    lid.rotation.set(.32*rise,-.41*rise+.88*drift,-.26*rise-1.72*drift);
    const power=step(t,.41,.98)*(1-step(t,1.3,2.06));
    light.intensity=power*5;
    if(!t) return;
    const settle=step(t,0,.82);
    box.rotation.x=mix(box.rotation.x,.39,settle);
    box.rotation.y=mix(box.rotation.y,-.24,settle);
    box.position.y-=.85*settle+7.6*away;
    box.position.z=-.52*settle;
    rays.position.set(0,box.position.y+.21,-.38);
    beams.rotation.z=.09*sin(t*4);
    beams.material.opacity=power*.76;
    halo.material.opacity=power*.85;
    halo.scale.set(3.85*power,3.32*power,1);
    clock.value=t;
    sparkles.position.set(0,-.55,-.22);

    const fly=step(t,1.09,1.83), unfold=step(t,1.78,2.14), pull=step(t,1.96,2.43);
    envelope.visible=t>=1.09;
    envelope.position.set(-.17*sin(fly*PI),-1.08+1.24*fly-.37*unfold-5.3*pull-4*step(t,2.15,2.54),-.35+1.08*fly-.6*pull);
    envelope.scale.setScalar(.46+.72*fly);
    envelope.rotation.set(.37*(1-fly),-.71*(1-fly),.19*sin(fly*PI)-.2*pull);
    flap.rotation.x=-PI*.97*unfold;
    seal.rotation.z=-.23*unfold;
    seal.position.y=-.18-.1*unfold;
    letter.visible=t>1.91;
    const spread=step(t,2.17,2.62);
    const unit=2*(camera.position.z-2.4)*Math.tan(camera.fov*PI/360)/size.focus;
    letter.position.set(0,-.19+.74*pull-.55*spread,mix(envelope.position.z,2.4,spread));
    letter.scale.set(mix(2.59,unit*size.width,spread),mix(4.42,unit*size.height,spread),1);
    for(const {wing,face,s} of wings) {
      const turn=step(t,2.14+(s<0?.06:0),2.62);
      wing.rotation.x=-s*PI*.99*(1-turn);
      face.material.color.set(0xfff5de).multiplyScalar(.62+.38*turn);
    }
  };
}
