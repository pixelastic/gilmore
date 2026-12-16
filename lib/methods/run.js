import { fileURLToPath } from 'node:url';
import { _ } from 'golgoth';
import { run as firostRun, mkdirp } from 'firost';

const fallbackConfigPath = fileURLToPath(
  new URL('../config/gilmore.conf', import.meta.url),
);

/**
 * Run a git command in the repo
 *
 * @param {string|string[]} gitCommand Git command to run
 * @returns {string} Command output
 */
export async function run(gitCommand) {
  // Create the root if it does not yet exist
  await mkdirp(this.root);

  // Ignore host and system git config if globalConfig is disabled, and fall
  // back to a static identity
  const isolatedEnv = this.options.globalConfig
    ? {}
    : {
        GIT_CONFIG_GLOBAL: fallbackConfigPath,
        GIT_CONFIG_NOSYSTEM: '1',
      };

  let command = `git ${gitCommand}`;
  let shell = true;
  if (_.isArray(gitCommand)) {
    command = ['git', ...gitCommand];
    shell = false;
  }

  const result = await firostRun(command, {
    shell,
    stderr: false,
    stdout: false,
    cwd: this.root,
    env: {
      ...isolatedEnv,
      GIT_DIR: undefined,
      GIT_WORK_TREE: undefined,
      GIT_INDEX_FILE: undefined,
      GIT_CEILING_DIRECTORIES: undefined,
    },
  });
  return result.stdout;
}
