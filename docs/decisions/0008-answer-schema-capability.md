# ADR 0008: Answer Schema and capability validation

## Decision

Introduce Answer Schema between generated problems and input widgets. Use it to resolve structured input profiles and validate widget capability at runtime and in automated tests.

## Reason

Character reachability alone cannot detect structural mismatches such as a four-item ordering answer rendered by a three-slot control, or a relation answer such as `AB=CD` rendered by a single-segment control.

## Consequences

Legacy content remains compatible through inference. New content should declare `answerSchema` when the answer structure is ambiguous. Widget plugins must declare supported schema types and relevant limits.
