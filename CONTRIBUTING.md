# Contributing to play-preflight

We welcome contributions to play-preflight! This document outlines how to add new rules and contribute to the project.

## Adding a New Rule

To add a new rule, follow these steps:

1. **Create a new file** in `src/rules/` with the naming convention `RULE-ID.ts` (e.g., `ART-001.ts`)
2. **Add rule metadata** including:
   - `id`: The rule identifier (e.g., "ART-001")
   - `title`: A short descriptive title
   - `severity`: One of "error", "warn", "info", "manual", "unknown"
   - `applicability`: Logic to determine when the rule applies
   - `source`: URL and title of the official source
   - `verifiedOn`: Date when the policy was verified
   - `fix`: Text describing how to fix the issue

3. **Implement the check function** that takes a context object and returns findings
4. **Add test fixtures** in `test/fixtures/` with both passing and failing examples
5. **Generate documentation** using the built-in documentation generator

## Code Style and Standards

- Use TypeScript in strict mode
- Follow existing code patterns and conventions
- Write comprehensive unit tests
- Ensure all new code is covered by tests
- Maintain deterministic output for CI compatibility

## Pull Request Process

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Add tests for any new functionality
5. Update documentation if needed
6. Submit a pull request

## Reporting Issues

When reporting issues, please include:
- The command you ran
- The artifact being analyzed (if possible)
- The output you received
- Your environment details (OS, Node.js version)

## License

By contributing to play-preflight, you agree that your contributions will be licensed under the MIT License.