import { ref, onUnmounted } from 'vue'

export function useBarcodeScanner() {
  const videoRef = ref<HTMLVideoElement | null>(null)
  const scanning = ref(false)
  const error = ref<string | null>(null)

  let stream: MediaStream | null = null
  let frameId: number | null = null
  let zxingReader: any = null
  let detected = false
  let restoreWarn: (() => void) | null = null

  async function startScanning(onDetected: (barcode: string) => void) {
    error.value = null
    detected = false

    try {
      stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: 'environment' },
      })
    } catch {
      error.value = 'Camera access denied'
      return
    }

    if (!videoRef.value) {
      stream.getTracks().forEach((t) => t.stop())
      stream = null
      return
    }

    videoRef.value.srcObject = stream
    if (videoRef.value.paused) await videoRef.value.play()
    scanning.value = true

    if ('BarcodeDetector' in window) {
      const detector = new (window as any).BarcodeDetector({
        formats: ['ean_13', 'ean_8', 'upc_a', 'upc_e', 'code_128', 'code_39', 'qr_code'],
      })

      async function poll() {
        if (detected || !scanning.value || !videoRef.value) return
        try {
          const barcodes = await detector.detect(videoRef.value)
          if (barcodes.length > 0 && !detected) {
            detected = true
            onDetected(barcodes[0].rawValue)
            return
          }
        } catch {}
        frameId = requestAnimationFrame(poll)
      }
      poll()
    } else {
      const { BrowserMultiFormatReader } = await import('@zxing/library')
      zxingReader = new BrowserMultiFormatReader()

      const saved = console.warn
      restoreWarn = () => {
        console.warn = saved
        restoreWarn = null
      }
      console.warn = (...args: unknown[]) => {
        if (typeof args[0] === 'string' && args[0].startsWith('MultiFormatReader:')) return
        saved(...args)
      }

      zxingReader.decodeFromStream(stream, videoRef.value, (result: any) => {
        if (result && !detected) {
          detected = true
          restoreWarn?.()
          onDetected(result.getText())
        }
      })
    }
  }

  function stopScanning() {
    scanning.value = false
    restoreWarn?.()

    if (frameId !== null) {
      cancelAnimationFrame(frameId)
      frameId = null
    }
    if (zxingReader) {
      zxingReader.reset()
      zxingReader = null
    }
    if (stream) {
      stream.getTracks().forEach((t) => t.stop())
      stream = null
    }
    if (videoRef.value) {
      videoRef.value.srcObject = null
    }
  }

  onUnmounted(stopScanning)

  return { videoRef, scanning, error, startScanning, stopScanning }
}
