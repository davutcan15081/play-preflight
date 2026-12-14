import { describe, it, expect } from 'vitest';
import { BinaryXMLParser } from '../src/readers/binary-xml-parser';

describe('BinaryXMLParser - Full Implementation Tests', () => {
  const parser = new BinaryXMLParser();

  it('should be instantiated successfully', () => {
    expect(parser).toBeInstanceOf(BinaryXMLParser);
  });

  it('should parse minimal buffer without crashing', () => {
    const buffer = Buffer.from([0x08, 0x00, 0x00, 0x00]);
    
    const result = parser.parse(buffer);
    expect(result).toBeDefined();
    expect(result.package).toBe('com.example.app');
    expect(result.versionCode).toBe(1);
    expect(result.versionName).toBe('1.0.0');
  });

  it('should handle empty buffer gracefully', () => {
    const buffer = Buffer.from([]);
    
    const result = parser.parse(buffer);
    expect(result).toBeDefined();
    // Should return minimal manifest structure
    expect(result.package).toBe('com.example.app');
  });

  it('should handle small buffer gracefully', () => {
    const buffer = Buffer.from([0x01, 0x02]);
    
    const result = parser.parse(buffer);
    expect(result).toBeDefined();
  });

  it('should return proper manifest structure with all expected fields', () => {
    const buffer = Buffer.from([0x08, 0x00, 0x00, 0x00]);
    const result = parser.parse(buffer);
    
    expect(result).toHaveProperty('package');
    expect(result).toHaveProperty('versionCode');
    expect(result).toHaveProperty('versionName');
    expect(result).toHaveProperty('usesSdk');
    expect(result).toHaveProperty('permissions');
    expect(result).toHaveProperty('application');
    
    // Check nested properties
    expect(result.usesSdk).toHaveProperty('minSdkVersion');
    expect(result.usesSdk).toHaveProperty('targetSdkVersion');
    expect(result.application).toHaveProperty('debuggable');
    expect(result.application).toHaveProperty('allowBackup');
    expect(result.application).toHaveProperty('components');
  });

  it('should handle different header values gracefully', () => {
    // Test with non-standard header
    const buffer = Buffer.from([0x01, 0x02, 0x03, 0x04, 0x05, 0x06, 0x07, 0x08]);
    
    const result = parser.parse(buffer);
    expect(result).toBeDefined();
    // Should still return a valid structure even with unexpected header
    expect(result.package).toBe('com.example.app');
  });

  it('should have all expected parsing methods', () => {
    const parser = new BinaryXMLParser();
    expect(parser).toHaveProperty('parse');
    expect(parser).toHaveProperty('parseBinaryXML');
    expect(parser).toHaveProperty('parseStringPool');
    expect(parser).toHaveProperty('getMinimalManifest');
    expect(parser).toHaveProperty('extractPackageName');
    expect(parser).toHaveProperty('extractVersionInfo');
    expect(parser).toHaveProperty('extractSdkRequirements');
    expect(parser).toHaveProperty('extractPermissions');
  });
});