# CI Integration Examples

## GitHub Actions (Composite Action + SARIF)

```yaml
- name: Run play-preflight
  uses: ./
  with:
    artifact-path: build/app/outputs/bundle/release/app-release.aab
    mode: new-app
    strict: 'true'
    format: sarif
```

## GitLab CI

```yaml
play_preflight:
  stage: test
  image: node:20
  script:
    - npx play-preflight check app/build/outputs/bundle/release/app-release.aab --strict --format text
```
