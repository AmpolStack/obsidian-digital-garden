---
status: seed
tags:
  - stack/frontend
  - type/concept
created: 2026-01-11
updated: 2026-04-06
---

Similar a la sentencia [[@If]] , aporta `cases` y la sentencia `default`, ejemplo:
```ts
@switch (userPermissions) {
  @case ('admin') {
    <app-admin-dashboard />
  }
  @case ('reviewer') {
    <app-reviewer-dashboard />
  }
  @case ('editor') {
    <app-editor-dashboard />
  }
  @default {
    <app-viewer-dashboard />
  }
}
```
