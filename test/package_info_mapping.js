'use strict';

/**
 * Official @ohos.bundle.bundleManager.BundleFlag values.
 * GET_BUNDLE_INFO_WITH_APPLICATION = 0x00000001
 * GET_BUNDLE_INFO_WITH_SIGNATURE_INFO = 0x00000080
 */
const GET_BUNDLE_INFO_WITH_APPLICATION = 0x00000001;
const GET_BUNDLE_INFO_WITH_SIGNATURE_INFO = 0x00000080;

function getBundleInfoFlags() {
  return GET_BUNDLE_INFO_WITH_APPLICATION | GET_BUNDLE_INFO_WITH_SIGNATURE_INFO;
}

/**
 * Copies BundleInfo fields onto the package_info_plus method-channel map.
 * Mirrors PackageInfoPlusOhosPlugin.getAll mapping. Missing signatureInfo
 * is skipped; this never awaits or blocks.
 *
 * @param {Map<string, string>} infoMap
 * @param {object} bundleInfo
 * @returns {Map<string, string>}
 */
function applyBundleInfo(infoMap, bundleInfo) {
  if (bundleInfo.versionName != null) {
    infoMap.set('version', String(bundleInfo.versionName));
  }
  if (bundleInfo.versionCode != null) {
    infoMap.set('buildNumber', bundleInfo.versionCode.toString());
  }
  if (bundleInfo.signatureInfo != null && bundleInfo.signatureInfo.fingerprint != null) {
    infoMap.set('buildSignature', bundleInfo.signatureInfo.fingerprint);
  }
  if (bundleInfo.installTime != null) {
    infoMap.set('installTime', bundleInfo.installTime.toString());
  }
  if (bundleInfo.updateTime != null) {
    infoMap.set('updateTime', bundleInfo.updateTime.toString());
  }
  return infoMap;
}

module.exports = {
  GET_BUNDLE_INFO_WITH_APPLICATION,
  GET_BUNDLE_INFO_WITH_SIGNATURE_INFO,
  getBundleInfoFlags,
  applyBundleInfo,
};
