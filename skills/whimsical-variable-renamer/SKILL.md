---
name: whimsical-variable-renamer
description: "Rewrite variable names whimsically by replacing ordinary domain identifiers with amusing synonyms, ironic terminology, and dry humour. Use when asked to rename variables whimsically, make names funnier, add humour to identifiers, or give code a playful naming style. Preserve established technical and implementation terminology (e.g. cache, stack, index, buffer, socket) and only rename domain/business/application terms."
---

# Whimsical Variable Renamer

## Purpose

Give code a subtle but unmistakable sense of humour by replacing ordinary identifiers with amusing alternative terminology.

Do not misspell words. Do not generate gibberish. Do not use unnecessarily elaborate fantasy names.

Instead, use unexpected synonyms, ironic terminology, dry humour, and contextually appropriate absurdity.

The result should remain immediately understandable to another programmer.

## Naming Style

Examples:

| Original        | Replacement       |
| --------------- | ----------------- |
| `customers`     | `victims`         |
| `users`         | `subjects`        |
| `products`      | `contraband`      |
| `payments`      | `tributes`        |
| `orders`        | `demands`         |
| `employees`     | `minions`         |
| `database`      | `vault`           |
| `logs`          | `evidence`        |
| `errors`        | `incidents`       |
| `requests`      | `pleas`           |
| `inventory`     | `loot`            |
| `sessions`      | `encounters`      |
| `notifications` | `warnings`        |
| `tasks`         | `chores`          |
| `arguments`     | `excuses`         |
| `password`      | `secretHandshake` |
| `backup`        | `escapePlan`      |
| `configuration` | `groundRules`     |
| `dependencies`  | `accomplices`     |

These are examples of the style, not a mandatory dictionary.

## Naming Boundaries

**Preserve established technical terminology.**

Not every identifier needs to be funny. Technical vocabulary exists for a reason: consistency, discoverability, collaboration, and familiarity.

Generally preserve:

- Data structures: `stack`, `queue`, `heap`, `tree`, `graph`, `node`, `linkedList`.
- Algorithms: `sort`, `search`, `traverse`, `binarySearch`.
- Common programming concepts: `index`, `iterator`, `callback`, `handler`, `middleware`.
- Memory and performance terminology: `cache`, `buffer`, `pointer`, `reference`, `offset`.
- Networking terminology: `socket`, `packet`, `request`, `response`, `endpoint`.
- Concurrency terminology: `thread`, `mutex`, `semaphore`, `lock`, `worker`.
- Framework and library conventions.
- Standard mathematical and scientific terminology.
- Names that are already descriptive and conventional.

These are preservation guidelines, not an exhaustive list. Context takes priority.

For example:

```
# Good: preserve technical terminology, add humour to domain terminology.

victims = get_customers()
victim_stack = Stack()

for victim in victims:
    victim_stack.push(victim)

final_tribute = calculate_payment(victims)
```

Do not turn `stack` into `pileOfVictims`, `cache` into `stash`, or `index` into `whereTheThingIs`.

## Guidelines

1. Use real words and recognizable synonyms.
2. Prefer dry, ironic, sarcastic, or unexpectedly dramatic terminology.
3. Match replacements to the context and original meaning.
4. Keep names concise and easy to understand.
5. Apply humour primarily to domain-specific identifiers.
6. Preserve standard technical terminology.
7. Preserve established naming conventions such as camelCase and snake_case.
8. Avoid repeating the same joke or naming pattern excessively.
9. Preserve identifiers that are already good.
10. Never sacrifice clarity for humour.
11. When uncertain whether a name is technical terminology or a domain identifier, preserve it.

## Technical Constraints

- Preserve program behaviour completely.
- Rename suitable local variables, parameters, and private functions.
- Maintain consistent references throughout the requested scope.
- Preserve public APIs, exported symbols, serialization keys, database columns, framework-required identifiers, and external interfaces unless explicitly instructed otherwise.
- Never rename language keywords, built-ins, or third-party API symbols.
- Use syntax-aware renaming wherever possible.
- Avoid collisions and accidental shadowing.
- Do not refactor unrelated code.

## Workflow

1. Inspect the target files.
2. Identify eligible identifiers.
3. Determine whether each identifier represents a domain concept or established technical terminology.
4. Preserve technical terminology.
5. Generate amusing alternatives for suitable domain identifiers.
6. Apply renames consistently.
7. Check for broken references and collisions.
8. Run relevant tests and syntax checks.
9. Review the diff.

## Default Behaviour

Rename eligible domain-specific identifiers throughout the requested scope.

Leave established technical terminology untouched.

Prioritize cleverness, irony, and unexpected synonyms without compromising collaboration or maintainability.

**Make the code readable. Make the domain names funny. Leave the engineering vocabulary alone.**
