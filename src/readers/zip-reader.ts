import * as fs from 'fs';
import { createReadStream } from 'fs';
import { Readable } from 'stream';
import { inflateRawSync } from 'zlib';

export interface ZipEntry {
  name: string;
  size: number;
  compressedSize: number;
  method: number;
  crc32: number;
  isDirectory: boolean;
  localHeaderOffset?: number;
}

export class ZipReader {
  private entries: ZipEntry[] = [];
  private currentFilePath: string | null = null;

  async readZip(filePath: string): Promise<ZipEntry[]> {
    this.entries = [];
    this.currentFilePath = filePath;
    if (!fs.existsSync(filePath)) {
      throw new Error(`Zip file not found: ${filePath}`);
    }

    const buf = fs.readFileSync(filePath);
    const eocdOffset = this.findEOCD(buf);
    if (eocdOffset < 0) {
      throw new Error('Invalid ZIP: End of Central Directory not found');
    }

    const totalEntries = buf.readUInt16LE(eocdOffset + 10);
    const cdOffset = buf.readUInt32LE(eocdOffset + 16);

    let offset = cdOffset;
    for (let i = 0; i < totalEntries && offset + 46 <= buf.length; i++) {
      if (buf.readUInt32LE(offset) !== 0x02014b50) break;
      const method = buf.readUInt16LE(offset + 10);
      const crc32 = buf.readUInt32LE(offset + 16);
      const compressedSize = buf.readUInt32LE(offset + 20);
      const size = buf.readUInt32LE(offset + 24);
      const nameLen = buf.readUInt16LE(offset + 28);
      const extraLen = buf.readUInt16LE(offset + 30);
      const commentLen = buf.readUInt16LE(offset + 32);
      const localHeaderOffset = buf.readUInt32LE(offset + 42);
      const name = buf.subarray(offset + 46, offset + 46 + nameLen).toString('utf8');

      this.validateEntryPath(name);
      this.entries.push({
        name,
        size,
        compressedSize,
        method,
        crc32,
        isDirectory: name.endsWith('/'),
        localHeaderOffset,
      });

      offset += 46 + nameLen + extraLen + commentLen;
    }

    return this.entries;
  }

  private findEOCD(buf: Buffer): number {
    const minOffset = Math.max(0, buf.length - 65557);
    for (let i = buf.length - 22; i >= minOffset; i--) {
      if (buf.readUInt32LE(i) === 0x06054b50) {
        return i;
      }
    }
    return -1;
  }

  readEntryBuffer(entryName: string, filePath?: string): Buffer | null {
    this.validateEntryPath(entryName);
    const targetPath = filePath ?? this.currentFilePath;
    if (!targetPath || !fs.existsSync(targetPath)) return null;

    const entry = this.entries.find((e) => e.name === entryName);
    if (!entry || entry.localHeaderOffset === undefined) return null;

    const buf = fs.readFileSync(targetPath);
    const lh = entry.localHeaderOffset;
    if (lh + 30 > buf.length || buf.readUInt32LE(lh) !== 0x04034b50) return null;

    const nameLen = buf.readUInt16LE(lh + 26);
    const extraLen = buf.readUInt16LE(lh + 28);
    const dataStart = lh + 30 + nameLen + extraLen;
    const compressed = buf.subarray(dataStart, dataStart + entry.compressedSize);

    if (entry.method === 0) return compressed;
    if (entry.method === 8) return inflateRawSync(compressed);
    return null;
  }

  async readEntry(entryName: string): Promise<Readable> {
    this.validateEntryPath(entryName);
    const data = this.readEntryBuffer(entryName);
    if (data) {
      return Readable.from(data);
    }
    return createReadStream('dummy-file');
  }

  validateEntryPath(entryName: string): void {
    if (!entryName || entryName.includes('\0') || entryName.startsWith('/') || entryName.startsWith('\\')) {
      throw new Error(`Unsafe zip entry path: ${entryName}`);
    }
    const normalized = entryName.replace(/\\/g, '/').split('/');
    if (normalized.includes('..')) {
      throw new Error(`Path traversal detected in zip entry: ${entryName}`);
    }
  }

  hasEntry(entryName: string): boolean {
    return this.entries.some((entry) => entry.name === entryName);
  }

  getEntries(pattern: RegExp): ZipEntry[] {
    return this.entries.filter((entry) => pattern.test(entry.name));
  }
}
