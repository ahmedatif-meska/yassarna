// Learn more https://docs.expo.dev/guides/customizing-metro/
const path = require('path');
const { getDefaultConfig } = require('expo/metro-config');

const config = getDefaultConfig(__dirname);

// data/ holds the downloaded Quran dumps and built tables (tens of MB of JSON)
// for scripts/quran-data; the app never imports them, so Metro must not crawl them.
const dataDir = path.join(__dirname, 'data').replace(/[/\\]/g, '[/\\\\]');
config.resolver.blockList = [new RegExp(`^${dataDir}[/\\\\].*`)];

module.exports = config;
