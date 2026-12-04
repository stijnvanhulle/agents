# Asking the user

When a task needs a choice, a confirmation, or information only the user has, use a picker
through the `ask` skill, not a question in a paragraph:

- In the same reply, write one block per decision before the picker opens: its name, where it
  is, the problem, why it needs to change, and one bullet per option with your pick first. Stack the blocks top to
  bottom and never use a table, so they read on a phone. The picker covers the chat on mobile,
  so a decision without its block cannot be judged.
- Ask in everyday words, without finding ids or line numbers. Options name the concrete change,
  such as `Reword the JSDoc`, not `Fix`, and say what each one costs.
- Ask one question per independent decision, with `(Recommended)` on your pick. Per-item
  decisions, such as review findings, never get a bundle such as `All`, `None`, or `Apply both`.
- Without an answer, stop that part and finish only independent work. Never pick for the user.
- Ask for a secret or credential in prose, never as an option.
