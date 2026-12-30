# A shadcn registry is the way in

People install Signalbox UI with the shadcn CLI, which copies the styled source into their app. The registry has one Base (`registry:base`: tokens, fonts, dependencies) and one Entry per component. UI SDK and Motion stay npm dependencies.

An npm package of components was rejected: nobody could restyle it freely, and UI SDK's beta changes would reach people through us. A CLI of our own, as Tahoe UI has, was rejected because it is one more thing to maintain and its update overwrites edits, while the shadcn CLI can show a diff first.

The npm name `signalbox-ui` is used for tools, not components (ADR 0007). The npm scope `@signalbox` belongs to other people, so never publish or document packages under it.
