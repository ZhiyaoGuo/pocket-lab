function winterPresent(canvas) {
  const T = THREE, {sin,cos,PI} = Math;
  const renderer = winterRenderer(canvas);
  renderer.setSize(540,540,false);
  const scene = new T.Scene(), model = new T.Group();
  const camera = new T.PerspectiveCamera(32,1,0.1,20);
  camera.position.z = 5.9;
  scene.add(model, new T.HemisphereLight(0xfff6e8,0xb35a5a,1.1));
  for (const [x,y,z,power] of [[-3,5,4,2.2],[3,3,-3,3],[4,1,2,0.65]]) {
    const light = new T.DirectionalLight(0xffefd9,power);
    light.position.set(x,y,z);
    scene.add(light);
  }
  const lid = new T.Group();
  model.add(lid);
  function mesh(geometry, material, x=0,y=0,z=0,parent=model) {
    const piece = new T.Mesh(geometry,material);
    piece.position.set(x,y,z);
    parent.add(piece);
    return piece;
  }

  // 包装纸上的压花和少量烫金星点。
  const sheet = document.createElement('canvas');
  sheet.width = sheet.height = 512;
  const ctx = sheet.getContext('2d');
  const red = ctx.createLinearGradient(0,0,140,512);
  red.addColorStop(0,'#85051f');
  red.addColorStop(0.32,'#d91c35');
  red.addColorStop(1,'#890522');
  ctx.fillStyle=red;
  ctx.fillRect(0,0,512,512);
  ctx.strokeStyle='#ffe7a618';
  ctx.lineWidth=1.4;
  for(let y=0;y<=512;y+=128) for(let x=0;x<=512;x+=128) {
    ctx.beginPath();
    ctx.moveTo(x-64,y);ctx.lineTo(x,y-64);ctx.lineTo(x+64,y);ctx.lineTo(x,y+64);
    ctx.closePath();ctx.stroke();
    ctx.fillStyle='#ffe293d9';
    ctx.beginPath();
    for(let i=0;i<8;i++) {
      const r=i%2?4:16;
      ctx.lineTo(x+cos(i*PI/4)*r*.67,y+sin(i*PI/4)*r);
    }
    ctx.fill();
    ctx.beginPath();ctx.arc(x+64,y+64,3,0,PI*2);ctx.fill();
  }
  const wrap = new T.CanvasTexture(sheet);
  wrap.colorSpace=T.SRGBColorSpace;
  const paper = new T.MeshPhongMaterial({map:wrap,specular:0x471615,shininess:38});
  const velvet = new T.MeshPhongMaterial({color:0xc00c25,specular:0x5c2819,shininess:32});
  const seam = new T.MeshBasicMaterial({color:0x550c16});
  const trim = new T.MeshPhongMaterial({color:0xffc44e,specular:0xfff3ac,shininess:24});

  // 金缎的高光随曲面法线和视角流动，带边保留两条织线。
  function satin(ribbon) {
    return new T.ShaderMaterial({
      side:T.DoubleSide,
      vertexShader:`varying vec3 n,view;
        varying vec2 st;
        #include <morphtarget_pars_vertex>
        void main(){
          #include <beginnormal_vertex>
          #include <morphnormal_vertex>
          #include <begin_vertex>
          #include <morphtarget_vertex>
          vec4 p=modelViewMatrix*vec4(transformed,1.);
          n=normalMatrix*objectNormal; view=-p.xyz; st=uv;
          gl_Position=projectionMatrix*p;
        }`,
      fragmentShader:`varying vec3 n,view;
        varying vec2 st;
        void main(){
          vec3 N=normalize(n)*(gl_FrontFacing?1.:-1.);
          vec3 r=reflect(-normalize(view),N);
          float l=.5+.5*dot(N,normalize(vec3(-.5,.7,1.)));
          float wave=.5+.5*sin(r.y*8.+r.x*3.+.65);
          float gleam=pow(wave,4.)*.5+pow(.5+.5*cos(r.x*9.-r.y*2.),12.)*.39;
          vec3 color=mix(vec3(.51,.19,.035),vec3(1.,.72,.24),clamp(l*.75+wave*.34,0.,1.));
          color+=gleam*vec3(.62,.64,.49);
          ${ribbon ? `float edge=min(st.y,1.-st.y);
          color*=.85+.15*sin(3.14159*st.y);
          color+=.39*(1.-smoothstep(.02,.06,edge))-.18*(1.-smoothstep(.0,.018,abs(edge-.082)));` : `
          float sheen=sin(18.*st.x+2.*st.y);
          color*=.79+.16*sheen;
          color+=vec3(.32,.27,.15)*pow(.5+.5*sin(st.y*11.-st.x*1.4),5.);`}
          gl_FragColor=vec4(color,1.);
        }`
    });
  }
  const gold = satin(false), silk = satin(true);
  // 将盒面边缘的网格压到圆角上，保留盖子和丝带边缘的细高光。
  function block(w,h,d,material,x,y,z,r=.018,parent=model) {
    const geo=new T.BoxGeometry(w,h,d,8,8,8);
    const {position,normal,uv}=geo.attributes;
    const p=new T.Vector3(), c=new T.Vector3();
    for(let i=0;i<position.count;i++) {
      p.fromBufferAttribute(position,i);
      for(const [axis,half] of [['x',w/2],['y',h/2],['z',d/2]]) {
        const sign=Math.sign(p[axis]);
        c[axis]=sign*(half-r);
        p[axis]=c[axis]+sign*r*Math.max(0,4*Math.abs(p[axis])/half-1)/3;
      }
      const n=p.sub(c).normalize();
      c.addScaledVector(n,r);
      const side=normal.getX(i)!==0, top=normal.getY(i)!==0;
      uv.setXY(i,.5+(side ? c.z/d : c.x/w),.5+(top ? c.z/d : c.y/h));
      position.setXYZ(i,c.x,c.y,c.z);
      normal.setXYZ(i,n.x,n.y,n.z);
    }
    return mesh(geo,material,x,y,z,parent);
  }
  // 四面盒壁留出真实开口，信封从内衬后方升起。
  block(1.8,.08,1.5,seam,0,-.81,0);
  for(const s of [-1,1]) {
    block(1.82,1.04,.08,paper,0,-.33,.72*s);
    block(.08,1.04,1.39,paper,.87*s,-.33,0);
    block(1.83,.036,.085,trim,0,.182,.72*s,.01);
    block(.085,.036,1.39,trim,.87*s,.182,0,.01);
    block(.31,1.04,.022,gold,0,-.33,.76*s,.009);
    block(.022,1.04,.31,gold,.91*s,-.33,0,.009);
    block(1.936,.018,1.626,trim,0,.35+.113*s,0,.007,lid);
    block(.012,.32,1.645,trim,.128*s,.35,0,.005,lid);
    block(1.955,.32,.012,trim,0,.35,.128*s,.005,lid);
  }
  block(1.93,.31,1.62,velvet,0,.35,0,.038,lid);
  block(.31,.32,1.64,gold,0,.35,0,.018,lid);
  block(1.95,.32,.31,gold,0,.35,0,.018,lid);
  block(1.8,.025,1.48,seam,0,.19,0,.01,lid);

  // 沿空间曲线铺一条有弧度的缎带，折返处能看到内衬。
  function ribbonShape(path, widthAt, tail=false) {
    const curve=new T.CatmullRomCurve3(path.map(p=>new T.Vector3(...p)));
    const vs=[], uv=[], indices=[];
    const steps=64, across=12;
    for(let i=0;i<=steps;i++) {
      const t=i/steps, width=widthAt(t);
      const tangent=curve.getTangentAt(t);
      const side=new T.Vector3(...(tail ? [1,.12,.1] : [.05,.67,.88]));
      side.addScaledVector(tangent,-side.dot(tangent)).normalize();
      side.applyAxisAngle(tangent,.23*sin(t*PI*2));
      const up=new T.Vector3().crossVectors(tangent,side);
      for(let j=0;j<=across;j++) {
        const v=j/across, f=2*v-1;
        const point=curve.getPointAt(t-(tail ? .065*(1-Math.abs(f))*t**10 : 0));
        point.addScaledVector(side,width*f).addScaledVector(up,width*(1-f*f)*.21);
        vs.push(...point.toArray());uv.push(t,v);
        if(i<steps&&j<across) {
          const k=i*(across+1)+j;
          indices.push(k,k+across+1,k+1,k+1,k+across+1,k+across+2);
        }
      }
    }
    const geo=new T.BufferGeometry();
    geo.setAttribute('position',new T.Float32BufferAttribute(vs,3));
    geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2));
    geo.setIndex(indices);geo.computeVertexNormals();
    return geo;
  }
  const bows=[];
  function ribbon(tied,loose,width,tail=false) {
    const geo=ribbonShape(tied,width,tail), end=ribbonShape(loose,width,tail);
    for(const attr of ['position','normal']) geo.morphAttributes[attr]=[end.attributes[attr]];
    bows.push(mesh(geo,silk,0,0,0,lid));
  }
  for(const s of [-1,1]) {
    const high=s===1?.06:0;
    ribbon([[0,.65,0],[s*.32,.94,-.02],[s*.68,1+high,-.03],[s*.81,.83,.04],
      [s*.67,.63,.09],[s*.32,.565,.09],[s*.04,.65,.04]],
      [[0,.58,0],[s*.44,.63,-.04],[s*.98,.82,.02],[s*1.22,.68,.24],
      [s*1.3,.39,.31],[s*1.51,.17,.21]],t=>.108+.125*sin(PI*t));
    ribbon([[s*.07,.64,.08],[s*.32,.56,.37],[s*.53,.58,.69],[s*.58,.49,.85],
      [s*.57,.25,.88],[s*.66,s===1?.08:-.11,.96]],
      [[s*.05,.58,0],[s*.52,.61,.25],[s*.83,.7,.6],[s*.98,.45,.87],
      [s*1.13,.18,1],[s*1.35,.14,.98]],t=>.09+.055*t,true);
  }
  const knot=block(.36,.305,.35,gold,0,.695,.11,.11,lid);
  knot.rotation.z=-.1;
  const charm=new T.Shape();
  for(let i=0;i<=10;i++){
    const r=i%2?.076:.146, a=i*PI/5;
    charm[i?'lineTo':'moveTo'](r*sin(a),r*cos(a));
  }
  mesh(new T.ExtrudeGeometry(charm,{depth:.024,bevelSize:.01,bevelThickness:.01,bevelSegments:2}),
    gold,.32,-.15,.816,lid).rotation.z=-.14;
  const cord=new T.CatmullRomCurve3([[.1,.58,.24],[.24,.54,.78],[.32,.43,.84],[.32,-.04,.84]].map(p=>new T.Vector3(...p)));
  mesh(new T.TubeGeometry(cord,24,.009,6),trim,0,0,0,lid);

  const open=unboxScene(scene,model,lid,bows,knot,camera);
  let expanded=false;
  return (time, lift, hover, shake, playback) => {
    if (expanded!==!!playback) {
      expanded=!!playback;
      renderer.setSize(expanded?1152:540,expanded?1152:540,false);
      if(!expanded) open(0);
    }
    const zoom=playback ? playback.focus/playback.frame : 1;
    if (camera.zoom!==zoom) {
      camera.zoom=zoom;
      camera.updateProjectionMatrix();
    }
    model.rotation.set(.235+.055*lift+.02*sin(time*1.5),-.46+.105*lift+.08*sin(time*1.28)+hover*.07,shake*.07);
    model.position.set(shake*.085,-.08+.032*sin(time*2)+hover*.05,0);
    if(playback) open(playback.elapsed,playback);
    renderer.render(scene,camera);
  };
}
