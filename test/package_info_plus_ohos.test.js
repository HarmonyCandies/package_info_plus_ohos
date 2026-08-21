'use strict';

const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

const {
  GET_BUNDLE_INFO_WITH_APPLICATION,
  GET_BUNDLE_INFO_WITH_SIGNATURE_INFO,
  getBundleInfoFlags,
  applyBundleInfo,
} = require('./package_info_mapping');

const PLUGIN_ETS = path.join(
  __dirname,
  '..',
  'ohos',
  'src',
  'main',
  'ets',
  'components',
  'plugin',
  'PackageInfoPlusOhosPlugin.ets',
);

test('flag bitmask includes SIGNATURE_INFO', () => {
  const flags = getBundleInfoFlags();
  assert.equal(flags & GET_BUNDLE_INFO_WITH_SIGNATURE_INFO, GET_BUNDLE_INFO_WITH_SIGNATURE_INFO);
  assert.equal(flags & GET_BUNDLE_INFO_WITH_APPLICATION, GET_BUNDLE_INFO_WITH_APPLICATION);
  assert.equal(flags, GET_BUNDLE_INFO_WITH_APPLICATION | GET_BUNDLE_INFO_WITH_SIGNATURE_INFO);
  assert.equal(GET_BUNDLE_INFO_WITH_SIGNATURE_INFO, 0x80);
});

test('plugin requests APPLICATION | SIGNATURE_INFO', () => {
  const src = fs.readFileSync(PLUGIN_ETS, 'utf8');
  assert.match(src, /GET_BUNDLE_INFO_WITH_APPLICATION/);
  assert.match(src, /GET_BUNDLE_INFO_WITH_SIGNATURE_INFO/);
  assert.match(src, /GET_BUNDLE_INFO_WITH_APPLICATION\s*[\s\S]*?\|\s*[\s\S]*?GET_BUNDLE_INFO_WITH_SIGNATURE_INFO/);
});

test('mapping copies fingerprint when present', () => {
  const infoMap = applyBundleInfo(new Map(), {
    versionName: '1.2.3',
    versionCode: 42,
    signatureInfo: { fingerprint: 'AABBCCDDEEFF' },
    installTime: 1700000000000,
    updateTime: 1700000001000,
  });
  assert.equal(infoMap.get('buildSignature'), 'AABBCCDDEEFF');
  assert.equal(infoMap.get('version'), '1.2.3');
  assert.equal(infoMap.get('buildNumber'), '42');
  assert.equal(infoMap.get('installTime'), '1700000000000');
  assert.equal(infoMap.get('updateTime'), '1700000001000');
});

test('missing signatureInfo does not hang', async () => {
  const started = Date.now();
  const infoMap = applyBundleInfo(new Map(), {
    versionName: '0.0.1',
    versionCode: 1,
  });
  const elapsed = Date.now() - started;
  assert.ok(elapsed < 100, `mapping blocked for ${elapsed}ms without signatureInfo`);
  assert.equal(infoMap.has('buildSignature'), false);
  assert.equal(infoMap.get('version'), '0.0.1');
});

test('null signatureInfo and fingerprint are skipped', () => {
  const withoutInfo = applyBundleInfo(new Map(), { signatureInfo: null });
  assert.equal(withoutInfo.has('buildSignature'), false);

  const withoutFingerprint = applyBundleInfo(new Map(), {
    signatureInfo: { fingerprint: null },
  });
  assert.equal(withoutFingerprint.has('buildSignature'), false);
});
