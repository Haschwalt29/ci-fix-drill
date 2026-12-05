# CI Failure Diagnosis

The repository's GitHub Actions API showed no workflow runs after the recovery branch was pushed, so the following exact errors are from local reproductions of the failing test and clean-install steps. They are not represented as GitHub-hosted run logs.

## 1. Discount test expectation

- **Step:** `Run tests` (local Jest reproduction)
- **Exact error:** `Expected: 100` / `Received: 90`
- **Cause:** `calculateDiscount(100, 10)` returns 90, which is the correct price after a 10% discount. The test incorrectly expected the unchanged price of 100; the production function is correct.

## 2. Currency object matcher

- **Step:** `Run tests` (local Jest reproduction)
- **Exact error:** `expect(received).toBe(expected) // Object.is equality` and `If it should pass with deep equality, replace "toBe" with "toStrictEqual"`
- **Cause:** `formatCurrency` returns a new object. `toBe` checks object identity, not matching field values, so this assertion must use a deep-equality matcher.

## 3. Lockfile does not match package manifest

- **Step:** `Install dependencies` (local `npm ci` reproduction)
- **Exact error:** ``npm ci` can only install packages when your package.json and package-lock.json or npm-shrinkwrap.json are in sync.``
- **Additional exact detail:** `Missing: lodash@4.18.1 from lock file`
- **Cause:** `lodash` is declared in `package.json` but absent from the committed lockfile. `npm install` can reconcile this; `npm ci` correctly refuses the inconsistent manifest/lockfile pair.

## 4. Lint script has no ESLint configuration

- **Step:** `Lint` (local reproduction of `npm run lint`)
- **Exact error:** `ESLint couldn't find a configuration file.`
- **Cause:** `package.json` defines a lint script, but there was no ESLint config in the repository. The workflow's lint stage could not start until a project configuration was added.

## Workflow configuration found during investigation

The original push filter was `branches: ['*']`, which does not match branch names containing `/`, such as `fix/ci-pipeline-recovery`. The exact message on the GitHub Actions page was `There are no workflow runs yet.` The push filter now uses `**` so the requested branch triggers the workflow.

The original `test` job also had no checkout or dependency-install step and ran independently from the `install` job. GitHub Actions jobs do not share their filesystem, so that job could not use the first job's checkout or installed dependencies. The workflow now performs checkout, clean installation, lint, and tests in one job. Since no workflow ran before the filter was corrected, there are no GitHub-hosted failed-step logs to quote; the test and install errors above are exact local reproductions.
