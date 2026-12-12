// src/utils/reportCardAssets.js
// Loads the report-card images as base64 data-URIs so expo-print can embed them offline.
// Copy these files from client/public (web) into  src/assets/reportcard/  (names must match):
//   ReportCard_TopBorder.png                      (client/public/assets/)
//   StudentReport_LeftTemplate_Primary.png        (ribbon: S.F.S. PRE-PRIMARY & PRIMARY SCHOOL…)
//   StudentReport_LeftPanel_Primary.png           (Std 1–4 Term 1 grading panel)
//   StudentReport_LeftPanel_Primary_Term2.png     (Std 1–4 Term 2 "Dear Parents" strip)
//   StudentReport_RightPanel_Primary_Term2.png    (Std 1–4 Term 2 grading panel)
// Adjust the require() paths below if your assets folder is elsewhere.
import { Asset } from 'expo-asset';
import * as FileSystem from 'expo-file-system/legacy';

const MODULES = {
  border: require('../../assets/ReportCard_TopBorder.png'),
  ribbon: require('../../assets/StudentReport_LeftTemplate.png'),
  gradingT1: require('../../assets/StudentReport_LeftPanel_Primary.png'),
  parentsT2: require('../../assets/StudentReport_LeftPanel_Primary_Term2.png'),
  gradingT2: require('../../assets/StudentReport_RightPanel_Primary_Term2.png'),
};

const cache = {};

const loadOne = async (key) => {
  if (cache[key]) return cache[key];
  const asset = Asset.fromModule(MODULES[key]);
  await asset.downloadAsync();
  const uri = asset.localUri || asset.uri;
  const b64 = await FileSystem.readAsStringAsync(uri, { encoding: FileSystem.EncodingType.Base64 });
  const w = asset.width || 1;
  const h = asset.height || 1;
  cache[key] = { src: `data:image/png;base64,${b64}`, width: w, height: h, aspect: w / h };
  return cache[key];
};

/** loadReportAssets(['border','ribbon']) -> { border:{src,aspect,...}, ribbon:{...} } */
export const loadReportAssets = async (keys) => {
  const out = {};
  await Promise.all(keys.map(async (k) => { out[k] = await loadOne(k); }));
  return out;
};