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
      <h1>Find the step where your coding agent broke it</h1>
      <p className="lead">steptrace is <code>git bisect</code> for coding agent sessions. It reads the log your agent already wrote, rebuilds your repository as it was after each step, and finds the first step after which your test fails.</p>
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

    <section><h2>One command to the cause</h2>
      <Terminal label="Bisect command">steptrace bisect demo --test "python3 -m unittest -q"</Terminal>
      <p>The session changed files 21 times. steptrace runs your test on 6 rebuilt states and names the step. It shows what you need to judge it: the diff, the message that led to it, and the agent’s own reasoning just before.</p>
      <Shot name="result" alt="Bisect result: first bad step 44, last good 43, with the assistant message, user request, agent reasoning and the diff of invoice.py">The result: the change, the request behind it, and the reasoning that went wrong.</Shot>
      <p>Any test command in any language works, because only its exit code counts. Flaky tests can run several times per state, and a setup command can install dependencies first.</p>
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

    <section><h2>Let the agent do it</h2>
      <p>steptrace comes with a skill, a short instruction file that your agent loads when it needs it. Save it once, then ask “what broke the tests?”. The agent can pick the session, run the bisect and fix the bug in your current code.</p>
      <Terminal label="Commands that save the skill">{'steptrace skill --save-for claude-code\nsteptrace skill --save-for other-agents'}</Terminal>
      <Shot name="skill" alt="The Agent skill page with save buttons for Claude Code and for the other agents">The same in the web UI, which also shows whether the saved skill is up to date.</Shot>
      <p>Prefer to do it by hand? Every bisect has a Markdown report to paste into an issue or back to the agent.</p>
      <Shot name="report" alt="The Markdown report of a bisect with the failing tests and a copy button">The report: how the test fails, the change that did it, and what led to it.</Shot>
    </section>

    <section><h2>How it works</h2>
      <ol className="guide-steps">
        <li><strong>Read.</strong> An adapter per agent turns its log into one timeline of messages, tool calls and file changes.</li>
        <li><strong>Rebuild.</strong> Starting from the commit the session began at, every change is replayed in a separate clone.</li>
        <li><strong>Check.</strong> Rebuilt files are compared with whatever the log can prove. Steps that cannot be trusted are marked, not hidden.</li>
        <li><strong>Search.</strong> A binary search runs your test on a handful of states and warns when something unlogged could be the real cause.</li>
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
      <p>If the error message already shows the cause, just fix it. steptrace is for when something used to work and nobody knows when it stopped: after a long session, when the agent goes in circles, or when a fix did not hold. You need a command that shows the problem, and it only sees what the agent’s log contains.</p>
    </section>

    <section className="guide-try"><h2>Try it in 30 seconds</h2>
      <Terminal label="Commands to try steptrace">{'# install it\nuv tool install agent-steptrace\n\n# create the demo session and find its bug\nsteptrace demo\nsteptrace bisect demo --test "python3 -m unittest -q"\n\n# or open the web UI in your browser\nsteptrace ui'}</Terminal>
      <p>You need git. <Out href="https://docs.astral.sh/uv/">uv</Out> is the easiest way to install it, because it also gets Python for you, but it is not required: with Python 3.13 or newer, <code>pipx install agent-steptrace</code> or <code>pip install agent-steptrace</code> works just as well. On Windows, write <code>python</code> instead of <code>python3</code> and install Git for Windows.</p>
      <p>steptrace is open source under Apache 2.0. If a session of yours does not rebuild correctly, I would like to <Out href={`${REPO}/issues`}>hear about it</Out>.</p>
      <div className="guide-actions"><Out href={REPO} className="button">View on GitHub</Out><Out href={`${REPO}/blob/main/docs/user-guide.md`} className="button alt">User guide</Out><a href="/projects" className="button alt">All projects</a></div>
    </section>
  </article>;
}
