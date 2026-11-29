(() => {
  const canvas = document.querySelector('.vehicle-canvas');
  const ctx = canvas?.getContext('2d');
  if (!ctx) return;

  const assembled = document.querySelector('.vehicle-fallback');
  const exploded = new Image();
  exploded.src = canvas.dataset.explodedSrc;

  function ready(image) {
    if (image.complete) return image.naturalWidth ? Promise.resolve() : Promise.reject(new Error('Vehicle image is unavailable'));
    return new Promise((resolve, reject) => {
      image.addEventListener('load', resolve, { once:true });
      image.addEventListener('error', reject, { once:true });
    });
  }

  Promise.all([ready(assembled), ready(exploded)]).then(() => {
    const layers = [
      { bounds:[.123,.606,.754,.394], shift:[0,-.169], start:.03, duration:.89 }, // Chassis
      { bounds:[.172,.432,.197,.119], shift:[.185,.092], start:.065, duration:.27 }, // Sensors
      { bounds:[.383,.398,.258,.166], shift:[0,.111], start:.19, duration:.31 }, // Compute
      { bounds:[.652,.444,.181,.112], shift:[-.165,.071], start:.38, duration:.31 }, // Gateway
      { bounds:[.122,.025,.756,.363], shift:[0,.320], start:.02, duration:.50 }, // Shell
    ].map(layer => ({ ...layer, image: sprite(exploded, layer.bounds, 6) }));
    const cover = sprite(assembled, [0,0,1,1], 62);

    // Feather each plate in its empty studio margins so the edges can overlap cleanly.
    function sprite(source, [x,y,w,h], feather) {
      const tile = document.createElement('canvas');
      tile.width = Math.round(source.naturalWidth * w);
      tile.height = Math.round(source.naturalHeight * h);
      const paint = tile.getContext('2d');
      paint.drawImage(source, x * source.naturalWidth, y * source.naturalHeight,
        tile.width, tile.height, 0, 0, tile.width, tile.height);
      paint.globalCompositeOperation = 'destination-in';
      for (const horizontal of [true,false]) {
        const ramp = paint.createLinearGradient(0,0,horizontal ? tile.width : 0,horizontal ? 0 : tile.height);
        const fade = feather / (horizontal ? tile.width : tile.height);
        ramp.addColorStop(0,'transparent');
        ramp.addColorStop(fade,'black');
        ramp.addColorStop(1-fade,'black');
        ramp.addColorStop(1,'transparent');
        paint.fillStyle = ramp;
        paint.fillRect(0,0,tile.width,tile.height);
      }
      return tile;
    }

    const anchors = [[.275,.478],[.518,.474],[.746,.491],[.701,.795]];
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
      ctx.globalCompositeOperation = 'lighten';
      const fade = ease((progress - .025)/.105);
      const aspect = exploded.naturalWidth / exploded.naturalHeight;
      const fitWidth = Math.min(width * 1.06,height * aspect);
      const fitHeight = fitWidth / aspect;
      const left = (width-fitWidth) / 2, top = (height-fitHeight) / 2;
      if (fade < 1) {
        ctx.globalAlpha = 1-fade;
        const viewWidth = Math.min(width * 1.13,height * 1.06 * assembled.naturalWidth / assembled.naturalHeight);
        const viewHeight = viewWidth * assembled.naturalHeight / assembled.naturalWidth;
        ctx.drawImage(cover,(width-viewWidth)/2,(height-viewHeight)/2-height*.075,viewWidth,viewHeight);
      }
      if (fade > 0) {
        ctx.globalAlpha = fade;
        const positions = layers.map(({ bounds:[x,y,w,h], shift, start, duration, image }) => {
          const move = 1 - ease((progress-start)/duration);
          const dx = shift[0]*move, dy = shift[1]*move;
          ctx.drawImage(image,left+(x+dx)*fitWidth,top+(y+dy)*fitHeight,w*fitWidth,h*fitHeight);
          return [dx,dy];
        });
        ctx.globalAlpha = 1;
        ctx.globalCompositeOperation = 'source-over';
        if (step > 0) {
          const [dx,dy] = positions[step === 4 ? 0 : step];
          const [rx,ry] = anchors[step-1];
          const x = left+(rx+dx)*fitWidth, y = top+(ry+dy)*fitHeight;
          const mobile = window.innerWidth <= 850;
          const endX = mobile ? width*.5 : width;
          const endY = mobile ? Math.min(height-15,top+fitHeight+7) : height*.5;
          ctx.strokeStyle = accents[step-1];
          ctx.fillStyle = accents[step-1];
          ctx.lineWidth = 1;
          ctx.beginPath();
          ctx.moveTo(x,y);
          if (mobile) ctx.lineTo(x,endY-11);
          else ctx.lineTo(Math.max(x+16,width*.88),endY);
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
      ctx.globalAlpha = 1;
      ctx.globalCompositeOperation = 'source-over';
    }

    canvas.dispatchEvent(new CustomEvent('vehicle-renderer', { bubbles:true, detail:{ render } }));
  }).catch(() => { /* Keep the cover image and all project links available. */ });
})();
