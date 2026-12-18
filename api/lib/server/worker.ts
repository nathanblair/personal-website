export type Worker = typeof import("../worker/index.ts")["default"]

let graph: Bun.ModuleGraph | undefined

// Loads a built Worker in a new module graph, then drops the previous graph
export async function load(bundle: Blob | string): Promise<Worker> {
  const next = new Bun.ModuleGraph()
  const url = URL.createObjectURL(new Blob([bundle], { type: "text/javascript" }))

  let loaded: { default: Worker }
  try {
    loaded = await next.import(url)
  } catch (error) {
    // A Worker that fails to load drops its own graph, and the previous Worker keeps running
    next.dispose()
    throw error
  } finally {
    URL.revokeObjectURL(url)
  }

  graph?.dispose()
  graph = next
  return loaded.default
}
