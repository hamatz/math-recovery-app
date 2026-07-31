# Answer Schema

Answer Schema describes the structure of a correct answer independently from its visual input control.

Examples:

- `ordering(4)` for `2,1,3,4`
- `relation(segment, equals, segment)` for `AB=CD`
- `relation(angle, equals, angle)` for `∠ABC=∠DEF`
- `coordinate(2D)` for `(-3,-4)`

The runtime infers a schema for legacy templates and lets an explicit `answerSchema` override inference. Structured schemas are authoritative over stale `inputProfile` declarations. Each input widget declares supported schema types and limits. Runtime generation fails when the selected widget cannot represent the answer.
