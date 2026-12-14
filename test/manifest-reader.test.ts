import { describe, it, expect, vi } from 'vitest';
import { ManifestReader } from '../src/readers/manifest-reader';
import { BinaryXMLParser } from '../src/readers/binary-xml-parser';

describe('ManifestReader', () => {
  it('should be instantiated successfully', () => {
    const reader = new ManifestReader();
    expect(reader).toBeInstanceOf(ManifestReader);
  });

  it('should have a parseManifest method', () => {
    const reader = new ManifestReader();
    expect(reader.parseManifest).toBeInstanceOf(Function);
  });

  // Test the binary XML parser
  it('should instantiate BinaryXMLParser', () => {
    // This test just ensures we can import and instantiate the parser
    const parser = new BinaryXMLParser();
    expect(parser).toBeInstanceOf(BinaryXMLParser);
  });
});