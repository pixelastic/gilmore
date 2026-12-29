---
title: commitList
---

<div class="lead">Returns the history of past commits</div>

`await repo.commitList([options])`

Returns up to 50 past commits in the current branch by default (similar to
`git log`). The list is ordered with the most recent commit first.

Use `await repo.commitList({ limit: 100 })` to request a different maximum.
`limit` must be a non-negative safe integer; `0` returns an empty list.

## Example

```json
[
  {
    "hash": "1ce8ffe",
    "subject": "commit message",
    "body": "extended commit body",
    "changedFiles": [
      {
        "name": "relative/path/to/file",
        "status": "one of a new/added/modified/deleted",
      },
      [...]
    ],
    "author": {
      "name": "Gilmore",
      "email": "gilmore@gloriousgood.com",
    },
  },
  [...]
]
```
