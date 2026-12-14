import { describe, it, expect } from 'vitest';
import { RuleEngine } from '../src/core/rule-engine';
import { ManifestReader } from '../src/readers/manifest-reader';
import { ElfReader } from '../src/readers/elf-reader';
import { SignatureReader } from '../src/readers/signature-reader';
import { BinaryXMLParser } from '../src/readers/binary-xml-parser';

describe('Phase 1 Implementation', () => {
  it('should have all core components available', () => {
    expect(RuleEngine).toBeDefined();
    expect(ManifestReader).toBeDefined();
    expect(ElfReader).toBeDefined();
    expect(SignatureReader).toBeDefined();
  });

  it('should initialize rule engine', () => {
    const engine = new RuleEngine();
    expect(engine).toBeDefined();
    expect(engine.getRules()).toHaveLength(0);
  });

  it('should create readers successfully', () => {
    const manifestReader = new ManifestReader();
    const elfReader = new ElfReader();
    const signatureReader = new SignatureReader();
    
    expect(manifestReader).toBeDefined();
    expect(elfReader).toBeDefined();
    expect(signatureReader).toBeDefined();
  });

  it('should include binary XML parser functionality', () => {
    // Test that we can import the binary XML parser
    const parser = new BinaryXMLParser();
    expect(parser).toBeDefined();
  });
});