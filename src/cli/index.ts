#!/usr/bin/env node

import { Command } from 'commander';
import { version } from '../core/version';
import { DoctorCommand } from './doctor';

const program = new Command();

program
  .name('play-preflight')
  .description('CLI tool to inspect Android artifacts and check Google Play requirements')
  .version(version)
  .command('check <artifact>')
  .description('Check an Android artifact (.aab or .apk)')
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
  .action((artifact, options) => {
    console.log(`Checking artifact: ${artifact}`);
    console.log('Options:', options);
  });

program
  .command('checklist')
  .description('Show manual checklist items')
  .option('--project <dir>', 'Path to project folder')
  .action((options) => {
    console.log('Showing checklist');
    console.log('Options:', options);
  });

program
  .command('rules')
  .description('Manage rules')
  .command('list')
  .description('List all rules')
  .action(() => {
    console.log('Listing rules...');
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
    console.log('Initializing configuration...');
  });

program.parse();