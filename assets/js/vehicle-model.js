(() => {
  const canvas = document.querySelector('.vehicle-canvas');
  const ctx = canvas?.getContext('2d');
  if (!ctx) return;

  const exploded = document.querySelector('.vehicle-fallback img');

  function ready(image) {
    if (image.complete) return image.naturalWidth ? Promise.resolve() : Promise.reject(new Error('Vehicle image is unavailable'));
    return new Promise((resolve, reject) => {
      image.addEventListener('load', resolve, { once:true });
      image.addEventListener('error', reject, { once:true });
    });
  }

  ready(exploded).then(() => {
    const shellOutline = [
      [337,59],[396,61],[445,75],[479,111],[498,150],[507,206],[506,294],
      [511,319],[532,353],[528,370],[510,370],[507,742],[501,815],[487,882],
      [465,915],[426,938],[372,950],[319,947],[270,937],[234,917],[207,884],
      [192,835],[183,773],[182,369],[164,369],[163,351],[182,326],[182,202],
      [188,153],[206,115],[233,84],[274,68],
    ];
    const layers = [
      { bounds:[.390,.053,.249,.870], shift:0, start:0, duration:1 }, // Center chassis
      { bounds:[.705,.181,.205,.122], shift:-.29, start:.075, duration:.24 }, // Sensors
      { bounds:[.706,.377,.205,.194], shift:-.29, start:.265, duration:.29 }, // Compute
      { bounds:[.707,.671,.205,.155], shift:-.29, start:.473, duration:.31 }, // Gateway
      { bounds:[.100,.048,.254,.887], shift:.290, start:.01, duration:.65, outline:shellOutline },
    ].map(layer => ({ ...layer, image: sprite(exploded, layer.bounds, layer.outline) }));

    // Feather each plate in its empty studio margins so the edges can overlap cleanly.
    function sprite(source, [x,y,w,h], outline) {
      const tile = document.createElement('canvas');
      tile.width = Math.round(source.naturalWidth * w);
      tile.height = Math.round(source.naturalHeight * h);
      const paint = tile.getContext('2d');
      if (outline) {
        paint.beginPath();
        for (const [index,[px,py]] of outline.entries()) {
          const at = [px - x*source.naturalWidth, py - y*source.naturalHeight];
          if (index === 0) paint.moveTo(...at);
          else paint.lineTo(...at);
        }
        paint.closePath();
        paint.clip();
      }
      paint.drawImage(source, x * source.naturalWidth, y * source.naturalHeight,
        tile.width, tile.height, 0, 0, tile.width, tile.height);
      paint.globalCompositeOperation = 'destination-in';
      for (const horizontal of [true,false]) {
        const ramp = paint.createLinearGradient(0,0,horizontal ? tile.width : 0,horizontal ? 0 : tile.height);
        const fade = 6 / (horizontal ? tile.width : tile.height);
        ramp.addColorStop(0,'transparent');
        ramp.addColorStop(fade,'black');
        ramp.addColorStop(1-fade,'black');
        ramp.addColorStop(1,'transparent');
        paint.fillStyle = ramp;
        paint.fillRect(0,0,tile.width,tile.height);
      }
      return tile;
    }

    const anchors = [[.857,.237],[.809,.477],[.809,.733],[.581,.216]];
    const accents = ['#acd9eb','#d1dfb1','#c8c3e9','#e9ceaf'];
    function ease(value) {
      const t = Math.min(1,Math.max(0,value));
      return t * t * (3-2*t);
    }

    function render(progress, step) {
      const { width, height } = canvas.getBoundingClientRect();
      if (!width || !height) return;
      const dpr = Math.min(window.devicePixelRatio || 1,2);
      const pixels = [Math.round(width*dpr),Math.round(height*dpr)];
      if (canvas.width !== pixels[0] || canvas.height !== pixels[1]) {
        canvas.width = pixels[0];
        canvas.height = pixels[1];
      }
      ctx.setTransform(dpr,0,0,dpr,0,0);
      ctx.clearRect(0,0,canvas.width/dpr,canvas.height/dpr);
      ctx.fillStyle = '#101114';
      ctx.fillRect(0,0,canvas.width/dpr,canvas.height/dpr);
      const aspect = exploded.naturalWidth / exploded.naturalHeight;
      const zoom = 1 + (window.innerWidth <= 850 ? .32 : .22) * (1-ease(progress/.62));
      const fitWidth = Math.min(width * 1.05 * zoom,height * aspect);
      const fitHeight = fitWidth / aspect;
      const left = (width-fitWidth) / 2, top = (height-fitHeight) / 2;
      const positions = layers.map(({ bounds:[x,y,w,h], shift, start, duration, outline, image }, index) => {
        const visible = index === 0 || outline ? 1 : ease((progress-start)/.115);
        const dx = shift * (1-ease((progress-start)/duration));
        ctx.globalCompositeOperation = outline ? 'source-over' : 'lighten';
        ctx.globalAlpha = visible;
        ctx.drawImage(image,left+(x+dx)*fitWidth,top+y*fitHeight,w*fitWidth,h*fitHeight);
        return dx;
      });
      ctx.globalAlpha = 1;
      ctx.globalCompositeOperation = 'source-over';
      if (step > 0) {
        const dx = positions[step === 4 ? 0 : step];
        const [rx,ry] = anchors[step-1];
        const x = left+(rx+dx)*fitWidth, y = top+ry*fitHeight;
        const mobile = window.innerWidth <= 850;
        const endX = mobile ? width*.5 : width;
        const endY = mobile ? Math.min(height-11,top+fitHeight+7) : height*.5;
        ctx.strokeStyle = accents[step-1];
        ctx.fillStyle = accents[step-1];
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.moveTo(x,y);
        if (mobile) ctx.lineTo(x,endY-11);
        else ctx.lineTo(Math.max(x+15,width*.89),endY);
        ctx.lineTo(endX,endY);
        ctx.stroke();
        ctx.beginPath();
        ctx.arc(x,y,8,0,Math.PI*2);
        ctx.stroke();
        ctx.beginPath();
        ctx.arc(x,y,2.5,0,Math.PI*2);
        ctx.fill();
      }
    }

    canvas.dispatchEvent(new CustomEvent('vehicle-renderer', { bubbles:true, detail:{ render } }));
  }).catch(() => { /* Keep the cover image and all project links available. */ });
})();
