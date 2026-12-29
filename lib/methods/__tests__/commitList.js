import { _ } from 'golgoth';
import { remove, tmpDirectory } from 'firost';
import Gilmore from '../../main.js';

const repoPath = tmpDirectory('gilmore/commitList');
const repo = new Gilmore(repoPath, { globalConfig: false });

describe('commitList', () => {
  afterEach(async () => {
    await remove(repoPath);
  });
  it('should return an empty array on fresh repo', async () => {
    await repo.init();
    const actual = await repo.commitList();
    expect(actual).toEqual([]);
  });

  it('returns the latest 50 commits by default and supports a custom limit', async () => {
    await repo.init();
    for (let index = 1; index <= 55; index++) {
      await repo.run(['commit', '--allow-empty', '-m', `commit ${index}`]);
    }

    const defaults = await repo.commitList();
    expect(defaults.map((commit) => commit.subject)).toEqual(
      Array.from({ length: 50 }, (unused, index) => `commit ${55 - index}`),
    );
    const limited = await repo.commitList({ limit: 3 });
    expect(limited).toEqual(defaults.slice(0, 3));
    expect(await repo.commitList({ limit: 100 })).toHaveLength(55);
    expect(await repo.commitList({ limit: 0 })).toEqual([]);
  });

  it.each([-1, 1.5, NaN, Infinity, '3', null])(
    'rejects an invalid limit (%s)',
    async (limit) => {
      let actual = null;
      try {
        await repo.commitList({ limit });
      } catch (error) {
        actual = error;
      }
      expect(actual).toBeInstanceOf(RangeError);
    },
  );

  describe('should return expected keys', () => {
    it.each([
      [
        'hash',
        async () => {
          return await repo.currentCommit();
        },
      ],
      ['subject', 'docs: add README'],
      ['body', 'more body'],
      ['changedFiles', [{ status: 'added', name: 'README.md' }]],
      ['author.name', 'Gilmore'],
      ['author.email', 'gilmore@gloriousgoods.com'],
    ])('%s', async (key, rawExpected) => {
      await repo.init();
      await repo.newFile('README.md');
      await repo.commitAll('docs: add README', { body: 'more body' });

      const actual = await repo.commitList();

      const expected = _.isFunction(rawExpected)
        ? await rawExpected()
        : rawExpected;

      expect(actual[0]).toHaveProperty(key, expected);
    });
  });
});
