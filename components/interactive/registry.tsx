import type { ReactElement } from "react"
import { Counter } from "./counter"

// Interactive components a post can place from its .qmd with
//   <div data-component="counter" data-per-second="17.16"></div>
// Every other data-* attribute is passed as a string prop, with its name
// camelCased: data-per-second becomes perSecond.
const components: Record<string, (props: Record<string, string>) => ReactElement> = {
  counter: (props) => <Counter perSecond={props.perSecond} />,
}

export function renderInteractiveComponent(
  name: string,
  attributes: Record<string, unknown>
) {
  const render = components[name]
  if (!render) {
    throw new Error(
      `Unknown data-component "${name}". Known components: ${Object.keys(components).join(", ")}`
    )
  }
  return render(dataAttributesToProps(attributes))
}

function dataAttributesToProps(attributes: Record<string, unknown>) {
  return Object.fromEntries(
    Object.entries(attributes)
      .filter(([key]) => key.startsWith("data-") && key !== "data-component")
      .map(([key, value]) => [
        key.slice(5).replace(/-(\w)/g, (_, c: string) => c.toUpperCase()),
        String(value),
      ])
  )
}
