const fs = require('fs');
const path = require('path');

/* decode the name the same way the download task does, "my%20template.aep" => "my template.aep" */
const getCacheFileName = (src) => {
    try {
        return path.basename(decodeURI(src));
    } catch (e) {
        return path.basename(src);
    }
}

async function findValidateCache(asset, settings, cacheDirectory, ttl, useOriginal) {
    if (asset.src.startsWith('file://')) {
        settings.logger.log(`> Skipping cache for ${asset.src}; local file protocol is being used`);
        return;
    }

    const fileName = getCacheFileName(asset.src);
    const maybeCachedFileLocation = path.join(cacheDirectory, fileName);

    if (!fs.existsSync(maybeCachedFileLocation)) {
        settings.logger.log(`> Cached file not found at ${maybeCachedFileLocation}`);
        return;
    }

    if (ttl) {
        const birthtime = fs.statSync(maybeCachedFileLocation).birthtimeMs;
        if (Date.now() - birthtime > ttl) {
            settings.logger.log(`> Cached file expired at ${maybeCachedFileLocation}`);
            settings.logger.log(`> Deleting cache at ${maybeCachedFileLocation}`);
            fs.unlinkSync(maybeCachedFileLocation);
            return;
        }
    }

    settings.logger.log(`> Cached file found at ${maybeCachedFileLocation}`);
    settings.logger.log(`> Old source: ${asset.src}`);
    /* file urls get decoded on download, so a percent sign in the path has to be escaped */
    asset.src = `file://${maybeCachedFileLocation.replace(/%/g, '%25')}`;
    if (useOriginal) asset.useOriginal = true;
    settings.logger.log(`> New source: ${asset.src}`);
}

const predownload = async (job, settings, { cacheDirectory, ttl, cacheAssets, useOriginal }) => {
    // Job template
    await findValidateCache(job.template, settings, cacheDirectory, ttl, useOriginal);

    if (!cacheAssets) {
        return;
    }

    // Job assets
    for (const asset of job.assets) {
        // Only asset types that can be downloaded files
        if (['image', 'audio', 'video', 'script', 'static'].includes(asset.type)) {
            await findValidateCache(asset, settings, cacheDirectory, ttl, useOriginal);
        }
    }
}

async function saveCache(asset, settings, workpath, cacheDirectory) {
    if (asset.src.startsWith('file://')) {
        settings.logger.log(`> Skipping cache for ${asset.src}; local file protocol is being used`);
        return;
    }

    if (!fs.existsSync(cacheDirectory)) {
        settings.logger.log(`> Creating cache directory at ${cacheDirectory}`);
        fs.mkdirSync(cacheDirectory);
    }

    const fileName = getCacheFileName(asset.src);
    const from = asset.dest ? asset.dest: path.join(workpath, fileName);
    const to = path.join(cacheDirectory, fileName);
    settings.logger.log(`> Copying from ${from} to ${to}`);

    fs.copyFileSync(from, to);
}

const postdownload = async (job, settings, { cacheDirectory, cacheAssets }) => {
    await saveCache(job.template, settings, job.workpath, cacheDirectory); // Job template

    if (!cacheAssets) {
        return;
    }

    // Job assets
    for (const asset of job.assets) {
        if (['image', 'audio', 'video', 'script', 'static'].includes(asset.type)) {
            await saveCache(asset, settings, job.workpath, cacheDirectory);
        }
    }
}

module.exports = (job, settings, { cacheDirectory, ttl, cacheAssets, useOriginal = false }, type) => {
    if (!cacheDirectory) {
        throw new Error(`cacheDirectory not provided.`);
    }

    cacheDirectory = cacheDirectory.replace('~', require('os').homedir());

    if (fs.existsSync(cacheDirectory) && !fs.lstatSync(cacheDirectory).isDirectory()) {
        throw new Error(`Cache path of ${cacheDirectory} exists but is not a directory, stopping`);
    }

    if (type === 'predownload') {
        return predownload(job, settings, { cacheDirectory, ttl, cacheAssets, useOriginal }, type);
    }

    if (type === 'postdownload') {
        return postdownload(job, settings, { cacheDirectory, cacheAssets }, type);
    }

    return Promise.resolve();
}
