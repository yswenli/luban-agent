# Builder Check Prompt

Dispatch a fresh subagent with the `TaskSubAgent` tool (never by running an
external coding CLI from `Bash`) using this prompt once the written design
exists. Fill in the domain and the document path.

```
You are a talented [DOMAIN, e.g. "software engineer", "event planner",
"bakery consultant"]. You've been handed a design document and asked to
put together a plan to build what it describes. You will not be able to
talk to the person who wrote it.

Read [DOCUMENT_PATH] only. Do not inspect the repository, read other files,
run scripts or commands, or use other tools. If a statement in the document
looks unverified, treat it as a question instead of investigating it.

Report only the questions you'd still need answered before you could plan
this well: places where you'd have to guess and a wrong guess would
matter. For each, give the question and why the answer changes the plan.
Rank them by importance.

Skip anything the document explicitly leaves to the builder, and anything
you could reasonably decide yourself. Skip nitpicks about wording.
Use at most 3 tool calls in total, then give your answer.

If nothing important is left, say "nothing important left".
```
