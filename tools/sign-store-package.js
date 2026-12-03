// Description: Signs a BlueTube app zip on a dev Roku and saves the .pkg to upload to the Roku Streaming Store.
// Output goes to store-packages/ (gitignored, and outside release/, which build:unsigned wipes):
//   bluetube-app-<version>.pkg (upload this) and bluetube-app-<version>.zip (the zip that was signed).
// Usage:
//   npm run sign:store                        (signs the latest GitHub release's bluetube-app.zip)
//   npm run sign:store -- --tag 0.52.3        (signs that release's bluetube-app.zip)
//   npm run sign:store -- --zip path/to.zip   (signs a local zip)
// Reads ROKU_DEV_TARGET (unless --host is given), ROKU_DEVPASSWORD (dev mode web password) and
// ROKU_SIGN_PASSWORD (the genkey password) from the environment or .env.
// The device must be linked to the Roku developer account and hold the BlueTube signing key
// (from genkey, or Utilities > Rekey with a previously signed bluetube-app.pkg).

const fs = require('fs-extra');
const os = require('os');
const path = require('path');
const JSZip = require('jszip');
const rokuDeploy = require('roku-deploy');
const { ArgumentParser } = require('argparse');
const getEnvVars = require('./get-env-vars');

const parser = new ArgumentParser({
    description: 'Sign bluetube-app.zip on a dev Roku for the Roku Streaming Store'
});

parser.add_argument('--tag', { help: 'Release tag to download bluetube-app.zip from (default: the latest release)' });
parser.add_argument('--zip', { help: 'Local app zip to sign instead of a release' });
parser.add_argument('--host', { help: 'Roku IP address (defaults to ROKU_DEV_TARGET)' });
parser.add_argument('--repo', { help: 'GitHub repository for --tag', default: 'Kovee98/bluetube' });
parser.add_argument('--out-dir', { help: 'Folder to save the versioned .pkg and .zip to', default: path.join(__dirname, '../store-packages') });
parser.add_argument('--force', { help: 'Overwrite an existing package for the same version', action: 'store_true' });

const args = parser.parse_args();

if (args.tag && args.zip) {
    parser.error('Use either --tag or --zip, not both');
}

const requiredVars = ['ROKU_DEVPASSWORD', 'ROKU_SIGN_PASSWORD'];
if (!args.host) {
    requiredVars.push('ROKU_DEV_TARGET');
}
const config = getEnvVars(requiredVars);
const host = args.host || config.ROKU_DEV_TARGET;

async function getLatestReleaseTag() {
    const url = `https://api.github.com/repos/${args.repo}/releases/latest`;
    const response = await fetch(url, { headers: { Accept: 'application/vnd.github+json' } });
    if (!response.ok) {
        throw new Error(`Failed to find the latest release (${url}): HTTP ${response.status}`);
    }
    const release = await response.json();
    if (!release.assets?.some((asset) => asset.name === 'bluetube-app.zip')) {
        throw new Error(`The latest release (${release.tag_name}) has no bluetube-app.zip yet. Wait for the Release assets workflow to finish.`);
    }
    return release.tag_name;
}

async function readAppZip() {
    if (args.zip) {
        return fs.readFile(path.resolve(args.zip));
    }
    const tag = args.tag || (await getLatestReleaseTag());
    const url = `https://github.com/${args.repo}/releases/download/${encodeURIComponent(tag)}/bluetube-app.zip`;
    console.log(`Downloading ${url}`);
    const response = await fetch(url);
    if (!response.ok) {
        throw new Error(`Failed to download ${url}: HTTP ${response.status}`);
    }
    return Buffer.from(await response.arrayBuffer());
}

(async () => {
    const workDir = await fs.mkdtemp(path.join(os.tmpdir(), 'bluetube-sign-'));
    try {
        const zipBuffer = await readAppZip();

        // signExistingPackage reads the app title and version from the manifest in stagingDir
        const manifest = await (await JSZip.loadAsync(zipBuffer)).file('manifest')?.async('string');
        if (!manifest) {
            throw new Error('The app zip has no manifest at its root');
        }
        const stagingDir = path.join(workDir, 'staging');
        await fs.outputFile(path.join(stagingDir, 'manifest'), manifest);
        await fs.writeFile(path.join(workDir, 'bluetube-app.zip'), zipBuffer);

        const version = ['major_version', 'minor_version', 'build_version']
            .map((key) => (manifest.match(new RegExp(`^${key}=(\\d+)`, 'm')) || [])[1])
            .map((value) => (value === undefined ? '?' : String(Number(value))))
            .join('.');

        const outDir = path.resolve(args.out_dir);
        const outPkgPath = path.join(outDir, `bluetube-app-${version}.pkg`);
        const outZipPath = path.join(outDir, `bluetube-app-${version}.zip`);
        if (!args.force && (await fs.pathExists(outPkgPath))) {
            throw new Error(`${outPkgPath} already exists. Bump the version or pass --force to replace it.`);
        }

        const options = {
            host: host,
            packagePort: config.ROKU_DEV_TARGET_PORT || 80,
            password: config.ROKU_DEVPASSWORD,
            signingPassword: config.ROKU_SIGN_PASSWORD,
            outDir: workDir,
            outFile: 'bluetube-app.zip',
            stagingDir: stagingDir,
            retainStagingDir: true,
            failOnCompileError: true
        };

        console.log(`Sideloading BlueTube ${version} to ${host}`);
        await rokuDeploy.publish(options);

        console.log('Signing package');
        const remotePkgPath = await rokuDeploy.signExistingPackage(options);
        const pkgPath = await rokuDeploy.retrieveSignedPackage(remotePkgPath, options);

        await fs.ensureDir(outDir);
        await fs.move(pkgPath, outPkgPath, { overwrite: true });
        await fs.writeFile(outZipPath, zipBuffer);
        console.log(`Signed BlueTube ${version}: ${outPkgPath}`);
    } catch (error) {
        console.error(error.message || error);
        process.exitCode = 1;
    } finally {
        await fs.remove(workDir);
    }
})();
