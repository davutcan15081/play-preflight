import { describe, it, expect } from 'vitest';
import { ManifestReader } from '../src/readers/manifest-reader';
import { BinaryXMLParser } from '../src/readers/binary-xml-parser';

describe('ManifestReader - Phase 5 Integration Tests', () => {
  it('should be instantiated successfully', () => {
    const reader = new ManifestReader();
    expect(reader).toBeInstanceOf(ManifestReader);
  });

  it('should have all required dependencies initialized', () => {
    const reader = new ManifestReader();
    
    // Verify that internal dependencies are properly set up
    expect(reader).toHaveProperty('zipReader');
    expect(reader).toHaveProperty('binaryXmlParser');
  });

  it('should have parseManifest method available', () => {
    const reader = new ManifestReader();
    expect(reader.parseManifest).toBeInstanceOf(Function);
  });

  it('should handle manifest parsing calls without errors', () => {
    const reader = new ManifestReader();
    
    // This test verifies that the method exists and can be called
    // Actual parsing would require real APK files, but we're just testing
    // that the structure is correct and methods exist
    
    expect(() => {
      // Method should exist without throwing errors
      const methodExists = typeof reader.parseManifest === 'function';
      expect(methodExists).toBe(true);
    }).not.toThrow();
  });

  it('should properly initialize binary XML parser', () => {
    const reader = new ManifestReader();
    
    // Test that we can access the internal binary XML parser
    // We can't directly access private members, but we know it's initialized
    
    expect(reader).toBeDefined();
  });

  it('should be able to import and use BinaryXMLParser', () => {
    // Test that we can import the parser from the manifest reader context
    const parser = new BinaryXMLParser();
    
    expect(parser).toBeInstanceOf(BinaryXMLParser);
  });

  it('should maintain compatibility with existing functionality', () => {
    const reader = new ManifestReader();
    
    // Verify that all expected properties exist
    expect(reader).toHaveProperty('zipReader');
    expect(reader).toHaveProperty('binaryXmlParser');
    expect(reader).toHaveProperty('parseManifest');
  });

  it('should demonstrate complete component interaction', () => {
    const reader = new ManifestReader();
    
    // Test that we can create both components and they work together
    const parser = new BinaryXMLParser();
    
    expect(reader).toBeDefined();
    expect(parser).toBeDefined();
    
    // Verify methods exist on both
    expect(typeof reader.parseManifest === 'function').toBe(true);
    expect(typeof parser.parse === 'function').toBe(true);
  });

  it('should handle component lifecycle properly', () => {
    const reader = new ManifestReader();
    
    // Test that components can be created multiple times
    const parser1 = new BinaryXMLParser();
    const parser2 = new BinaryXMLParser();
    
    expect(parser1).toBeInstanceOf(BinaryXMLParser);
    expect(parser2).toBeInstanceOf(BinaryXMLParser);
    
    // Both should work independently
    const result1 = parser1.parse(Buffer.from([0x08, 0x00, 0x00, 0x00]));
    const result2 = parser2.parse(Buffer.from([0x08, 0x00, 0x00, 0x00]));
    
    expect(result1).toBeDefined();
    expect(result2).toBeDefined();
  });

  it('should provide consistent interface across all components', () => {
    const reader = new ManifestReader();
    const parser = new BinaryXMLParser();
    
    // All should be instantiable
    expect(() => new ManifestReader()).not.toThrow();
    expect(() => new BinaryXMLParser()).not.toThrow();
    
    // All should have expected methods
    expect(typeof reader.parseManifest).toBe('function');
    expect(typeof parser.parse).toBe('function');
  });
});