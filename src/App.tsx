import { useMemo, useState } from 'react'
import './App.css'

type Provider = 'mimo' | 'openai'
type Mode = 'token' | 'whitepaper' | 'narrative'
type RiskLevel = 'Low' | 'Medium' | 'High'

type Insight = {
  summary: string
  narrative: string
  utility: string
  risk: RiskLevel
  riskScore: number
  redFlags: string[]
  bullCase: string[]
  bearCase: string[]
  nextQuestions: string[]
  generatedBy: string
}

const providerMeta: Record<Provider, { name: string; model: string; endpoint: string }> = {
  mimo: {
    name: 'MiMo',
    model: 'mimo-reasoner',
    endpoint: 'https://api.xiaomimimo.com/v1/chat/completions',
  },
  openai: {
    name: 'OpenAI',
    model: 'gpt-4o-mini',
    endpoint: 'https://api.openai.com/v1/chat/completions',
  },
}

const sampleBrief = `Protocol: NovaYield
A cross-chain yield marketplace that routes stablecoin deposits into tokenized strategies.
Claims 28% projected APY, governance token incentives, and upcoming L2 launch. Token utility includes fee discounts, vault voting, and staking rewards. Docs mention unaudited smart contracts and a team using pseudonyms.`

const keywordGroups = {
  highRisk: ['unaudited', 'guaranteed', 'anonymous', 'pseudonym', 'ponzi', 'locked', 'mint authority', 'no audit', 'high apy'],
  utility: ['governance', 'staking', 'fee', 'discount', 'burn', 'revenue', 'vault', 'validator', 'collateral'],
  narrative: ['ai', 'defi', 'restaking', 'rwa', 'gaming', 'l2', 'cross-chain', 'privacy', 'stablecoin', 'socialfi'],
}

function scoreText(text: string, words: string[]) {
  const lowered = text.toLowerCase()
  return words.filter((word) => lowered.includes(word)).length
}

function buildDemoInsight(project: string, source: string, mode: Mode, provider: Provider): Insight {
  const normalizedProject = project.trim() || 'Unnamed Protocol'
  const highRiskHits = scoreText(source, keywordGroups.highRisk)
  const utilityHits = scoreText(source, keywordGroups.utility)
  const narrativeHits = scoreText(source, keywordGroups.narrative)
  const riskScore = Math.min(92, Math.max(18, 28 + highRiskHits * 16 - utilityHits * 3 + (source.length < 260 ? 12 : 0)))
  const risk: RiskLevel = riskScore >= 70 ? 'High' : riskScore >= 44 ? 'Medium' : 'Low'
  const modeLabel = mode === 'whitepaper' ? 'whitepaper' : mode === 'narrative' ? 'market narrative' : 'token brief'

  return {
    summary: `${normalizedProject} appears to be a ${modeLabel} opportunity with ${narrativeHits ? 'visible narrative alignment' : 'limited narrative clarity'} and ${utilityHits ? 'some stated token utility' : 'weakly defined token utility'}. The current material needs deeper validation before treating it as investable research.`,
    narrative: narrativeHits >= 2 ? 'Strong narrative surface area: the brief maps to multiple active crypto themes.' : narrativeHits === 1 ? 'Single-theme narrative: promising, but not enough by itself.' : 'Narrative is unclear. The project needs sharper positioning versus alternatives.',
    utility: utilityHits >= 3 ? 'Token utility is present across governance, incentives, or fee mechanics. Next step is checking whether usage creates real demand.' : utilityHits >= 1 ? 'Token utility exists, but may be mostly incentive-based. Verify value capture.' : 'Token utility is under-specified. Demand drivers are not obvious from the provided text.',
    risk,
    riskScore,
    redFlags: [
      ...(highRiskHits ? ['Risk language detected in the source material: audit, team, control, or yield claims need verification.'] : ['No obvious severe red-flag keyword found, but source depth is still limited.']),
      ...(source.length < 320 ? ['Input is short, so confidence is limited. Add docs, tokenomics, audit notes, and roadmap for better analysis.'] : []),
      ...(riskScore > 60 ? ['Do not rely on projected returns without checking smart-contract audit status and liquidity assumptions.'] : []),
    ],
    bullCase: [
      'Clearer product-market fit if the protocol solves an expensive or frequent user workflow.',
      'Token can accrue value if fees, staking, or governance rights are tied to real protocol demand.',
      'Narrative upside exists if the project sits inside a growing sector with measurable traction.',
    ],
    bearCase: [
      'Token incentives may mask weak organic demand.',
      'Security, liquidity, or team transparency issues could dominate the upside case.',
      'Competitors with stronger distribution may copy the mechanism faster than the project grows.',
    ],
    nextQuestions: [
      'Is there a public audit, bug bounty, or formal verification report?',
      'Where does token demand come from after incentives decline?',
      'What traction exists: TVL, users, volume, revenue, integrations?',
      'Are unlocks, emissions, and insider allocations clearly disclosed?',
    ],
    generatedBy: `Demo heuristic • ${providerMeta[provider].name} profile`,
  }
}

function parseApiInsight(raw: string, project: string, provider: Provider): Insight {
  try {
    const parsed = JSON.parse(raw) as Partial<Insight>
    return {
      summary: parsed.summary || raw.slice(0, 360),
      narrative: parsed.narrative || 'Narrative analysis returned by model.',
      utility: parsed.utility || 'Utility analysis returned by model.',
      risk: parsed.risk || 'Medium',
      riskScore: Number(parsed.riskScore ?? 52),
      redFlags: parsed.redFlags || [],
      bullCase: parsed.bullCase || [],
      bearCase: parsed.bearCase || [],
      nextQuestions: parsed.nextQuestions || [],
      generatedBy: `${providerMeta[provider].name} API`,
    }
  } catch {
    return {
      summary: raw.slice(0, 620),
      narrative: 'Model returned free-form text instead of structured JSON.',
      utility: `Review the full response for ${project || 'this project'} before making decisions.`,
      risk: 'Medium',
      riskScore: 50,
      redFlags: ['Structured parsing failed; validate the response manually.'],
      bullCase: [],
      bearCase: [],
      nextQuestions: ['Ask the model to return strict JSON if you need exportable research.'],
      generatedBy: `${providerMeta[provider].name} API`,
    }
  }
}

function riskClass(risk: RiskLevel) {
  return risk.toLowerCase()
}

function App() {
  const [provider, setProvider] = useState<Provider>('mimo')
  const [apiKeys, setApiKeys] = useState<Record<Provider, string>>(() => ({
    mimo: localStorage.getItem('mimo-api-key') || '',
    openai: localStorage.getItem('openai-api-key') || '',
  }))
  const [project, setProject] = useState('NovaYield')
  const [mode, setMode] = useState<Mode>('token')
  const [source, setSource] = useState(sampleBrief)
  const [insight, setInsight] = useState<Insight>(() => buildDemoInsight('NovaYield', sampleBrief, 'token', 'mimo'))
  const [isLoading, setIsLoading] = useState(false)
  const [status, setStatus] = useState('Demo mode active. Add an API key to run live model analysis.')

  const activeMeta = providerMeta[provider]
  const hasKey = apiKeys[provider].trim().length > 0

  const prompt = useMemo(() => {
    return `You are a crypto research analyst. Analyze the project below for research purposes only, not financial advice. Return strict JSON with keys: summary, narrative, utility, risk (Low|Medium|High), riskScore (0-100), redFlags array, bullCase array, bearCase array, nextQuestions array.\n\nProject: ${project}\nMode: ${mode}\nSource:\n${source}`
  }, [mode, project, source])

  function saveKey(nextProvider: Provider, value: string) {
    setApiKeys((current) => ({ ...current, [nextProvider]: value }))
    localStorage.setItem(`${nextProvider}-api-key`, value)
  }

  async function runAnalysis() {
    setIsLoading(true)
    setStatus(hasKey ? `Running live analysis with ${activeMeta.name}...` : 'Running local demo analysis...')

    if (!hasKey) {
      window.setTimeout(() => {
        setInsight(buildDemoInsight(project, source, mode, provider))
        setStatus('Demo analysis generated locally. Add API key for live MiMo/OpenAI output.')
        setIsLoading(false)
      }, 450)
      return
    }

    try {
      const response = await fetch(activeMeta.endpoint, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${apiKeys[provider]}`,
        },
        body: JSON.stringify({
          model: activeMeta.model,
          messages: [
            { role: 'system', content: 'Return strict JSON only. Do not include markdown.' },
            { role: 'user', content: prompt },
          ],
          temperature: 0.35,
        }),
      })

      if (!response.ok) {
        throw new Error(`${response.status} ${response.statusText}`)
      }

      const data = await response.json()
      const content = data?.choices?.[0]?.message?.content || JSON.stringify(data)
      setInsight(parseApiInsight(content, project, provider))
      setStatus(`Live analysis completed with ${activeMeta.name}.`)
    } catch {
      setInsight(buildDemoInsight(project, source, mode, provider))
      setStatus(`Live request failed, showing demo fallback. Check endpoint/key settings.`)
    } finally {
      setIsLoading(false)
    }
  }

  function exportReport() {
    const report = `# ${project || 'Crypto Project'} Research Report\n\nGenerated by: ${insight.generatedBy}\nRisk: ${insight.risk} (${insight.riskScore}/100)\n\n## Summary\n${insight.summary}\n\n## Narrative\n${insight.narrative}\n\n## Utility\n${insight.utility}\n\n## Red Flags\n${insight.redFlags.map((item) => `- ${item}`).join('\n')}\n\n## Bull Case\n${insight.bullCase.map((item) => `- ${item}`).join('\n')}\n\n## Bear Case\n${insight.bearCase.map((item) => `- ${item}`).join('\n')}\n\n## Next Questions\n${insight.nextQuestions.map((item) => `- ${item}`).join('\n')}\n`
    navigator.clipboard.writeText(report)
    setStatus('Research report copied to clipboard as Markdown.')
  }

  return (
    <main className="app-shell">
      <section className="hero-panel">
        <div className="eyebrow"><span /> MiMo-first research workspace</div>
        <div className="hero-grid">
          <div>
            <h1>AI Crypto Research Terminal</h1>
            <p className="hero-copy">
              Analyze tokens, whitepapers, and market narratives with a structured AI workflow. MiMo is the default engine, OpenAI can be used as a fallback.
            </p>
            <div className="hero-actions">
              <button onClick={runAnalysis} disabled={isLoading}>{isLoading ? 'Analyzing...' : 'Run analysis'}</button>
              <button className="ghost" onClick={exportReport}>Export report</button>
            </div>
          </div>
          <div className="status-card">
            <p className="label">Active provider</p>
            <strong>{activeMeta.name}</strong>
            <span>{activeMeta.model}</span>
            <code>{hasKey ? 'API key loaded locally' : 'Demo mode / no key'}</code>
          </div>
        </div>
      </section>

      <section className="workspace">
        <aside className="control-panel">
          <div className="panel-title">Provider settings</div>
          <div className="provider-tabs" role="tablist" aria-label="AI provider">
            {(['mimo', 'openai'] as Provider[]).map((item) => (
              <button key={item} className={provider === item ? 'active' : ''} onClick={() => setProvider(item)}>
                {providerMeta[item].name}
              </button>
            ))}
          </div>
          <label>
            API key
            <input
              type="password"
              placeholder={`${activeMeta.name} API key`}
              value={apiKeys[provider]}
              onChange={(event) => saveKey(provider, event.target.value)}
            />
          </label>
          <p className="hint">Keys are stored only in this browser localStorage. For production, move API calls behind a server gateway.</p>

          <div className="panel-title spaced">Research input</div>
          <label>
            Project / token
            <input value={project} onChange={(event) => setProject(event.target.value)} placeholder="e.g. Celestia, EigenLayer, Ethena" />
          </label>
          <label>
            Analysis mode
            <select value={mode} onChange={(event) => setMode(event.target.value as Mode)}>
              <option value="token">Token analysis</option>
              <option value="whitepaper">Whitepaper scan</option>
              <option value="narrative">Narrative research</option>
            </select>
          </label>
          <label>
            Brief / docs / notes
            <textarea value={source} onChange={(event) => setSource(event.target.value)} rows={11} />
          </label>
        </aside>

        <section className="terminal-panel">
          <div className="terminal-topbar">
            <div><span /> <span /> <span /></div>
            <p>{status}</p>
          </div>

          <div className="metrics-grid">
            <article>
              <span>Risk score</span>
              <strong className={riskClass(insight.risk)}>{insight.riskScore}</strong>
              <p>{insight.risk} risk</p>
            </article>
            <article>
              <span>Provider</span>
              <strong>{activeMeta.name}</strong>
              <p>{insight.generatedBy}</p>
            </article>
            <article>
              <span>Mode</span>
              <strong>{mode}</strong>
              <p>Structured research output</p>
            </article>
          </div>

          <div className="report-grid">
            <article className="wide">
              <span className="section-kicker">Executive summary</span>
              <p>{insight.summary}</p>
            </article>
            <article>
              <span className="section-kicker">Narrative</span>
              <p>{insight.narrative}</p>
            </article>
            <article>
              <span className="section-kicker">Token utility</span>
              <p>{insight.utility}</p>
            </article>
            <ListCard title="Red flags" items={insight.redFlags} danger />
            <ListCard title="Bull case" items={insight.bullCase} />
            <ListCard title="Bear case" items={insight.bearCase} muted />
            <ListCard title="Next diligence questions" items={insight.nextQuestions} wide />
          </div>
        </section>
      </section>
    </main>
  )
}

function ListCard({ title, items, danger, muted, wide }: { title: string; items: string[]; danger?: boolean; muted?: boolean; wide?: boolean }) {
  return (
    <article className={wide ? 'wide' : ''}>
      <span className={`section-kicker ${danger ? 'danger-text' : muted ? 'muted-text' : ''}`}>{title}</span>
      <ul>
        {items.length ? items.map((item) => <li key={item}>{item}</li>) : <li>No structured items returned yet.</li>}
      </ul>
    </article>
  )
}

export default App
