# Signalbox UI

The agent-first design system: agents build with it, agents operate it, and people stay in control.

## Runs

**Run**:
One piece of work an agent does, as an ordered set of Steps with one Run state. The Ring, the Log and the chat are views of the same Run.
_Avoid_: Task, job, workflow, trip

**Run state**:
Where the whole Run is: running, waiting (a Step needs a person), held, finished or failed.

**Step**:
One step of a Run, with a name and a Step state.
_Avoid_: Stop, node, task

**Step state**:
Where one Step is: planned, running, waiting, done, skipped or failed.

**Branch**:
An alternative way through part of a Run, with its own Steps. A Run follows one way at a time.
_Avoid_: Fork, option

**Ask**:
What a waiting Step wants a person to approve, with its own number. When what is asked changes, such as the price, it is a new Ask.
_Avoid_: Request, prompt

## What a person can do

**Approve**:
A person letting a waiting Step go ahead. It answers one Ask. An agent can never do it.
_Avoid_: Confirm, accept

**Hold**:
Stopping a Run before its next Step starts. A Step already running finishes first.
_Avoid_: Pause, cancel

**Release**:
Letting a held Run go on. It ends one Hold, not any placed after it.

**Switch way**:
Sending a Run down another Branch, before any work on the current one has started. A Run may leave a Branch whose first Step failed, but never goes back to one that failed.

## Pieces

**Board**:
Several Runs shown together, each as a small ring, with the Ring, Approval and Log of the one a person looks at.

**Ring**:
One Run drawn as a ring with a piece for each Step, and the same Steps as a list.
_Avoid_: Track, timeline, stepper

**Approval**:
Where a person approves a waiting Step, holds the Run or sends it another way, with the word for the Run's state.

**Log**:
The time-ordered list of what the agent and the person did in a Run.

**Tool call**:
One action the agent asks to take, shown in chat with its input and its state. When it belongs to a Step, both show the same state.

**Reasoning view**:
The agent's own account of how it chose, closed until a person opens it.

## The system

**Entry**:
One installable item in the registry: a component, the base, or a skill, with everything that ships beside it.

**Base**:
The Entry every other one needs: tokens for both themes, fonts and motion settings.

**Usage rules**:
The short file beside a component that says when to use it, when not to and what to use instead, with a reason, and when to stop and say nothing fits. Each rule has an Id, such as `button/one-action`.
_Avoid_: Guidelines, spec

**Misuse check**:
The command that reads an app's code and fails on breaches of the rules that code can prove.

**Exception**:
A place where someone switched off one of our rules, with the reason beside it. Repeated ones suggest the system lacks something.
_Avoid_: Override, ignore

**Strict mode**:
The setting that allows only our own values and layout components. Always on in this repository, and optional in an app that installs us.

**Agent bridge**:
UI SDK's `createAgent`: how an agent reads and works the controls on a live page.

**Scripted agent**:
The landing page's agent. It follows a script, but works the page through the real Agent bridge. The page says so.
_Avoid_: Fake agent, demo AI
