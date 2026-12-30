import { configure } from '../src/installation.mjs'

configure('1468279539', {
  branches: {
    feat: 'dev',
    fix: 'dev',
    stage: 'stage',
    schema: 'schema',
  },
  workflows: { ci: 'ci.yml', preview: 'branch-previews.yml' },
})
