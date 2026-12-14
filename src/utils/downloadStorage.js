// src/utils/downloadStorage.js
// Saves files to the phone. Android: asks for a folder ONCE (Storage Access Framework), stores the
// folder URI in AsyncStorage and re-uses it silently afterwards. iOS: opens the share sheet
// (iOS has no folder permission concept – "Save to Files" is the equivalent).
import AsyncStorage from '@react-native-async-storage/async-storage';
import * as FileSystem from 'expo-file-system/legacy';
import * as Sharing from 'expo-sharing';
import { Platform } from 'react-native';

const KEY = '@download_dir_uri';
const SAF = FileSystem.StorageAccessFramework;
const B64 = { encoding: FileSystem.EncodingType.Base64 };

export const getSavedDownloadDir = () => AsyncStorage.getItem(KEY);
export const clearSavedDownloadDir = () => AsyncStorage.removeItem(KEY);

/** Opens the folder picker and remembers the choice. Returns the directory URI or null. */
export const chooseDownloadFolder = async () => {
  if (Platform.OS !== 'android') return null;
  const perm = await SAF.requestDirectoryPermissionsAsync();
  if (!perm.granted) return null;
  await AsyncStorage.setItem(KEY, perm.directoryUri);
  return perm.directoryUri;
};

const writeInto = async (dirUri, fileName, base64, mime) => {
  const dest = await SAF.createFileAsync(dirUri, fileName, mime);
  await FileSystem.writeAsStringAsync(dest, base64, B64);
  return dest;
};

/**
 * saveFileToDevice({ fileUri | base64, fileName, mime })
 * -> { saved: boolean, cancelled?: boolean, shared?: boolean, uri?: string }
 */
export const saveFileToDevice = async ({ fileUri, base64, fileName, mime }) => {
  let data;
  if (base64) {
    data = base64;
  } else {
    if (!fileUri || !fileUri.startsWith('file://')) {
      throw new Error(`downloadStorage: readAsStringAsync received non-file:// URI: ${fileUri ?? 'null'}`);
    }
    data = await FileSystem.readAsStringAsync(fileUri, B64);
  }

  if (Platform.OS === 'android') {
    let dir = await getSavedDownloadDir();
    if (dir) {
      try {
        return { saved: true, uri: await writeInto(dir, fileName, data, mime) };
      } catch (e) {
        // permission revoked / folder deleted -> forget it and ask again below
        await clearSavedDownloadDir();
        dir = null;
      }
    }
    dir = await chooseDownloadFolder();
    if (!dir) return { saved: false, cancelled: true };
    return { saved: true, uri: await writeInto(dir, fileName, data, mime) };
  }

  // iOS (and anything else): share sheet
  const local = FileSystem.cacheDirectory + fileName;
  await FileSystem.writeAsStringAsync(local, data, B64);
  if (await Sharing.isAvailableAsync()) {
    await Sharing.shareAsync(local, { mimeType: mime, dialogTitle: fileName });
    return { saved: true, shared: true, uri: local };
  }
  return { saved: false };
};