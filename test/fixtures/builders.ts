export function createMinimalBinaryXmlBuffer(header: number = 0x00000008): Buffer {
  const buf = Buffer.alloc(16);
  buf.writeUInt32LE(header, 0);
  buf.writeUInt32LE(16, 4);
  return buf;
}

export function createMinimalElf64Header(pAlign: number = 16384): Buffer {
  const buf = Buffer.alloc(64);
  buf[0] = 0x7f;
  buf[1] = 0x45; // E
  buf[2] = 0x4c; // L
  buf[3] = 0x46; // F
  buf[4] = 2; // 64-bit
  buf[5] = 1; // little-endian
  buf.writeUInt16LE(183, 18); // EM_AARCH64
  buf.writeUInt32LE(pAlign, 56);
  return buf;
}
