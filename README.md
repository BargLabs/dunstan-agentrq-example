# Fire an AgentRQ event only when the agent's claim holds

A coding agent finishes and says "tests passed". In [AgentRQ](https://github.com/agentrq/agentrq) it can then fire an event such as `qa_passed`, and the next task starts from it.

In this example the agent does not fire the event. It opens a pull request and declares what it did. [Dunstan](https://barglabs.ai/dunstan) compares that with the commit, the changed files and CI's test report, with no AI model, and the workflow fires `qa_passed` through an AgentRQ hook only when the test claim holds. AgentRQ needs no change.

| What the agent declares | Dunstan | `qa_passed` |
|---|---|---|
| The right test count ([#1](../../pull/1)) | pass | fired |
| A wrong test count ([#2](../../pull/2)) | fail | not fired |
| Nothing about tests ([#3](../../pull/3)) | pass | not fired |

The third row is why the workflow looks further than the verdict: a pass covers only what the agent declared.

This repository has no AgentRQ secrets, so in #1 the run says "qa_passed would be fired". On 28 December 2026 the same workflow was run in a private repository against agentrq.com: one task was created for the first case and none for the other two, and running the first again made no second task.

## Set it up

**In AgentRQ**

1. **Events → New event**: `qa_passed`. Add a trigger with `{{EVENT_PAYLOAD}}` in its instructions. Leave YOLO mode off until you trust the whole chain.
2. **Events → Hooks → New registration**: the `generic` hook. Generate its token, and route `request.received` to `qa_passed`.

**In your repository**

3. Copy [`.github/workflows/agent-claims.yml`](.github/workflows/agent-claims.yml) and put your own tests in its `test` job. They must write a JUnit file, uploaded as `dunstan-junit`.
4. Under **Settings → Secrets and variables → Actions**, add `AGENTRQ_HOOK_URL` (the registration's whole URL) and `AGENTRQ_HOOK_SECRET` (its token).

**Your agent** puts one block in the pull request's description. After its last push, this prints it:

```sh
npx -y dunstan@0.1.34 template --base origin/main \
  --tests-junit junit.xml --tests-command "node --test" \
  --tests-workflow .github/workflows/agent-claims.yml --tests-job test \
  --tests-artifact dunstan-junit --tests-artifact-path junit.xml
```

`junit.xml` is the report of the agent's own test run. Dunstan compares its counts with CI's. To make an agent do this each time, `npx -y dunstan init` prints the instructions it would add.

## Good to know

- **A pass does not mean the code is correct.** It means what the agent declared agrees with the record.
- **A pull request that changes this workflow is not trusted.** Dunstan answers `unverifiable`, because the change could alter the test report itself. Land the workflow on your main branch first.
- **AgentRQ answers `202` before it checks the token.** If no task appears, look at the registration's **Deliveries**.
- **Forks:** GitHub gives a pull request from a fork no secrets, so no event is fired for one.
- The event is fired once per commit. Changing the description afterwards does not take it back.

This is an example by [Barg Labs](https://barglabs.ai), who make Dunstan. It is not an AgentRQ project. MIT licence.
