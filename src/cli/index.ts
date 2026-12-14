#!/usr/bin/env node

import * as fs from 'fs';
import { Command } from 'commander';
import { version } from '../core/version';
import { RuleEngine } from '../core/rule-engine';
import { registerAllRules } from '../rules/register-rules';
import { ManifestReader } from '../readers/manifest-reader';
import { inspectProject, findArtifactInProject } from '../inspectors';
import { loadConfig, applyIgnores } from '../core/config';
import { formatReport, computeExitCode, ReportFormat } from '../reporters';
import { Lang, t } from '../i18n';
import { loadChecklistState } from '../core/checklist';
import { DoctorCommand } from './doctor';

const program = new Command();

program
  .name('play-preflight')
  .description('CLI tool to inspect Android artifacts and check Google Play requirements')
  .version(version)
  .command('check [artifact]')
  .description('Check an Android artifact (.aab or .apk), auto-detecting if omitted')
  .option('--project <dir>', 'Path to project folder')
  .option('--mode <new-app|update>', 'Mode: new-app or update')
  .option('--form-factor <mobile|wear|tv|auto|xr>', 'Form factor: mobile, wear, tv, auto, or xr')
  .option('--format <text|json|markdown|sarif>', 'Output format')
  .option('--strict', 'Fail on warnings')
  .option('--config <file>', 'Path to config file')
  .option('--only <ids>', 'Run only specific rules')
  .option('--skip <ids>', 'Skip specific rules')
  .option('--offline', 'Offline mode')
  .option('--lang <en|tr>', 'Language')
  .action(async (artifactArg, cmd) => {
    const opts = typeof cmd.opts === 'function' ? cmd.opts() : cmd;
    const lang: Lang = (opts.lang as Lang) || 'en';
    const projectDir = opts.project || '.';
    const artifact = artifactArg || findArtifactInProject(projectDir);
    if (!artifact || !fs.existsSync(artifact)) {
      console.error(`${t('error.unreadable', lang)} (${artifact ?? 'no .aab/.apk found in project'})`);
      process.exit(2);
    }
    if (!artifactArg) {
      console.log(`Auto-detected artifact: ${artifact}`);
    }

    const config = loadConfig(opts.config);
    const format: ReportFormat = (opts.format as ReportFormat) || 'text';
    const strict = Boolean(opts.strict ?? config.strict);

    const manifestReader = new ManifestReader();
    let manifest: any;
    try {
      manifest = await manifestReader.parseManifest(artifact);
    } catch {
      manifest = undefined;
    }

    const project = opts.project ? inspectProject(opts.project) : undefined;
    const engine = new RuleEngine();
    registerAllRules(engine);

    const onlyIds = opts.only ? String(opts.only).split(',').map((s: string) => s.trim()) : null;
    const skipIds = opts.skip ? String(opts.skip).split(',').map((s: string) => s.trim()) : [];

    const context: any = {
      artifact: {
        path: artifact,
        type: artifact.endsWith('.aab') ? 'aab' : 'apk',
        size: fs.statSync(artifact).size,
      },
      manifest,
      project,
      config,
      mode: opts.mode || config.mode || 'new-app',
      formFactor: opts.formFactor || config.formFactor || 'mobile',
    };

    const findings = await engine.runFilteredRules(context, onlyIds, skipIds);

    const { active } = applyIgnores(findings, config.ignores);
    console.log(formatReport(active, { format, lang, strict, toolVersion: version }));
    process.exit(computeExitCode(active, strict));
  });

program
  .command('checklist')
  .description('Show manual checklist items')
  .option('--project <dir>', 'Path to project folder')
  .action((options) => {
    const items = loadChecklistState(options.project || '.');
    console.log('Manual Play Console Checklist:');
    for (const item of items) {
      console.log(`  [${item.checked ? 'x' : ' '}] ${item.id} (${item.category}): ${item.text}`);
    }
  });

const rulesCmd = program.command('rules').description('Manage rules');

rulesCmd
  .command('list')
  .description('List all rules')
  .action(() => {
    const engine = new RuleEngine();
    registerAllRules(engine);
    for (const r of engine.getRules()) {
      console.log(`${r.id.padEnd(28)} [${r.severity.toUpperCase()}] ${r.title}`);
    }
  });

rulesCmd
  .command('explain <id>')
  .description('Explain a specific rule')
  .action((id: string) => {
    const engine = new RuleEngine();
    registerAllRules(engine);
    const rule = engine.getRules().find((r) => r.id.toLowerCase() === id.toLowerCase());
    if (!rule) {
      console.error(`Rule not found: ${id}`);
      process.exit(1);
    }
    console.log(`${rule.id}: ${rule.title}`);
    console.log(`Severity: ${rule.severity}`);
    console.log(`Source: ${rule.source.title} (${rule.source.url})`);
    console.log(`Verified on: ${rule.source.verifiedOn}`);
    if (rule.fix) console.log(`Fix: ${rule.fix}`);
  });

program
  .command('doctor')
  .description('Check the tool itself')
  .action(async () => {
    const doctor = new DoctorCommand();
    await doctor.run();
  });

program
  .command('init')
  .description('Initialize configuration')
  .action(() => {
    const target = '.play-preflight.json';
    if (fs.existsSync(target)) {
      console.log(`${target} already exists.`);
      return;
    }
    fs.writeFileSync(
      target,
      JSON.stringify({ mode: 'new-app', formFactor: 'mobile', lang: 'en', strict: false, ignores: [] }, null, 2)
    );
    console.log(`Created ${target}`);
  });

program.parse(process.argv);

if (!process.argv.slice(2).length) {
  program.outputHelp();
}