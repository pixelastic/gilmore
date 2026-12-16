import { _ } from 'golgoth';
import { absolute, run as firostRun, mkdirp } from 'firost';

/**
 * Run a git command in the repo
 *
 * @param {string|string[]} gitCommand Git command to run
 * @returns {string} Command output
 */
export async function run(gitCommand) {
  // Create the root if it does not yet exist
  await mkdirp(this.root);

  // Disable global config on demande
  let disabledGlobalConfig = {};
  if (!this.options.globalConfig) {
    disabledGlobalConfig = {
      GIT_CONFIG_GLOBAL: absolute('../config/gilmore.conf'),
      GIT_CONFIG_NOSYSTEM: '1',
    };
  }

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
      ...disabledGlobalConfig,
      GIT_DIR: undefined,
      GIT_WORK_TREE: undefined,
      GIT_INDEX_FILE: undefined,
      GIT_CEILING_DIRECTORIES: undefined,
    },
  });
  return result.stdout;
}
