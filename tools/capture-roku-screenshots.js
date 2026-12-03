// Description: Launch the sideloaded BlueTube dev channel, walk through its main screens
// with ECP key presses, and save a device screenshot of each one.
// Note: only the dev channel can be captured. Sideload it first (e.g. `npm run dev:unsigned` from VS Code
// or `npm run deploy`), sign in / add subscriptions if you want populated screens, then run this script.

const { ArgumentParser } = require('argparse');
const fs = require('fs');
const os = require('os');
const path = require('path');
const { spawnSync } = require('child_process');
const { pathToFileURL } = require('url');
const rokuDeploy = require('roku-deploy');
const getEnvVars = require('./get-env-vars');

const NAV_ITEMS = ['profile', 'search', 'home', 'subscriptions', 'library', 'bookmarks', 'settings', 'remote', 'info'];
const INITIAL_NAV_INDEX = NAV_ITEMS.indexOf('home');

// Each shot focuses a nav bar item (expanded nav bar with the full BlueTube logo).
// Shots with `steps` then run extra key presses and return to the nav bar afterwards.
const SHOTS = [
    { name: 'home', nav: 'home' },
    {
        name: 'home-video-options',
        nav: 'home',
        steps: [['Right', 3000], ['Info', 2500]],
        // Close the options dialog, then Back from the screen returns focus to the nav bar
        cleanup: [['Back', 1500], ['Back', 1500]]
    },
    { name: 'subscriptions', nav: 'subscriptions' },
    { name: 'library', nav: 'library' },
    { name: 'bookmarks', nav: 'bookmarks' },
    { name: 'search', nav: 'search' },
    { name: 'settings', nav: 'settings' },
    { name: 'remote', nav: 'remote' },
    { name: 'info', nav: 'info' }
];

const STORE_WIDTH = 1920;
const STORE_HEIGHT = 1080;

function getArgumentParser() {
    const parser = new ArgumentParser({
        description: 'Capture BlueTube screenshots from a Roku running the dev channel'
    });

    parser.add_argument('--host', { help: 'Roku IP address (defaults to ROKU_DEV_TARGET)' });
    parser.add_argument('--out', { help: 'Output directory', default: 'docs/screenshots/roku' });
    parser.add_argument('--only', { help: `Comma-separated shot names (${SHOTS.map((s) => s.name).join(', ')}, channel)` });
    parser.add_argument('--channel', { help: 'YouTube channel ID (UC...) to open through the app\'s web server and capture last (saved as "channel")' });
    parser.add_argument('--no-launch', { help: 'Do not (re)launch the dev channel first', action: 'store_true', dest: 'noLaunch' });
    parser.add_argument('--launch-wait', { help: 'Milliseconds to wait after launching', type: 'int', default: 15000, dest: 'launchWait' });
    parser.add_argument('--settle', { help: 'Milliseconds to wait before each capture', type: 'int', default: 3000 });
    parser.add_argument('--store', { help: `Also write ${STORE_WIDTH}x${STORE_HEIGHT} PNG copies to <out>/store for the Roku Store listing`, action: 'store_true' });
    parser.add_argument('--store-only', { help: 'Skip the device; only write store copies of the screenshots already in --out', action: 'store_true', dest: 'storeOnly' });
    parser.add_argument('--dry-run', { help: 'Print the ECP calls and files without contacting a device', action: 'store_true', dest: 'dryRun' });

    return parser;
}

const args = getArgumentParser().parse_args();
const config = args.dryRun || args.storeOnly ? { ROKU_DEV_TARGET: 'ROKU_DEV_TARGET' } : getEnvVars(args.host ? ['ROKU_DEVPASSWORD'] : ['ROKU_DEV_TARGET', 'ROKU_DEVPASSWORD']);
const host = args.host || config.ROKU_DEV_TARGET;
const outDir = path.resolve(args.out);

function sleep(ms) {
    if (args.dryRun) {
        return Promise.resolve();
    }
    return new Promise((resolve) => setTimeout(resolve, ms));
}

async function ecp(urlPath) {
    if (args.dryRun) {
        console.log(`  POST http://<roku>:8060${urlPath}`);
        return;
    }
    const response = await fetch(`http://${host}:8060${urlPath}`, { method: 'POST' });
    if (!response.ok) {
        const hint = response.status === 403
            ? ' (enable Settings > System > Advanced system settings > Control by mobile apps on the Roku)'
            : '';
        throw new Error(`ECP ${urlPath} failed: ${response.status} ${response.statusText}${hint}`);
    }
}

async function openChannel(authorId) {
    // Uses the app's own web server, which (unlike ECP keypress) works when "Control by mobile apps" is Limited
    const url = `http://${host}:8888/api/view/open?authorId=${encodeURIComponent(authorId)}`;
    if (args.dryRun) {
        console.log(`  GET ${url.replace(host, '<roku>')}`);
        return;
    }
    const response = await fetch(url, { headers: { 'X-Playlet': '1' } });
    if (!response.ok) {
        throw new Error(`Opening channel ${authorId} failed: ${response.status} ${response.statusText}`);
    }
}

async function press(key, waitMs = 700) {
    await ecp(`/keypress/${key}`);
    await sleep(waitMs);
}

async function capture(name) {
    await sleep(args.settle);
    if (args.dryRun) {
        console.log(`  capture -> ${path.join(outDir, name)}.{jpg|png}`);
        return undefined;
    }
    fs.mkdirSync(outDir, { recursive: true });
    for (const ext of ['.jpg', '.png']) {
        fs.rmSync(path.join(outDir, name + ext), { force: true });
    }
    const file = await rokuDeploy.takeScreenshot({
        host,
        password: config.ROKU_DEVPASSWORD,
        outDir,
        outFile: name
    });
    console.log(`  saved ${path.relative(process.cwd(), file)}`);
    return file;
}

let navIndex = INITIAL_NAV_INDEX;

async function focusNavItem(item) {
    const target = NAV_ITEMS.indexOf(item);
    const key = target > navIndex ? 'Down' : 'Up';
    while (navIndex !== target) {
        await press(key, 1200);
        navIndex += key === 'Down' ? 1 : -1;
    }
}

function findChrome() {
    const candidates = [
        process.env.CHROME_PATH,
        process.env.PUPPETEER_EXECUTABLE_PATH,
        process.env['ProgramFiles(x86)'] && path.join(process.env['ProgramFiles(x86)'], 'Google/Chrome/Application/chrome.exe'),
        process.env.ProgramFiles && path.join(process.env.ProgramFiles, 'Google/Chrome/Application/chrome.exe'),
        process.env.LOCALAPPDATA && path.join(process.env.LOCALAPPDATA, 'Google/Chrome/Application/chrome.exe'),
        '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
        '/usr/bin/google-chrome',
        '/usr/bin/chromium',
        '/usr/bin/chromium-browser'
    ];
    return candidates.find((candidate) => candidate && fs.existsSync(candidate));
}

// Device screenshots match the TV's UI resolution (1920x1080 on a 1080p TV, 1280x720 on HD devices);
// the Roku Store wants 1920x1080.
function writeStoreCopy(file) {
    const chrome = findChrome();
    if (!chrome) {
        throw new Error('Chrome not found for --store. Set CHROME_PATH to a Chrome/Chromium executable.');
    }
    const storeDir = path.join(outDir, 'store');
    fs.mkdirSync(storeDir, { recursive: true });
    const outFile = path.join(storeDir, `${path.parse(file).name}.png`);

    const tempDir = fs.mkdtempSync(path.join(os.tmpdir(), 'bluetube-store-'));
    const htmlFile = path.join(tempDir, 'index.html');
    fs.writeFileSync(htmlFile, `<!doctype html><html><body style="margin:0;background:#000">
<img src="${pathToFileURL(file).href}" style="display:block;width:${STORE_WIDTH}px;height:${STORE_HEIGHT}px">
</body></html>`);

    const result = spawnSync(chrome, [
        '--headless=new',
        '--disable-gpu',
        '--hide-scrollbars',
        '--allow-file-access-from-files',
        `--user-data-dir=${path.join(tempDir, 'profile')}`,
        `--window-size=${STORE_WIDTH},${STORE_HEIGHT}`,
        `--screenshot=${outFile}`,
        pathToFileURL(htmlFile).href
    ], { encoding: 'utf8', timeout: 60000 });
    fs.rmSync(tempDir, { recursive: true, force: true });

    if (result.status !== 0 || !fs.existsSync(outFile)) {
        throw new Error(`Failed to write ${outFile}: ${result.error || result.stderr}`);
    }
    console.log(`  saved ${path.relative(process.cwd(), outFile)}`);
}

async function main() {
    const only = args.only ? new Set(args.only.split(',').map((s) => s.trim())) : undefined;
    const shots = SHOTS.filter((shot) => !only || only.has(shot.name));
    const wantChannel = args.channel && (!only || only.has('channel'));
    const files = [];

    if (!args.noLaunch) {
        console.log('Launching dev channel');
        await ecp('/launch/dev');
        await sleep(args.launchWait);
    }

    // Move focus from the home screen into the nav bar (Left is a no-op when it is already focused)
    for (let i = 0; shots.length > 0 && i < 4; i++) {
        await press('Left', 500);
    }

    for (const shot of shots) {
        console.log(`Shot: ${shot.name}`);
        await focusNavItem(shot.nav);
        for (const [key, waitMs] of shot.steps || []) {
            await press(key, waitMs);
        }
        files.push(await capture(shot.name));
        for (const [key, waitMs] of shot.cleanup || []) {
            await press(key, waitMs);
        }
    }

    // Captured last because the channel view stays open on top of the current screen.
    // (There is no player shot: Roku screenshots do not include the video plane.)
    if (wantChannel) {
        console.log('Shot: channel');
        await openChannel(args.channel);
        await sleep(8000);
        files.push(await capture('channel'));
    }

    if (args.store) {
        console.log(`Writing ${STORE_WIDTH}x${STORE_HEIGHT} store copies`);
        for (const file of files) {
            if (file) {
                writeStoreCopy(file);
            } else {
                console.log('  (dry run) skipped');
            }
        }
    }
}

function storeFromExisting() {
    const files = fs.existsSync(outDir)
        ? fs.readdirSync(outDir).filter((f) => /\.(jpg|png)$/i.test(f)).map((f) => path.join(outDir, f))
        : [];
    if (files.length === 0) {
        throw new Error(`No .jpg/.png screenshots found in ${outDir}`);
    }
    console.log(`Writing ${STORE_WIDTH}x${STORE_HEIGHT} store copies`);
    files.forEach(writeStoreCopy);
}

(async () => {
    try {
        if (args.storeOnly) {
            storeFromExisting();
        } else {
            await main();
        }
    } catch (error) {
        console.error(error.message || error);
        process.exit(1);
    }
})();
