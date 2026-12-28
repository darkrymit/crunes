import { json, yaml, fs, section, md } from '@utils'

export async function run() {
  const pkg = await json.read('package.json')
  const workflows = await fs.glob('*.yml', { cwd: '.github/workflows' })

  const scriptLines = Object.entries(pkg.scripts ?? {}).map(
    ([k, v]) => `  - ${md.code(k)}: ${v}`
  )

  const workflowSections = await Promise.all(
    workflows.map(async (f) => {
      const wf = await yaml.read(`.github/workflows/${f}`)
      const triggers = Object.keys(wf.on ?? {}).join(', ')
      return `  - ${md.code(f)}: triggers on ${md.bold(triggers)}`
    })
  )

  const problems = []
  if (!pkg.name || !pkg.version) {
    problems.push({ severity: 'error', file: 'package.json', message: 'Missing required "name" or "version" field' })
  }
  if (workflows.length === 0) {
    problems.push({ severity: 'warning', file: '.github/workflows', message: 'No CI workflow files found' })
  }

  const sections = [
    section.create('package', {
      type: 'markdown',
      content: [
        md.p(`${md.bold(pkg.name)} v${md.code(pkg.version)}`),
        pkg.description ? md.p(pkg.description) : null,
        scriptLines.length > 0 ? md.p(`Scripts:\n${scriptLines.join('\n')}`) : null,
      ].filter(Boolean).join('\n'),
    }, { title: 'Package' }),
    section.create('workflows', {
      type: 'markdown',
      content: workflowSections.length > 0
        ? [md.p('Workflows:'), ...workflowSections].join('\n')
        : md.p('No workflows found.'),
    }, { title: 'CI Workflows' }),
  ]

  if (problems.length > 0) {
    sections.push(section.create('problems', {
      type: 'problems',
      items: problems,
    }, { title: 'Problems' }))
  }

  return sections
}
