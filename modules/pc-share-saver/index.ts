import { NativeModule, requireNativeModule } from 'expo';

/** USB state of the phone. `fileTransfer`: plugged into a computer with File transfer (MTP) on. */
export type UsbState = { connected: boolean; fileTransfer: boolean };

/** A file this app saved in the folder. `modified` is in milliseconds. */
export type SavedFile = { id: string; name: string; size: number; modified: number; mimeType: string };

type PcShareSaverEvents = {
  onUsbStateChange: (state: UsbState) => void;
};

/** Native side: modules/pc-share-saver/android/.../PcShareSaverModule.kt */
declare class PcShareSaverModule extends NativeModule<PcShareSaverEvents> {
  /** Writes `text` as a new file in Download/<folder>. Resolves with the name the file really got. */
  saveText(text: string, name: string, mimeType: string, folder: string): Promise<string>;
  /**
   * Copies another app's content:// URI, or a file inside this app's cache, into Download/<folder>.
   * Resolves with the name the file really got.
   */
  copyFile(source: string, name: string, mimeType: string, folder: string, deleteSource: boolean): Promise<string>;
  /** This app's finished files in Download/<folder>, newest first. */
  listFiles(folder: string): Promise<SavedFile[]>;
  /** Opens one of those files (by id) in another app. */
  openFile(id: string, folder: string): Promise<void>;
  /** Deletes every file this app saved in Download/<folder>. */
  deleteAllFiles(folder: string): Promise<{ deleted: number; failed: number }>;
  /** Current USB state (also sent as `onUsbStateChange` events while listened to). */
  getUsbState(): UsbState;
}

export default requireNativeModule<PcShareSaverModule>('PcShareSaver');
