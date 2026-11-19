import { useEffect } from 'react'
import { capiRegionAllowed } from '@/lib/meta-pixel'
import { loadOpenAiPixel } from '@/lib/openai-pixel'

export function OpenAiPixel() {
  useEffect(() => {
    void capiRegionAllowed().then(allowed => { if (allowed) loadOpenAiPixel() })
  }, [])
  return null
}
