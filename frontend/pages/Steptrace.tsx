const REPO = 'https://github.com/Ajollyworld79/steptrace';
const PYPI = 'https://pypi.org/project/agent-steptrace/';
const IMAGES = '/static/assets/images/projects/steptrace/';

function Out({ href, className, children }: { href: string; className?: string; children: React.ReactNode }): React.JSX.Element {
  return <a href={href} className={className} target="_blank" rel="noopener noreferrer">{children}</a>;
}

function Shot({ name, alt, children }: { name: string; alt: string; children: React.ReactNode }): React.JSX.Element {
  return <figure className="guide-figure"><Out href={`${IMAGES}${name}.webp`}><img src={`${IMAGES}${name}.webp`} alt={alt} width={1600} height={1000} loading="lazy" /></Out><figcaption>{children}</figcaption></figure>;
}

function Terminal({ label, children }: { label: string; children: string }): React.JSX.Element {
  return <pre className="guide-terminal" tabIndex={0} aria-label={label}><code>{children}</code></pre>;
}

export function Steptrace(): React.JSX.Element {
  return <article className="guide section">
    <header className="major">
      <p className="cv__eyebrow">gustav.projects.steptrace()</p>
      <h1>It used to work. Find what broke it.</h1>
      <p className="lead">steptrace is <code>git bisect</code> for coding agent sessions. It searches your commits, the changes you have not committed and the logs your agents already wrote, and names the change that broke your code, without touching your work.</p>
      <div className="guide-actions"><Out href={REPO} className="button">View on GitHub</Out><Out href={PYPI} className="button alt">PyPI</Out></div>
      <Terminal label="Install command">uv tool install agent-steptrace</Terminal>
    </header>

    <figure className="guide-figure">
      <picture><source media="(prefers-reduced-motion: reduce)" srcSet={`${IMAGES}bisect-still.webp`} /><img src={`${IMAGES}bisect.webp`} alt="A live bisect in the steptrace web UI: tested steps turn green or red in the timeline until step 44 is named as the first bad step" width={1280} height={800} /></picture>
      <figcaption>A real run on the built-in demo session. Each tested step turns green or red until one is left: step #44.</figcaption>
    </figure>

    <section><h2>“Tests pass.” They did not.</h2>
      <p>The demo is a small invoicing tool and a recorded session of 53 steps. The agent adds Danish VAT and discount codes, and all 14 tests pass. Then the user asks for one more thing: make sure amounts never drift because of floats.</p>
      <p>The agent switches to whole øre with <code>int(amount * 100)</code>. That sounds right, but <code>19.99 * 100</code> is <code>1998.9999999999998</code> in floating point, and <code>int()</code> cuts it down to 1998. A sticker at 19.99 now costs 24.97 with VAT instead of 24.99. The agent runs only the command-line tests, sees green, and reports that everything passes.</p>
      <p>You are left with one big diff, two failing tests and no commits in between. <code>git bisect</code> has nothing to search. The session log does.</p>
    </section>

    <section><h2>Ask why</h2>
      <p>Go to the project’s folder and give steptrace a command that fails. You need not know when it broke, or whether you or an agent did it.</p>
      <Terminal label="Why command">steptrace why "python3 -m unittest -q"</Terminal>
      <p>It tests the code as it is now, looks back for a commit where the test passes, and searches between the two. If an agent’s log shows the change being made, it goes on inside that session. Here it rebuilds 6 of the session’s 21 file states and names step #44.</p>
      <Shot name="why" alt="The answer: broken by step 44 of a Claude Code session in a change that is not committed yet, with the user request, the agent's reasoning and the tested states">The answer: the change, the request behind it, and the reasoning that went wrong.</Shot>
      <p>Any command in any language works, because only its exit code counts. If no test shows the bug, write a small one first. It need not be committed; steptrace tries it on the old versions too.</p>
    </section>

    <section><h2>Your work stays yours</h2>
      <p>The usual way to find an old bug is to check out old versions until one works. Coding agents do that too, in your folder.</p>
      <p>I tested this. An agent had modernised a Python library: 135 edits, 4,300 changed lines, nothing committed, all 621 tests green, and one edit that broke something. I asked a fresh agent to find it. In one of four runs without steptrace, it searched with <code>git checkout</code> and overwrote every one of those lines. Its own words:</p>
      <blockquote>I broke something, and I can’t answer your question.</blockquote>
      <p>steptrace only reads your repository. Every version it tests is built in a clone of its own.</p>
    </section>

    <section><h2>“Was that on purpose?”</h2>
      <p>Finding the change is half the answer. A commit called “fix” does not say what someone wanted. The conversation with the agent does.</p>
      <Terminal label="History command">steptrace history invoice.py</Terminal>
      <p>This lists everything that changed a file, newest first: its commits, and what you asked for each time an agent edited it, across all your sessions.</p>
      <Shot name="history" alt="The history of invoice.py: two changes with the user's requests in full, and the first commit">Two requests and one commit, each with the reason it was made.</Shot>
    </section>

    <section><h2>Does it help an agent?</h2>
      <p>I planted bugs, and let an agent look for them with and without steptrace. Averages of four runs each, on a library of 18,000 lines:</p>
      <div className="guide-table" tabIndex={0} role="region" aria-label="Results with and without steptrace"><table>
        <thead><tr><th scope="col">Bug</th><th scope="col">steptrace</th><th scope="col">Fixed</th><th scope="col">Tokens</th><th scope="col">Time</th></tr></thead>
        <tbody>
          <tr><th scope="row" rowSpan={2}>One of 135 uncommitted edits</th><td>without</td><td>3 of 4</td><td>158,000</td><td>30 s</td></tr>
          <tr><td>with</td><td>4 of 4</td><td>84,000</td><td>24 s</td></tr>
          <tr><th scope="row" rowSpan={2}>An old commit</th><td>without</td><td>4 of 4</td><td>132,000</td><td>25 s</td></tr>
          <tr><td>with</td><td>4 of 4</td><td>98,000</td><td>31 s</td></tr>
        </tbody>
      </table></div>
      <p>So it does not make a good agent much better at finding bugs. It makes the search cheaper and safe. In a 150-line program the agent did fine without it, by reading the file and its git log.</p>
      <p>This was a small test: my own bugs, one agent and two models. <Out href={`${REPO}/blob/main/docs/benchmark.md`}>Here is how I did it</Out>.</p>
    </section>

    <section><h2>Let the agent do it</h2>
      <p>steptrace comes with a skill, a short instruction file that your agent loads when it needs it. Save it once, then say “this used to work, why doesn’t it now?”. The agent can find the change and fix the bug in your current code.</p>
      <Terminal label="Commands that save the skill">{'steptrace skill --save-for claude-code\nsteptrace skill --save-for other-agents'}</Terminal>
      <Shot name="skill" alt="The Agent skill page with save buttons for Claude Code and for the other agents">The same in the web UI, which also shows whether the saved skill is up to date.</Shot>
      <p>Prefer to do it by hand? Every answer has a Markdown report to paste into an issue or back to the agent.</p>
      <Shot name="report" alt="The Markdown report with the failing tests and a copy button">The report: how the test fails, the change that did it, and what led to it.</Shot>
    </section>

    <section><h2>Or do it all in the browser</h2>
      <p>Everything on this page also works without typing commands. Start the web UI with:</p>
      <Terminal label="Command that starts the web UI">steptrace ui</Terminal>
      <p>Your browser opens by itself, already logged in. Pick a session under <strong>All sessions</strong>, or press <strong>Demo</strong> to create the example used here. The page runs on your own machine at <code>http://127.0.0.1:8770</code> for as long as the command does; stop it with <code>Ctrl+C</code>.</p>
    </section>

    <section><h2>See what the agent did</h2>
      <p>The timeline lists every message, tool call and file change. Pick a step to see its input, result and diff, or filter by file to follow one of them through the session.</p>
      <Shot name="timeline" alt="The steptrace timeline with step 44 selected, showing the edit to invoice.py and its diff">Step #44 in the timeline. “Opaque” marks shell commands that could have changed files without the log saying so.</Shot>
    </section>

    <section><h2>Get the files back</h2>
      <p>You can have the whole repository as it was after any step. It is created as a separate clone, so your own copy is never touched.</p>
      <Terminal label="Checkout command">steptrace checkout demo 43</Terminal>
    </section>

    <section><h2>How it works</h2>
      <ol className="guide-steps">
        <li><strong>Search the commits.</strong> Your test runs on today’s code, then on older commits, until the one that broke it is found.</li>
        <li><strong>Read the logs.</strong> An adapter per agent turns its log into one timeline of messages, tool calls and file changes.</li>
        <li><strong>Rebuild the session.</strong> Every change is replayed in a clone and compared with whatever the log can prove. Steps that cannot be trusted are marked, not hidden.</li>
        <li><strong>Search the steps.</strong> A binary search runs your test on a handful of them and warns when something unlogged could be the real cause.</li>
      </ol>
      <p>There is nothing to set up beforehand, so you can install it after things broke. It makes no model calls, everything runs on your machine, and known credential formats are masked in what it shows.</p>
    </section>

    <section><h2>Supported agents</h2>
      <div className="guide-agents">
        <div><h3>Core, tested on real sessions</h3><ul><li>Claude Code</li><li>Codex</li><li>GitHub Copilot in VS Code</li><li>Google Antigravity</li></ul></div>
        <div><h3>Best effort</h3><ul><li>omp</li><li>Pi (experimental)</li><li>GitHub Copilot CLI (experimental)</li><li>Gemini CLI (experimental)</li></ul></div>
      </div>
      <p>It runs on macOS, Linux and Windows.</p>
    </section>

    <section><h2>When you do not need it</h2>
      <p>If the error message already shows the cause, just fix it. steptrace is for when something used to work and nobody knows when it stopped: after a long session, when there is a lot to look through, or when a fix did not hold.</p>
      <p>You need a command that shows the problem. And it only names a step when the agent’s log recorded the change; if a shell command made it, you get the commit instead.</p>
    </section>

    <section className="guide-try"><h2>Try it in 30 seconds</h2>
      <Terminal label="Commands to try steptrace">{'# install it\nuv tool install agent-steptrace\n\n# create the demo and find its bug\nsteptrace demo\ncd ~/.steptrace/demo/invoice-tool\nsteptrace why "python3 -m unittest -q"\n\n# or open the web UI in your browser\nsteptrace ui'}</Terminal>
      <p>You need git. <Out href="https://docs.astral.sh/uv/">uv</Out> is the easiest way to install it, because it also gets Python for you, but it is not required: with Python 3.13 or newer, <code>pipx install agent-steptrace</code> or <code>pip install agent-steptrace</code> works just as well. On Windows, write <code>python</code> instead of <code>python3</code> and install Git for Windows.</p>
      <p>steptrace is open source under Apache 2.0. If a session of yours does not rebuild correctly, I would like to <Out href={`${REPO}/issues`}>hear about it</Out>.</p>
      <div className="guide-actions"><Out href={REPO} className="button">View on GitHub</Out><Out href={`${REPO}/blob/main/docs/user-guide.md`} className="button alt">User guide</Out><a href="/projects" className="button alt">All projects</a></div>
    </section>
  </article>;
}
