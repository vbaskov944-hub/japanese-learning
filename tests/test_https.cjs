const assert = require('node:assert/strict');
const {execFileSync} = require('node:child_process');
const {createHash, X509Certificate} = require('node:crypto');
const fs = require('node:fs');
const https = require('node:https');
const os = require('node:os');
const path = require('node:path');
const zlib = require('node:zlib');
const {pathToFileURL} = require('node:url');
const {chromium, webkit} = require('playwright');

const root = path.resolve(__dirname, '..');
const files = {
  'kana-start.html': 'text/html; charset=utf-8',
  'kana-sw.js': 'text/javascript; charset=utf-8',
  'kana.webmanifest': 'application/manifest+json',
  'kana-icon.png': 'image/png',
};

async function main() {
  const temp = fs.mkdtempSync(path.join(os.tmpdir(), 'kana-https-'));
  let browser, server;
  try {
    const key = path.join(temp, 'key.pem');
    const cert = path.join(temp, 'cert.pem');
    execFileSync('openssl', ['req','-x509','-newkey','rsa:2048','-nodes',
      '-keyout',key,'-out',cert,'-days','1','-subj','/CN=localhost',
      '-addext','subjectAltName=DNS:localhost'], {stdio:'ignore'});

    const resources = new Map(Object.entries(files).map(([name,type]) => {
      const file = fs.readFileSync(path.join(root,name));
      const body = name==='kana-start.html' ? zlib.gzipSync(file) : file;
      const etag = '"' + createHash('sha256').update(body).digest('hex') + '"';
      return [name,{body,type,etag}];
    }));
    const events = [];
    server = https.createServer({key:fs.readFileSync(key),cert:fs.readFileSync(cert)}, (req,res) => {
      const name = new URL(req.url,'https://localhost').pathname.slice(1);
      const resource = resources.get(name);
      if (!resource) return res.writeHead(404).end();
      const {body,type,etag} = resource;
      const headers = {'Content-Type':type, 'Cache-Control':'no-cache', ETag:etag};
      if (name==='kana-start.html') headers['Content-Encoding']='gzip';
      const unchanged = req.headers['if-none-match']===etag;
      events.push({name,status:unchanged?304:200,bytes:unchanged?0:body.length});
      if (unchanged) return res.writeHead(304,headers).end();
      res.writeHead(200,{...headers,'Content-Length':body.length}).end(body);
    });
    await new Promise(resolve => server.listen(0,'127.0.0.1',resolve));
    const url = 'https://localhost:'+server.address().port+'/kana-start.html';
    const spki = new X509Certificate(fs.readFileSync(cert)).publicKey.export({type:'spki',format:'der'});
    const pin = createHash('sha256').update(spki).digest('base64');
    const useWebKit = process.env.KANA_BROWSER==='webkit';
    browser = useWebKit ? await webkit.launch() : await chromium.launch({
      executablePath:process.env.CHROMIUM || undefined,
      args:['--ignore-certificate-errors-spki-list='+pin],
    });
    const context = await browser.newContext({ignoreHTTPSErrors:useWebKit});
    const page = await context.newPage();
    const errors = [];
    page.on('pageerror',error=>errors.push(error.message));
    await page.goto(url+'#n5-topic-6');
    await page.waitForFunction(()=>isSecureContext && !!navigator.serviceWorker.controller);
    assert(await page.getByText('Курс сохранён для занятий без сети.').isVisible());
    const htmlRequests = events.filter(event=>event.name==='kana-start.html');
    assert.equal(htmlRequests[0]?.status,200);
    const cached = await page.evaluate(async()=>(await caches.match(new URL('kana-start.html',location.href)))?.ok);
    assert(cached, 'The service worker must have cached the complete HTML after installation');
    const navigationMs = await page.evaluate(()=>performance.getEntriesByType('navigation')[0].duration);
    if (useWebKit) {
      // Terminate the real server to keep the service worker's own network path observable.
      server.closeAllConnections();
      await new Promise(resolve=>server.close(resolve));
      server = null;
    } else {
      await context.setOffline(true);
    }
    await page.reload();
    await page.locator('#unit-writing select').waitFor();
    for (const [select,rate] of [['0.8',.8],['1',1]]) {
      await page.locator('#catalog [data-speed]').selectOption(select);
      await page.locator('button[data-sound="example-6"]:visible').click();
      await page.waitForFunction(()=>playing?.audio.currentTime>0);
      assert.equal(await page.evaluate(()=>playing.audio.playbackRate),rate);
      await page.evaluate(()=>stopSound());
    }
    assert.deepEqual(errors,[]);
    const stats = htmlRequests.map(({status,bytes})=>[status,bytes]);
    console.log(`PASS HTTPS initial install and offline audio in ${browser.browserType().name()} ${browser.version()}`);
    console.log(`Cold navigation ${navigationMs.toFixed(1)} ms, HTML [status, wire bytes] ${JSON.stringify(stats)}`);
    if (useWebKit) {
      const standalone = await browser.newContext();
      await standalone.route(/^https?:\/\//,route=>route.abort('internetdisconnected'));
      const local = await standalone.newPage();
      const file = pathToFileURL(path.join(root,'kana-start.html')).href;
      await local.goto(file+'#n5-topic-6');
      await local.locator('button[data-sound="example-6"]:visible').click();
      await local.waitForFunction(()=>playing?.audio.currentTime>0);
      await local.goto(file+'#n5-final');
      await local.getByText('Начать без таймера').click();
      await local.locator('#n5-exam .menu button').first().click();
      await local.waitForFunction(()=>courseState.exam?.answers.length===1);
      await local.reload();
      assert(await local.evaluate(()=>courseState.exam?.answers.length===1));
      await standalone.close();
      console.log('PASS standalone HTML with network blocked, audio and exam reload');
    }
  } finally {
    await browser?.close();
    await new Promise(resolve => server ? server.close(resolve) : resolve());
    fs.rmSync(temp,{recursive:true,force:true});
  }
}

main().catch(error=>{console.error(error);process.exitCode=1});
