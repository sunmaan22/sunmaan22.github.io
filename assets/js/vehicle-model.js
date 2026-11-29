(() => {
  const canvas = document.querySelector('.vehicle-canvas');
  const ctx = canvas?.getContext('2d');
  if (!ctx) return;

  const faces = [];
  const add = (part, points, fill, edge = '') => faces.push({ part, points, fill, edge });
  const accents = ['#e5daff', '#79ebff', '#c7ff72', '#ba9aff', '#ffab73'];

  function box(part, x, y, z, l, h, w, colors) {
    const a = x - l / 2, b = x + l / 2, c = z - w / 2, d = z + w / 2;
    const t = y + h;
    add(part, [[a,t,c],[b,t,c],[b,t,d],[a,t,d]], colors[0], colors[3]);
    add(part, [[a,y,d],[a,t,d],[b,t,d],[b,y,d]], colors[1]);
    add(part, [[b,y,d],[b,t,d],[b,t,c],[b,y,c]], colors[2]);
    add(part, [[a,y,c],[a,t,c],[b,t,c],[b,y,c]], colors[1]);
    add(part, [[a,y,d],[a,t,d],[a,t,c],[a,y,c]], colors[2]);
  }

  function cylinder(part, x, y, z, radius, width, colors, vertical = false) {
    const sides = 32;
    const point = (angle, side) => vertical
      ? [x + radius * Math.cos(angle), y + side * width / 2, z + radius * Math.sin(angle)]
      : [x + radius * Math.cos(angle), y + radius * Math.sin(angle), z + side * width / 2];
    for (let i = 0; i < sides; i++) {
      const a = i / sides * Math.PI * 2, b = (i + 1) / sides * Math.PI * 2;
      add(part, [point(a,-1), point(b,-1), point(b,1), point(a,1)], colors[i % 2]);
    }
    for (const side of [-1, 1]) {
      add(part, Array.from({ length:sides }, (_, i) => point(i / sides * Math.PI * 2, side)), colors[2], colors[3]);
    }
  }

  // A stylized engineering model. Dimensions and module positions are illustrative.
  const sections = [
    [-2.45,.83,.74],[-2.12,1.04,1.01],[-1.28,1.13,1.04],
    [.25,1.10,1.03],[1.08,1.04,1.02],[1.91,.97,.99],[2.32,.82,.88],[2.45,.61,.77],
  ];
  const paint = ['#d6c6f8','#edddff','#b89be7','#8c6ab2','#493565'];
  for (let i = 1; i < sections.length; i++) {
    const [a, at, aw] = sections[i - 1], [b, bt, bw] = sections[i];
    add('body', [[a,at,-aw*.86],[b,bt,-bw*.86],[b,bt,bw*.86],[a,at,aw*.86]], paint[0]);
    for (const side of [-1,1]) {
      add('body', [[a,at,side*aw*.86],[b,bt,side*bw*.86],[b,bt-.15,side*bw],[a,at-.15,side*aw]], paint[1]);
      add('body', [[a,at-.15,side*aw],[b,bt-.15,side*bw],[b,.57,side*bw],[a,.57,side*aw]], paint[2]);
      add('body', [[a,.57,side*aw],[b,.57,side*bw],[b,.40,side*bw*.87],[a,.40,side*aw*.87]], paint[3]);
    }
  }
  for (const [x,y,w] of [sections[0], sections.at(-1)]) {
    add('body', [[x,y,-w*.86],[x,y,w*.86],[x,.43,w*.85],[x,.43,-w*.85]], paint[3]);
  }
  // Glazing, pillars and roof panels.
  add('body', [[-.98,1.59,-.61],[.13,1.62,-.63],[.18,1.62,.63],[-.98,1.59,.61]], '#ead9fa', '#fcf0ff');
  add('body', [[.13,1.62,-.63],[.18,1.62,.63],[1.08,1.046,.89],[1.08,1.046,-.89]], ['#65598f','#1e203a'], '#bfabed');
  add('body', [[-.98,1.59,-.61],[-.98,1.59,.61],[-1.82,1.082,.86],[-1.82,1.082,-.86]], ['#66568f','#28203f'], '#ad92d6');
  for (const s of [-1,1]) {
    add('body', [[-1.82,1.086,s*.86],[-.98,1.59,s*.61],[.18,1.62,s*.63],[1.08,1.05,s*.89]], ['#66578f','#28213f'], '#d5bbf5');
    add('body', [[-.50,1.603,s*.62],[-.37,1.607,s*.62],[-.27,1.104,s*.895],[-.37,1.11,s*.894]], '#ad93d1');
    add('body', [[-.37,1.094,s*.913],[.69,1.066,s*.897],[.66,.64,s*1.037],[-.32,.64,s*1.042]], '#c2a8ec', '#a287c9');
    add('body', [[.32,1.042,s*.933],[.61,1.040,s*.934],[.59,.996,s*.972],[.30,.997,s*.972]], '#755a9d');
    add('body', [[1.93,.97,s*.84],[2.33,.82,s*.76],[2.43,.69,s*.76],[2.18,.75,s*.91]], '#f7f4ff', '#b8ddff');
    add('body', [[-2.45,.775,s*.72],[-2.16,.941,s*.85],[-2.17,.858,s*.92],[-2.45,.697,s*.72]], '#fa759d');
  }
  add('body', [[2.46,.58,-.59],[2.46,.58,.59],[2.46,.46,.51],[2.46,.46,-.51]], '#1c182e', '#796199');

  // Floor, axles, wheels and a generic control unit.
  const metal = ['#565168','#272338','#1e1a2d','#8a779e'];
  box('drive',0,.27,0,4.48,.14,1.56,metal);
  for (const x of [-1.57,1.58]) {
    box('drive',x,.407,0,.20,.12,2.06,metal);
    for (const s of [-1,1]) {
      cylinder('drive',x,.43,s*.99,.44,.30,['#201a29','#30263a','#211b2c','#4b3d5a']);
      for (const [r,w,c] of [[.312,.015,['#3e314f','#4b3c5c','#675482','#a99ac3']],[.248,.018,['#211d2e','#211d2e','#281f39','#aaa1bc']],[.077,.024,['#a7a0ba','#a7a0ba','#d3cae6','#6e5b83']]]) {
        cylinder('drive',x,.43,s*1.15,r,w,c);
      }
      for (let i = 0; i < 5; i++) {
        const a = i * Math.PI * .4, p = (r,d) => [x + r*Math.cos(a+d),.43 + r*Math.sin(a+d),s*1.166];
        add('drive',[p(.064,-.26),p(.249,-.055),p(.248,.11),p(.064,.28)], '#b7aeca');
      }
    }
  }
  box('drive',1.03,.42,0,.60,.21,.65,['#7e5671','#502d4a','#443047','#ffab73']);

  // Roof LiDAR and a forward-facing camera pod.
  cylinder('sensor',-.42,1.68,0,.24,.12,['#283444','#263348','#4c93af','#7de5ef'],true);
  cylinder('sensor',-.42,1.77,0,.19,.08,['#22546b','#2a7791','#83dceb','#ddfaff'],true);
  box('sensor',.48,1.39,0,.24,.10,.30,['#3a758c','#203d57','#23465e','#79ebff']);

  // Compute board, heat sink and connector banks.
  box('compute',.43,.54,-.09,.86,.07,.64,['#286655','#153d3d','#164241','#a6efad']);
  box('compute',.45,.61,-.10,.43,.12,.39,['#799e7d','#40725f','#436862','#d1ffab']);
  for (let i = 0; i < 6; i++) box('compute',.27+i*.072,.73,-.10,.028,.074,.34,['#b3db95','#6b9876','#87b487','#ccf2aa']);
  for (const z of [-.335,.165]) box('compute',.54,.61,z,.43,.045,.065,['#e2c785','#a47d54','#6c574d']);

  // Gateway ECU and a pair of representative bus connectors.
  box('network',-1.02,.50,.32,.78,.12,.60,['#76639d','#403656','#503e69','#c5a6ff']);
  box('network',-1,.62,.32,.54,.11,.40,['#a585d1','#594573','#6e538b','#dfc6ff']);
  for (let i = 0; i < 5; i++) box('network',-1.25+i*.115,.51,.665,.062,.08,.14,['#bda0de','#765795','#684b85']);

  const order = { body:0, sensor:1, compute:2, network:3, drive:4 };
  const destinations = [[-.40,1.04,-.35],[-1.80,.90,.50],[.53,1.12,1.20],[-1.20,.28,1.21],[.55,-.48,.30]];
  const anchors = [[.2,1.48,0],[-.42,1.83,0],[.45,.83,-.10],[-1,.77,.32],[1.58,.44,.99]];
  const clamp = value => Math.max(0, Math.min(1, value));
  const smooth = value => value * value * (3 - 2 * value);

  function render(progress, step) {
    const { width, height } = canvas.getBoundingClientRect();
    if (!width || !height) return;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    if (canvas.width !== Math.round(width*dpr) || canvas.height !== Math.round(height*dpr)) {
      canvas.width = Math.round(width*dpr);
      canvas.height = Math.round(height*dpr);
    }
    ctx.setTransform(dpr,0,0,dpr,0,0);
    ctx.clearRect(0,0,width,height);
    const spread = smooth(clamp(progress * 2));
    const size = Math.min(width/(5.65+spread*1.9),height/(3.8+spread*1.2));
    const project = ([x,y,z]) => [width*.50+(x*.82-z*.57)*size,
      height*(.535+spread*.145)+(-y*.84+(x*.57+z*.82)*.54)*size,
      (x*.57+z*.82)*.84+y*.54];
    const offsets = destinations.map((xyz,i) => {
      const fraction = smooth(clamp(i === 0 ? (progress-.07)*3.5 : (progress-(i-1)*.22)*4));
      return xyz.map(value => value * fraction);
    });
    const shifted = (point,i) => project(point.map((value,axis) => value+offsets[i][axis]));
    const path = points => {
      ctx.beginPath();
      for (const [i,[x,y]] of points.entries()) i ? ctx.lineTo(x,y) : ctx.moveTo(x,y);
    };

    const floor = project([0,-.54,0]);
    const halo = ctx.createRadialGradient(floor[0],floor[1],0,floor[0],floor[1],size*2.64);
    halo.addColorStop(0,'#ad7eff6b');
    halo.addColorStop(.43,'#7235d152');
    halo.addColorStop(1,'#4e219500');
    ctx.save();
    ctx.translate(floor[0],floor[1]);
    ctx.scale(1,.42);
    ctx.translate(-floor[0],-floor[1]);
    ctx.fillStyle = halo;
    ctx.fillRect(0,0,width,height*1.6);
    for (const radius of [1.72,2.25,2.73]) {
      ctx.beginPath();
      ctx.arc(floor[0],floor[1],size*radius,0,Math.PI*2);
      ctx.lineWidth = 1;
      ctx.strokeStyle = '#bc9aef42';
      ctx.stroke();
    }
    ctx.restore();

    const bodyOpacity = 1 - .76 * smooth(clamp((progress-.14)*4));
    const drawing = faces.map(face => {
      const id = order[face.part];
      const points = face.points.map(point => shifted(point,id));
      const depth = points.reduce((sum,point) => sum + point[2],0) / points.length;
      return { ...face, id, points, depth };
    }).sort((a,b) => a.depth-b.depth);
    for (const { points, fill, edge, id } of drawing) {
      const [a,b,c] = points;
      const cross = (b[0]-a[0])*(c[1]-a[1])-(b[1]-a[1])*(c[0]-a[0]);
      if (Math.abs(cross) < .01) continue;
      ctx.globalAlpha = id === 0 ? bodyOpacity : 1;
      path(points);
      ctx.closePath();
      if (Array.isArray(fill)) {
        const ys = points.map(point => point[1]);
        const shade = ctx.createLinearGradient(0,Math.min(...ys),0,Math.max(...ys)+.1);
        shade.addColorStop(0,fill[0]);
        shade.addColorStop(1,fill[1]);
        ctx.fillStyle = shade;
      } else ctx.fillStyle = fill;
      ctx.fill();
      if (!edge) continue;
      ctx.strokeStyle = edge;
      ctx.lineWidth = .7;
      ctx.stroke();
    }
    ctx.globalAlpha = 1;

    if (step === 0) return;
    const [x,y] = shifted(anchors[step],step);
    const mobile = window.innerWidth <= 760;
    const lineX = mobile ? width * .5 : width;
    const lineY = mobile ? height - 6 : height * .5;
    const bend = mobile ? [lineX,y+(lineY-y)*.74] : [x+(lineX-x)*.72,lineY];
    ctx.strokeStyle = accents[step];
    ctx.lineWidth = 1;
    ctx.setLineDash([4,4]);
    path([[x,y],bend,[lineX,lineY]]);
    ctx.stroke();
    ctx.setLineDash([]);
    ctx.beginPath();
    ctx.arc(x,y,12,0,Math.PI*2);
    ctx.stroke();
    ctx.fillStyle = accents[step];
    ctx.beginPath();
    ctx.arc(x,y,4,0,Math.PI*2);
    ctx.fill();
  }

  canvas.dispatchEvent(new CustomEvent('vehicle-renderer', { bubbles:true, detail:{ render } }));
})();
