import { useCallback, useRef, useState } from "react"
import type { ExportSettings } from "@/store/conversationStore"
import { toast } from "@/store/toastStore"
import { buildScreenshotStamp, exportNodeToImage } from "@/utils/export"

// Each frame re-renders the DOM through html-to-image, so this is a conservative, steady pace
// rather than a true screen-capture frame rate.
const FRAME_INTERVAL_MS = 150
const RECORD_FPS = Math.round(1000 / FRAME_INTERVAL_MS)

// Prefer MP4 (H.264) wherever the browser can encode it; only Firefox still can't as of writing.
const CANDIDATE_MIME_TYPES = [
  "video/mp4;codecs=avc1",
  "video/mp4",
  "video/webm;codecs=vp9",
  "video/webm;codecs=vp8",
  "video/webm",
]

const pickMimeType = () => CANDIDATE_MIME_TYPES.find((type) => MediaRecorder.isTypeSupported(type)) ?? ""

const extensionForMimeType = (mimeType: string) => (mimeType.startsWith("video/mp4") ? "mp4" : "webm")

const loadImage = (src: string) =>
  new Promise<HTMLImageElement>((resolve, reject) => {
    const image = new Image()
    image.onload = () => resolve(image)
    image.onerror = () => reject(new Error("Could not decode a recorded frame"))
    image.src = src
  })

export interface ScreenRecorder {
  isSupported: boolean
  isRecording: boolean
  start: (node: HTMLElement, width: number, height: number) => void
  stop: () => void
}

// Records only the phone screen itself (not the whole page) by repeatedly re-rendering the given
// node to an off-screen canvas and feeding that canvas into MediaRecorder — no OS picker needed.
export const useScreenRecorder = (): ScreenRecorder => {
  const [isRecording, setIsRecording] = useState(false)
  const recorderRef = useRef<MediaRecorder | null>(null)
  const activeRef = useRef(false)

  const isSupported =
    typeof document !== "undefined" &&
    typeof HTMLCanvasElement.prototype.captureStream === "function" &&
    typeof MediaRecorder !== "undefined"

  const stop = useCallback(() => {
    activeRef.current = false
    const recorder = recorderRef.current
    if (recorder && recorder.state !== "inactive") recorder.stop()
  }, [])

  const start = useCallback(
    (node: HTMLElement, width: number, height: number) => {
      if (!isSupported) {
        toast("Recording isn't supported in this browser.", "error")
        return
      }
      if (recorderRef.current || !width || !height) return

      const canvas = document.createElement("canvas")
      canvas.width = width
      canvas.height = height
      const ctx = canvas.getContext("2d")
      if (!ctx) {
        toast("Could not start recording.", "error")
        return
      }

      const mimeType = pickMimeType()
      const stream = canvas.captureStream(RECORD_FPS)
      const recorder = new MediaRecorder(stream, mimeType ? { mimeType } : undefined)
      const chunks: Blob[] = []
      recorderRef.current = recorder
      activeRef.current = true

      recorder.ondataavailable = (event) => {
        if (event.data.size > 0) chunks.push(event.data)
      }
      recorder.onstop = () => {
        stream.getTracks().forEach((track) => track.stop())
        recorderRef.current = null
        setIsRecording(false)
        if (!chunks.length) return
        const extension = extensionForMimeType(mimeType)
        const blob = new Blob(chunks, { type: mimeType || "video/webm" })
        const url = URL.createObjectURL(blob)
        const link = document.createElement("a")
        link.href = url
        link.download = `recording-${buildScreenshotStamp()}.${extension}`
        link.click()
        window.setTimeout(() => URL.revokeObjectURL(url), 10_000)
        toast(
          extension === "mp4"
            ? "Recording saved."
            : "Recording saved as WebM — this browser can't encode MP4 video.",
        )
      }

      const frameSettings: ExportSettings = {
        presetId: "recording",
        width,
        height,
        scale: 1,
        format: "jpeg",
        quality: 0.85,
        captureMode: "viewport",
      }

      const captureFrame = async () => {
        if (!activeRef.current) return
        const started = performance.now()
        try {
          const dataUrl = await exportNodeToImage(node, frameSettings)
          if (!activeRef.current) return
          const image = await loadImage(dataUrl)
          ctx.clearRect(0, 0, width, height)
          ctx.drawImage(image, 0, 0, width, height)
        } catch {
          // Skip a bad frame rather than aborting the whole recording.
        }
        if (!activeRef.current) return
        const elapsed = performance.now() - started
        window.setTimeout(() => void captureFrame(), Math.max(0, FRAME_INTERVAL_MS - elapsed))
      }

      recorder.start()
      setIsRecording(true)
      void captureFrame()
    },
    [isSupported],
  )

  return { isSupported, isRecording, start, stop }
}
