// Positions are measured on the two Blender cameras before CSS cover cropping.
// Draw only the light, birds and leaves. The valley is a single cached still.
export function evening(canvas) {
  const ctx = canvas.getContext('2d');
  let last = -Infinity;
  const glow = ctx.createRadialGradient(0,0,0,0,0,1);
  glow.addColorStop(0, '#fffad2');
  glow.addColorStop(.16, '#ffd77080');
  glow.addColorStop(1, '#ff893000');
  function light(x,y,r,alpha) {
    ctx.save();
    ctx.translate(x,y);
    ctx.scale(r,r);
    ctx.globalAlpha = alpha;
    ctx.fillStyle = glow;
    ctx.fillRect(-1,-1,2,2);
    ctx.restore();
  }
  function pixel(x,y,w,h,color) {
    ctx.fillStyle = color;
    ctx.fillRect(Math.round(x),Math.round(y),Math.round(w),Math.round(h));
  }
  return function paint(ms) {
    if(ms-last<32) return;
    last = ms;
    const t = ms/1000;
    const width = canvas.clientWidth, height = canvas.clientHeight;
    const tall = height>=width;
    if (!width || !height) return;
    const w = tall ? 480 : 1600, h = tall ? 1008 : 960;
    const scale = Math.max(width/w,height/h);
    const dpr = Math.min(1.5,devicePixelRatio,1800/width);
    const px = Math.ceil(width*dpr), py = Math.ceil(height*dpr);
    if (canvas.width!==px || canvas.height!==py) {
      canvas.width=px;
      canvas.height=py;
    }
    ctx.setTransform(1,0,0,1,0,0);
    ctx.clearRect(0,0,px,py);
    ctx.setTransform(dpr*scale,0,0,dpr*scale,(width-w*scale)*dpr*.5,(height-h*scale)*dpr*(tall?.46:.49));
    ctx.globalCompositeOperation='lighter';
    const sun = tall?[66,285]:[330,297];
    light(...sun,tall?135:280,.14+.04*Math.sin(t*.73));
    const lights = tall?[[101,492],[271,482],[182,420],[80,431]]:[[233,620],[642,584],[366,511],[455,498],[151,543],[559,496],[1206,440],[1420,381]];
    lights.forEach(([x,y],i)=>light(x,y,(tall?48:88)+6*Math.cos(t*2.2+i),.36+.09*Math.sin(t*3+i*5)));
    for(let i=0;i<45;i++){
      const phase=(i*.618+t*.27)%1;
      const y=(tall?442:545)+phase*(tall?91:145);
      const x=(tall?65:269)+(tall?196:264)*(.5+.48*Math.sin(i*16.13))+phase*24;
      ctx.globalAlpha=.32*Math.sin(phase*Math.PI)**2*(1+Math.cos(i+t*3));
      pixel(x,y,(tall?4:10)+i%7,2,'#ffc461');
    }
    for(let i=1;i<=49;i++){
      const age=(i*.73+t*(.06+i%5*.008))%1;
      const x=w*((i*.381966)%1)+Math.sin(i+t*.88)*22;
      const y=h*(.78+.27*Math.sin(i*16)+.13-.32*age);
      const r=(tall?1.5:3)+i%3;
      const a=Math.sin(age*Math.PI)**2*(.58+.42*Math.sin(t*2+i));
      light(x,y,r*5,a*.75);
      ctx.globalAlpha=a;
      pixel(x-r/2,y-r/2,r,r,'#ffe590');
    }
    ctx.globalCompositeOperation='source-over';
    ctx.globalAlpha=1;
    // V formation. A tapered wing rotates about each shoulder on a separate beat.
    for(let i=0;i<7;i++){
      const rank=Math.ceil(i/2);
      const unit=tall?1.45:2.75;
      const progress=((t/(tall?22:38)+.29)%1);
      const x=progress*(w+unit*94)-unit*(14+rank*12);
      const y=h*(.31-.23*progress)+((i%2?1:-1)*rank*5+Math.sin(t+i))*unit;
      const flap=Math.sin(t*5.1+i*1.3)*.9;
      const c='#432e35';
      pixel(x,y,unit*2.5,unit,c);
      for(const side of [-1,1])for(let j=0;j<4;j++)
        pixel(x+unit*side*j,y+unit*(flap*j-.5),unit*1.45,unit*1.25,c);
    }
    for(let i=0;i<10;i++){
      const phase=(t*.081+i*.618)%1;
      const x=w*(.035+.13*Math.sin(i*34)+phase*.28)+Math.sin(i+t*1.8)*16;
      const y=h*(.07+phase*.95)+10*Math.cos(i+t*1.9);
      ctx.globalAlpha=.82*Math.sin(phase*Math.PI)**.5;
      const r=(tall?3:6)+i%4;
      pixel(x,y,r,r*(.65+.4*Math.cos(t*3+i)),i%2?'#d9942b':'#7e982b');
      pixel(x+r*.7,y-r*.32,r*.65,r*.55,'#ffcc50');
    }
    ctx.globalAlpha=1;
  };
}
