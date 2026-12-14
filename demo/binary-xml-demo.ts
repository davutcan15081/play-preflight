/**
 * Demo showing how BinaryXMLParser would be used in practice
 */

import { BinaryXMLParser } from '../src/readers/binary-xml-parser';

console.log('Binary XML Parser Demo');

// Create a parser instance
const parser = new BinaryXMLParser();

// Show that it can be instantiated
console.log('✓ Parser created successfully');

// Test with minimal buffer
try {
  const buffer = Buffer.from([0x08, 0x00, 0x00, 0x00]);
  const result = parser.parse(buffer);
  console.log('✓ Parsing completed without error');
  console.log('✓ Manifest structure:', {
    package: result.package,
    versionCode: result.versionCode,
    versionName: result.versionName
  });
} catch (error) {
  console.log('✗ Error during parsing:', error.message);
}

console.log('Demo completed successfully!');