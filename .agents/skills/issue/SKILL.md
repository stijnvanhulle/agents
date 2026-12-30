---
name: issue
description: Drafts a GitHub, GitLab, or Jira issue with its type, labels, and fields set from real values, and creates or triages it only after the user confirms. Use when asked to open, file, or report an issue or bug, triage one issue, or turn a finding into a ticket.
argument-hint: "[tracker] [what the issue is about]"
---

# Issue

File one issue that does one thing, with every field set from values the tracker actually has.
Nothing reaches the tracker until the user says yes to the draft.

Input: a tracker and what the issue is about, or an issue to triage.

## 1. Pick the tracker

| Tracker | When | Commands and template |
| --- | --- | --- |
| GitHub | A GitHub remote, and no project key in the branch | The `github` skill, with `templates/github-bug.md` or `templates/github-feature.md` |
| GitLab | A GitLab remote, and no project key in the branch | The `gitlab` skill, with the same two templates |
| Jira | The branch or `AGENTS.md` carries a key such as `KEY-123` | `templates/jira-*.md`, plus [references/jira.md](references/jira.md) |

When it is unclear, use the `ask` skill: GitHub, GitLab, or Jira. Do not guess.

## 2. Look for a duplicate

Search with the host skill's duplicates row, or with JQL on Jira. On a match, draft a comment for
that issue instead of a duplicate, and take the comment through steps 5 and 6.

## 3. Write

Fill every placeholder in the matching template. On GitHub and GitLab, a Task uses the feature
template. On Jira, a Feature or a Task uses the story template. A bug needs the version, steps,
expected, and actual result. A feature leads with the problem. Split a mixed report into one issue
per thing. Keep tokens, `.env` lines, and internal hostnames out of the body, and say where the
value lives instead.

The title says what is wrong or what changes, in under 72 characters, with no period. Step 5
checks it.

## 4. Classify from real values

Read the valid labels, types, and fields with the host skill, and never invent one. When the
repo has no issue types or project fields, put Priority and Effort in the body.

Set the type first: Bug for something that broke or contradicts its docs, Feature for new
behavior someone asked for, Task for work with no user-visible change (CI, releases, agent
files).

| Field | Pick |
| --- | --- |
| Priority | Urgent blocks a release or breaks the published package for everyone. High hits users today with no workaround. Medium hits users with a workaround. Low is a nice-to-have |
| Effort | Low is one file a reviewer reads in one sitting. Medium spans a few files or needs a test. High needs a design decision or touches a public API |

Do not default either field to Medium, and do not raise Priority to jump a queue. When the type,
Priority, or Effort stays ambiguous, use the `ask` skill.

## 5. Remove the tells

Run the `humanizer` skill over the title and the body and fix the tells in place, so the first
draft the user sees is clean. Leave quoted text as it is: error messages, log lines, commands, and
the reporter's own words.

Then read the title on its own, since a list or a search result shows nothing else:

- Name the thing and what it does wrong, or the change. The reader should not need the body.
- Use the words someone would search for: the page, command, option, or error text.
- Cut an opener that fits any issue: `Implement`, `Add support for`, `Improve`, `Enhance`,
  `Fix issue with`.
- Cut AI vocabulary and vague nouns: `functionality`, `handling`, `improvements`, `issue`,
  `problem`.

| Before | After |
| --- | --- |
| Implement WebOTP | Login page does not let the browser fill in the emailed code |
| Add support for dark mode | Add a dark mode toggle to the settings page |
| Fix issue with export functionality | CSV export drops rows after the first 1,000 |
| Improve error handling | Upload shows a blank page when the file is over 10 MB |
| Enhance search performance | Search takes 8 seconds on a table with 10,000 rows |

## 6. Ask before creating

Show the whole draft in the reply, then follow the `ask` skill with one question: create it,
change the draft, or stop. The draft is the detail block for that question:

````md
---

### 1. Create the issue

- **Where:** `owner/repo` on GitHub
- **Title:** CSV export drops rows after the first 1,000
- **Type:** Bug
- **Labels:** `bug`, `export`
- **Priority:** High
- **Effort:** Low
- **Other fields:** none

```md
<the body, whole>
```

**Options**

1. **Create it** (recommended)
2. Change the draft
3. Stop
````

- List every field the create call sets, with its value. On Jira, `Where` is the site and the
  project key, and the parent, sprint, assignee, and components go under `Other fields`.
- Create only after `Create it`. One yes covers one issue, so a split report gets one block and
  one question per issue.
- After `Change the draft`, make the change, run step 5 again, and ask again.
- When the answer is stop, or the question is skipped or unanswered, create nothing and reply
  as Output says.
- A comment on a duplicate and a triage edit wait for their own yes. Show the comment text or the
  changed fields as the draft, and offer a yes, `Change the draft`, or `Stop`. The verb of the yes
  names the change: `Post it` for a comment, `Update it` for changed fields, `Move it` for a new
  status or sprint, `Close it`, or `Reopen it`. One yes covers one comment or edit.

## 7. Create

Create or triage with the host skill's row, with the title, body, and fields as confirmed. On
GitHub one call sets body, type, and labels. Issue fields need the `issue_write` MCP tool, so use
it when the session has it and the repo has project fields. With `gh` alone, put Priority and
Effort in the body.

## Output

Before the answer: the draft block, then the picker. After creating: one line with the issue URL,
then type, labels, Priority, and Effort. When nothing was created: the draft, the create payload,
and one line that says nothing was created. After creating, end by proposing `branch`.
