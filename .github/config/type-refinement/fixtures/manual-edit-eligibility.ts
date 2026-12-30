type Equal<A, B> = (<T>() => T extends A ? 1 : 2) extends (<T>() => T extends B ? 1 : 2) ? true : false
type Assert<T extends true> = T

namespace Annotation {
  function safe() {
    let annotated: number = 1
    let inferred = 1
    type Same = Assert<Equal<typeof annotated, typeof inferred>>
    annotated = 2
    inferred = 2
  }
  function controlledValue(): any { return 1 }
  function manual() {
    let annotated: number = controlledValue()
    let inferred = controlledValue()
    type Original = Assert<Equal<typeof annotated, number>>
    type Changed = Assert<Equal<typeof inferred, any>>
  }
}

namespace Catch {
  function safe(run: () => void) {
    try { run() } catch (original: any) { throw original }
    try { run() } catch (replacement: unknown) { throw replacement }
  }
  function manual(run: () => void) {
    try { run() } catch (original: any) { return original.message }
    try { run() } catch (replacement: unknown) {
      // Expected diagnostic: The existing body needs new narrowing.
      return replacement.message
    }
  }
}

namespace ExpandOmit {
  type Shape = { secret: number; published: boolean }
  type Expanded<T> = Pick<T, Exclude<keyof T, 'secret'>>
  type Canonical<T> = Omit<T, 'secret'>
  type Same = Assert<Equal<Expanded<Shape>, Canonical<Shape>>>
  export namespace Shadowed {
    type Pick<T, K extends keyof T> = { wrapped: { [P in K]: T[P] } }
    type Expanded<T> = Pick<T, Exclude<keyof T, 'secret'>>
    const original: Expanded<Shape> = { wrapped: { published: true } }
    // Expected diagnostic: The original referred to a different Pick.
    const replacement: Canonical<Shape> = original
  }
}

namespace Conditional {
  type Distributive<T> = T extends string ? true : false
  type Whole<T> = [T] extends [string] ? true : false
  type MixedOriginal = Assert<Equal<Distributive<string | number>, boolean>>
  type MixedChanged = Assert<Equal<Whole<string | number>, false>>
  type NeverOriginal = Assert<Equal<Distributive<never>, never>>
  type NeverChanged = Assert<Equal<Whole<never>, true>>
  type DistributiveBoolean<T> = T extends true ? true : false
  type WholeBoolean<T> = [T] extends [true] ? true : false
  type BooleanOriginal = Assert<Equal<DistributiveBoolean<boolean>, boolean>>
  type BooleanChanged = Assert<Equal<WholeBoolean<boolean>, false>>
}

namespace Wrapper {
  const value = 'name'
  const original: String = value
  const replacement: string = value
  const wrapper = new globalThis.String(value)
  const constructorOriginal: String = wrapper
  // Expected diagnostic: A wrapper instance is incompatible with primitive string.
  const constructorReplacement: string = wrapper
  export namespace Shadowed {
    interface String { domain: string }
    const original: String = { domain: value }
    // Expected diagnostic: The original referred to a different String.
    const replacement: string = original
  }
}

namespace Alias {
  type Original = { timeoutMs: number }
  interface Replacement { timeoutMs: number }
  const original: Original = { timeoutMs: 50 }
  const replacement: Replacement = original
  const originalUsingIndexSignature: Record<string, unknown> = original
  // Expected diagnostic: The interface lacks the inferred index signature.
  const replacementUsingIndexSignature: Record<string, unknown> = replacement
}

export {}
