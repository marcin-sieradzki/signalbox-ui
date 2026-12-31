# One Run, many views

A Run is a plain value, and a pure Run model says what each action does to it. Ring, Approval, Log and Tool call take a Run and callbacks; none of them keeps its own copy. So the Board and the chat can't disagree, and an app can keep the Run wherever it likes: React state, a server or a stream.

The Run model ships as an Entry that the Ring set depends on. It knows nothing about models, prompts or any agent framework; an app translates its framework's events into Steps.
