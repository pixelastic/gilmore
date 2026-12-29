import { _ } from 'golgoth';
import { uuid } from 'firost';
import { parseNameStatus } from '../helper.js';
/**
 * Returns an history of past commits
 * @param {object} userOptions Additional options
 * @param {number} userOptions.limit Maximum number of commits (default 50)
 * @returns {Array} Array of past commits
 * @throws {RangeError} If the limit is not a non-negative safe integer
 **/
export async function commitList(userOptions = {}) {
  const { limit = 50 } = userOptions;
  if (!Number.isSafeInteger(limit) || limit < 0) {
    throw new RangeError('Commit limit must be a non-negative safe integer');
  }

  const commitSeparator = `__C:${uuid()}__`;
  const keySeparator = `__K:${uuid()}__`;
  const statusSeparator = `__S:${uuid()}__`;

  // Documentation: https://git-scm.com/docs/git-log
  const format = _.join(
    [
      commitSeparator,
      '%h', // hash
      '%s', // subject
      '%b', // body
      '%an', // author name
      '%ae', // author email
    ],
    keySeparator,
  );

  let output;
  try {
    output = await this.run([
      'log',
      '--max-count',
      String(limit),
      `--pretty=format:${format}${statusSeparator}`,
      '--name-status',
    ]);
  } catch (_err) {
    return [];
  }

  return _.chain(output)
    .split(commitSeparator)
    .compact()
    .map((commit) => {
      // Status is everything after the status separator
      const rawStatus = _.chain(commit).split(statusSeparator).last().value();
      const changedFiles = parseNameStatus(rawStatus);

      // Formatted line is everything before the status separator, but needs to
      // be splitted along the key separator
      const rawFormat = _.chain(commit)
        .split(statusSeparator)
        .first()
        .split(keySeparator)
        .tail()
        .value();
      const [hash, subject, body, authorName, authorEmail] = rawFormat;

      return {
        hash,
        subject,
        body: _.trim(body),
        changedFiles,
        author: {
          name: authorName,
          email: authorEmail,
        },
      };
    })
    .value();
}
