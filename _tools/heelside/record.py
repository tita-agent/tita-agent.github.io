# Optional: record a deterministic film and cover from the same scene.
# Start Jekyll first. Requires Python Playwright, Chromium and ffmpeg in PATH.
import base64
import shutil
import subprocess
import tempfile
from pathlib import Path
from playwright.sync_api import sync_playwright

out = Path(__file__).resolve().parents[2] / 'assets' / 'heelside'
fps = 24
with sync_playwright() as p, tempfile.TemporaryDirectory() as folder:
    browser = p.chromium.launch(executable_path=shutil.which('chromium'), headless=True,
                              args=['--enable-unsafe-swiftshader'])
    page = browser.new_page(viewport={'width': 1280, 'height': 720})
    page.goto('http://127.0.0.1:4000/')
    page.evaluate("""async () => {
      const {createScene} = await import('/assets/heelside/scene.js');
      const {angle, blend, phases} = await import('/assets/heelside/rider.js');
      const movie = document.createElement('canvas');
      const scene = await createScene(movie);
      const overlay = document.createElement('canvas');
      overlay.width=1280;
      overlay.height=720;
      const ctx=overlay.getContext('2d');
      await document.fonts.ready;
      scene.resize(1280,720,1);
      window.frame = (t) => {
        const still=t<0;
        if(still)t=.48;
        scene.setCamera('follow');
        if(!still) scene.rotate(-1.10*blend(.17,.47,t)-1.14*blend(.57,.91,t),
                              .025*blend(0,.42,t)+.15*blend(.57,.94,t));
        scene.draw(t);
        if(still) return movie.toDataURL('image/webp',.93).split(',')[1];
        ctx.drawImage(movie,0,0);
        const index=phases.findLastIndex(p=>p<=t);
        const labels=['释放前刃','后刃入弯','弯中承压','出弯换刃'];
        const hints=['逐渐放平雪板','小腿轻靠高背','双膝朝向脚尖','逐步减小刃角'];
        function label(text,x,y,size,ink) {
          ctx.font='bold '+size+'px Space, sans-serif';
          ctx.fillStyle=ink;
          ctx.fillText(text,x,y);
        }
        label('Tita Blog   /   单板八字刻滑 · 后刃',42,57,23,'#112f59');
        ctx.beginPath();
        ctx.roundRect(36,527,299,142,18);
        ctx.fillStyle='#ffffffeb';
        ctx.fill();
        label('0'+(index+1)+'   '+labels[index],56,570,29,'#172a40');
        label(hints[index],56,609,23,'#3454ef');
        const deg=Math.round(angle(t));
        label((deg<0?'前刃':deg>0?'后刃':'平板')+'   '+Math.abs(deg)+'°   ·   示意',56,645,19,'#486178');
        ctx.fillStyle='#3454ef';
        ctx.fillRect(0,712,1280*t,8);
        return overlay.toDataURL('image/jpeg',.95).split(',')[1];
      };
    }""")
    target = Path(folder)
    (target / 'cover.webp').write_bytes(base64.b64decode(page.evaluate('frame(-1)')))
    for i in range(fps*10):
        data = page.evaluate('t=>frame(t)', i / (fps*10))
        (target / f'{i:04d}.jpg').write_bytes(base64.b64decode(data))
        if i % fps == 0:
            print('Frames', i, flush=True)
    browser.close()
    subprocess.run(['ffmpeg','-loglevel','error','-framerate',str(fps),'-i',str(target / '%04d.jpg'),
                    '-c:v','libx264','-threads','3','-crf','19','-pix_fmt','yuv420p','-movflags','+faststart',
                    str(target / 'turn.mp4')], check=True)
    for name in ['turn.mp4','cover.webp']:
        shutil.copyfile(target / name, out / name)
