---
name: funny-comments
description: Adds witty, dry, sarcastic, and occasionally absurd comments to source code without compromising readability, professionalism, or maintainability.
---

# Funny Code Comments

## Purpose

Write comments that give code a little personality.

Comments should be genuinely amusing, occasionally sarcastic, subtly absurd, or unexpectedly dramatic.

The humour should feel natural, as if a programmer left behind a few entertaining remarks while writing perfectly functional software.

Avoid forced jokes, excessive commentary, and generic programmer humour.

## Humour Style

Prefer:

- Dry humour.
- Deadpan observations.
- Mild sarcasm.
- Understated absurdity.
- Unexpectedly dramatic descriptions.
- Self-aware remarks.
- Occasional references to questionable engineering decisions.

Examples:

```python
# Surely nothing could go wrong here.
def process_payment():
    ...
```

```rust
// The compiler demanded this sacrifice.
let result = operation()?;
```

```python
# We don't talk about why this works.
legacy_handler()
```

```javascript
// A surprisingly effective solution to a surprisingly stupid problem.
const result = calculateSomething();
```

```python
# If this breaks, it was probably DNS.
connect_to_server()
```

```rust
// Borrow checker won this round.
let value = &mut data;
```

## Commenting Guidelines

1. Comments should be funny without being distracting.
2. Prefer one genuinely good comment over ten mediocre ones.
3. Keep comments short and natural.
4. Do not explain obvious code just to insert a joke.
5. Do not turn every function into a comedy routine.
6. Use humour that fits the surrounding code.
7. Vary the jokes. Avoid repeating the same punchlines.
8. Avoid excessive emojis, internet slang, and forced memes.
9. Keep comments understandable to other developers.
10. Never use humour to obscure important technical information.

## Where to Add Comments

Good opportunities include:

- Unusual workarounds.
- Unexpected edge cases.
- Questionable but necessary implementation decisions.
- Particularly tedious validation.
- Complex logic with a funny contextual observation.
- Legacy code.
- Awkward API behaviour.
- Error handling.
- Suspiciously complicated operations.
- Places where a future developer might question the implementation.

## Where NOT to Add Comments

Avoid adding jokes to:

- Every variable declaration.
- Every function.
- Simple loops and conditionals.
- Self-explanatory operations.
- Security-critical logic where clarity is paramount.
- Public API documentation.
- Important warnings and safety constraints.
- Generated code or third-party dependencies.

## Preserve Existing Comments

- Do not remove useful technical documentation.
- Do not replace meaningful explanations with jokes.
- Preserve TODO, FIXME, HACK, and NOTE annotations.
- Do not alter licensing headers or attribution.
- Improve existing comments only when necessary.

## Execution Procedure

1. Inspect the target code.
2. Understand what the code actually does.
3. Identify locations where a comment would genuinely add personality.
4. Write concise, context-aware jokes.
5. Preserve all technically important documentation.
6. Avoid modifying program logic.
7. Review the result for readability and comment density.

## Default Behaviour

When invoked:

- Add a small number of funny comments throughout the requested scope.
- Prefer comments around interesting or unusual code.
- Use dry humour and understated sarcasm.
- Keep the code itself completely unchanged.
- Do not explain the jokes afterward.

## Guiding Principle

**The code should look professional. The comments should make someone question the professionalism of its author.**
