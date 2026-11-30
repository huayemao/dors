import PocketBase from 'pocketbase';
import { FileStorageProvider, FileData, FileMetadata } from './provider';

export class PocketBaseStorageProvider implements FileStorageProvider {
  private pb: PocketBase;
  private collectionName: string;
  private authPromise: Promise<void> | null = null;
  private recordCache = new Map<string, any>();

  private cacheRecord(fileName: string, record: any) {
    if (this.recordCache.size >= 2000) {
      const firstKey = this.recordCache.keys().next().value;
      if (firstKey) this.recordCache.delete(firstKey);
    }
    this.recordCache.set(fileName, record);
  }

  private async findRecordByName(fileName: string) {
    const cached = this.recordCache.get(fileName);
    if (cached) return cached;

    const records = await this.pb.collection(this.collectionName).getList(1, 1, {
      filter: `name = "${fileName}"`,
      $autoCancel: false,
    });
    if (records.items.length === 0) return null;

    const record = records.items[0];
    this.cacheRecord(fileName, record);
    return record;
  }

  constructor(
    private url: string,
    private email: string,
    private password: string,
    collectionName: string = 'files'
  ) {
    this.pb = new PocketBase(url);
    this.pb.autoCancellation(false);
    this.collectionName = collectionName;
  }

  private async ensureAuthenticated(force: boolean = false) {
    if (!force && this.pb.authStore.isValid) {
      return;
    }

    if (this.authPromise) {
      return this.authPromise;
    }

    this.authPromise = (async () => {
      try {
        this.pb.authStore.clear();
        await this.pb.collection('_superusers').authWithPassword(this.email, this.password);
      } finally {
        this.authPromise = null;
      }
    })();

    return this.authPromise;
  }

  private async withAuthRetry<T>(operation: () => Promise<T>): Promise<T> {
    await this.ensureAuthenticated();
    try {
      return await operation();
    } catch (error: any) {
      if (
        error?.status === 401 ||
        error?.status === 403 ||
        error?.message?.includes('authentication')
      ) {
        await this.ensureAuthenticated(true);
        return await operation();
      }
      throw error;
    }
  }

  async saveFile(fileData: FileData): Promise<FileMetadata> {
    return this.withAuthRetry(async () => {
      const formData = new FormData();
      const blob = new Blob([fileData.buffer as any], { type: fileData.mimeType });
      formData.append('file', blob, fileData.fileName);
      formData.append('name', fileData.fileName);
      formData.append('mimeType', fileData.mimeType);
      formData.append('size', String(fileData.size));

      const record = await this.pb.collection(this.collectionName).create(formData);
      this.cacheRecord(fileData.fileName, record);

      return {
        fileName: fileData.fileName,
        size: fileData.size,
        mimeType: fileData.mimeType,
        provider: 'pocketbase',
        url: record.file,
      };
    });
  }

  async getFile(fileName: string): Promise<Buffer | null> {
    try {
      return await this.withAuthRetry(async () => {
        const record = await this.findRecordByName(fileName);
        if (!record) {
          return null;
        }

        const fileUrl = this.pb.files.getURL(record, record.file);

        const response = await fetch(fileUrl);
        if (!response.ok) {
          return null;
        }

        const arrayBuffer = await response.arrayBuffer();
        return Buffer.from(arrayBuffer);
      });
    } catch (error) {
      console.error('Error fetching file from PocketBase:', error);
      return null;
    }
  }

  async getFileStream(fileName: string, isThumbnail?: boolean): Promise<ReadableStream<Uint8Array> | null> {
    try {
      return await this.withAuthRetry(async () => {
        const record = await this.findRecordByName(fileName);
        if (!record) {
          return null;
        }

        // 对于缩略图，添加查询参数
        const fileUrl = isThumbnail
          ? this.pb.files.getURL(record, record.file, { thumb: '240x240' })
          : this.pb.files.getURL(record, record.file);

        const response = await fetch(fileUrl);
        if (!response.ok) {
          return null;
        }

        return response.body;
      });
    } catch (error) {
      console.error('Error fetching file stream from PocketBase:', error);
      return null;
    }
  }

  async deleteFile(fileName: string): Promise<boolean> {
    try {
      return await this.withAuthRetry(async () => {
        const record = await this.findRecordByName(fileName);
        this.recordCache.delete(fileName);

        if (!record) {
          return false;
        }

        await this.pb.collection(this.collectionName).delete(record.id);
        return true;
      });
    } catch (error) {
      console.error('Error deleting file from PocketBase:', error);
      return false;
    }
  }

  async fileExists(fileName: string): Promise<boolean> {
    try {
      return await this.withAuthRetry(async () => {
        const records = await this.pb.collection(this.collectionName).getList(1, 1, {
          filter: `name = "${fileName}"`,
        });

        return records.items.length > 0;
      });
    } catch (error) {
      console.error('Error checking file existence in PocketBase:', error);
      return false;
    }
  }
}
