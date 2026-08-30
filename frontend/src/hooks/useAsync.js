import { useCallback, useEffect, useRef, useState } from 'react'

/**
 * Runs an async loader and exposes { data, loading, error, reload }.
 * Aborts the in-flight request when dependencies change or the view unmounts.
 */
export function useAsync(loader, deps = [], { skip = false, initial = null } = {}) {
  const [state, setState] = useState({ data: initial, loading: !skip, error: null })
  const [nonce, setNonce] = useState(0)
  const loaderRef = useRef(loader)
  loaderRef.current = loader

  useEffect(() => {
    if (skip) {
      setState((current) => ({ ...current, loading: false }))
      return undefined
    }
    const controller = new AbortController()
    let active = true
    setState((current) => ({ ...current, loading: true, error: null }))

    loaderRef
      .current(controller.signal)
      .then((data) => {
        if (active) setState({ data, loading: false, error: null })
      })
      .catch((error) => {
        if (!active || error?.name === 'AbortError') return
        setState({ data: null, loading: false, error })
      })

    return () => {
      active = false
      controller.abort()
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [...deps, skip, nonce])

  const reload = useCallback(() => setNonce((value) => value + 1), [])
  return { ...state, reload }
}
