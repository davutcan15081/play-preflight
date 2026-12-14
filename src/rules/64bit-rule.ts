import { Rule, Context, Finding } from '../core/types';

export class Bit64Rule implements Rule {
  id = 'NAT-001';
  title = '64-bit Library Requirements';
  severity = 'error';
  source = {
    url: 'https://developer.android.com/distribute/best-practices/develop/64-bit',
    title: 'Android 64-bit Support Requirements',
    verifiedOn: '2026-12-12'
  };

  applicability(context: Context): boolean {
    return !!(context.nativeLibs && context.nativeLibs.length > 0);
  }

  check(context: Context): Finding[] {
    const findings: Finding[] = [];
    
    if (!context.nativeLibs || context.nativeLibs.length === 0) {
      return findings;
    }
    
    // Track which ABIs are present
    const abiSet = new Set<string>();
    for (const lib of context.nativeLibs) {
      if (lib.architecture) {
        abiSet.add(lib.architecture);
      }
    }
    
    const abis = Array.from(abiSet);
    
    // Check for 32-bit only libraries that need 64-bit counterparts
    const hasArmeabiV7a = abis.includes('armeabi-v7a');
    const hasArm64V8a = abis.includes('arm64-v8a');
    const hasX86 = abis.includes('x86');
    const hasX86_64 = abis.includes('x86_64');
    
    // armeabi-v7a requires arm64-v8a
    if (hasArmeabiV7a && !hasArm64V8a) {
      findings.push({
        ruleId: this.id,
        severity: 'error',
        status: 'open',
        title: 'Missing 64-bit ARM Library',
        message: 'armeabi-v7a library detected but no arm64-v8a counterpart. All 32-bit libraries must have 64-bit equivalents.',
        evidence: [
          {
            file: 'Native libraries',
            detail: 'Found armeabi-v7a, missing arm64-v8a'
          }
        ],
        source: this.source
      });
    }
    
    // x86 requires x86_64
    if (hasX86 && !hasX86_64) {
      findings.push({
        ruleId: this.id,
        severity: 'error',
        status: 'open',
        title: 'Missing 64-bit x86 Library',
        message: 'x86 library detected but no x86_64 counterpart. All 32-bit libraries must have 64-bit equivalents.',
        evidence: [
          {
            file: 'Native libraries',
            detail: 'Found x86, missing x86_64'
          }
        ],
        source: this.source
      });
    }
    
    return findings;
  }
}