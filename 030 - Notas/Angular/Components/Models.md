---
status: seed
tags:
  - stack/frontend
  - type/concept
created: 2025-05-18
updated: 2026-04-06
---

Un model es una azúcar sintáctica entre [[Inputs]] y [[Outputs]] de manera bi-directional entre componentes.

```ts
@Component({ /* ... */})
export class CustomSlider {
  // Define a model input named "value".
  value = model(0);
  increment() {
    // Update the model input with a new value, propagating the value to any bindings.
    this.value.update(oldValue => oldValue + 10);
  }
}
@Component({
  /* ... */
  // Using the two-way binding syntax means that any changes to the slider's
  // value automatically propagate back to the `volume` signal.
  // Note that this binding uses the signal *instance*, not the signal value.
  template: `<custom-slider [(value)]="volume" />`,
})
export class MediaControls {
  // Create a writable signal for the `volume` local state.
  volume = signal(0);
}
```

Este ejemplo enlaza la variable `volume` y `value` de componentes diferentes.

> Puesto a que sigue siendo una implementación de ***signal*** tiene las mismas capacidades para participar en ***computes*** y ***effects***.

