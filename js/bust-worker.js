// Builds the bust off the main thread, so the intro keeps its frame rate while the dots are computed.
import { buildBust } from './bust-model.js'

self.onmessage = ({ data }) => {
  const b = buildBust(data.count, 7, f => self.postMessage({ progress: f }))
  self.postMessage({ bust: b }, [b.pos.buffer, b.nor.buffer, b.shade.buffer, b.part.buffer, b.rand.buffer])
}
