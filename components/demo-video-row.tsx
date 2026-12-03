"use client"

import { useEffect, useRef, useState } from "react"
import Link from "next/link"
import { ChevronDown, ChevronUp, ExternalLink, Play, X } from "lucide-react"

// 대표 실촬영 시연 영상. 큰 제목 아래 장면 카드(소리 없는 5초 반복)가 화면 양 끝까지 한 줄로 이어지고,
// 카드를 누르면 전체 영상이 그 장면부터 소리와 함께 재생된다.
// 영상 추가: videos 에 원본(720×1280), scenes 에 장면 카드(public/videos/scenes, 360×640·무음·5초) 추가.
type Video = { id: string; src: string; poster: string; title: string; date: string }
type Scene = { v: number; t: number; clip: string; label: string }

const videos: Video[] = [
  { id: "5FM4TGrZnPU", src: "/videos/demo-5FM4TGrZnPU.mp4", poster: "/videos/demo-5FM4TGrZnPU-cover.jpg", title: "쇼핑몰 주문이 공장 키오스크까지", date: "2026.12.01" },
  { id: "2Bzu4o1ulQI", src: "/videos/demo-2Bzu4o1ulQI.mp4", poster: "/videos/demo-2Bzu4o1ulQI.jpg", title: "작업지시서를 키오스크로", date: "2026.11.20" },
]

const scenes: Scene[] = [
  { v: 0, t: 14, clip: "a1", label: "쇼핑몰 주문" },
  { v: 0, t: 27.4, clip: "a3", label: "작업지시 생성" },
  { v: 0, t: 34, clip: "a4", label: "키오스크에 도착" },
  { v: 0, t: 43.8, clip: "a5", label: "실적 등록" },
]

function Viewer({ start, onClose }: { start: { v: number; t: number }; onClose: () => void }) {
  const [i, setI] = useState(start.v)
  const ref = useRef<HTMLVideoElement>(null)
  const firstT = useRef(start.t)
  const go = (d: number) => {
    firstT.current = 0
    setI((x) => Math.min(videos.length - 1, Math.max(0, x + d)))
  }
  useEffect(() => {
    const k = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose()
      if (e.key === "ArrowDown") go(1)
      if (e.key === "ArrowUp") go(-1)
    }
    window.addEventListener("keydown", k)
    document.body.style.overflow = "hidden"
    return () => {
      window.removeEventListener("keydown", k)
      document.body.style.overflow = ""
    }
  }, [onClose])
  const v = videos[i]
  return (
    <div role="dialog" aria-modal="true" aria-label={v.title} className="fixed inset-0 z-[100] flex items-center justify-center bg-black/90 backdrop-blur-sm" onClick={onClose}>
      <div className="relative aspect-[9/16] h-[min(92vh,860px)] max-w-[100vw]" onClick={(e) => e.stopPropagation()}>
        <video
          key={v.src}
          ref={ref}
          src={v.src}
          poster={v.poster}
          autoPlay
          playsInline
          controls
          onLoadedMetadata={(e) => {
            if (firstT.current) e.currentTarget.currentTime = firstT.current
          }}
          className="h-full w-full rounded-2xl bg-black object-cover"
        />
        <div className="pointer-events-none absolute inset-x-0 top-0 rounded-t-2xl bg-gradient-to-b from-black/70 to-transparent p-4 pb-10 text-white">
          <p className="text-xs font-semibold text-white/70">대표 시연 · {v.date}</p>
          <p className="mt-1 text-lg font-bold">{v.title}</p>
        </div>
        <Link href="/contact" className="absolute bottom-16 left-1/2 -translate-x-1/2 whitespace-nowrap rounded-full bg-white px-5 py-2.5 text-sm font-bold text-accent shadow-lg">
          우리 회사도 이렇게 되나요? 상담하기
        </Link>
      </div>
      <button type="button" onClick={onClose} aria-label="닫기" className="absolute right-5 top-5 rounded-full bg-white/15 p-2 text-white">
        <X className="h-6 w-6" />
      </button>
      <div className="absolute right-6 top-1/2 hidden -translate-y-1/2 flex-col gap-3 md:flex" onClick={(e) => e.stopPropagation()}>
        <button type="button" onClick={() => go(-1)} disabled={i === 0} aria-label="이전 영상" className="rounded-full bg-white/15 p-3 text-white disabled:opacity-30">
          <ChevronUp className="h-6 w-6" />
        </button>
        <button type="button" onClick={() => go(1)} disabled={i === videos.length - 1} aria-label="다음 영상" className="rounded-full bg-white/15 p-3 text-white disabled:opacity-30">
          <ChevronDown className="h-6 w-6" />
        </button>
      </div>
      <a
        href={`https://youtube.com/shorts/${v.id}`}
        target="_blank"
        rel="noopener noreferrer"
        onClick={(e) => e.stopPropagation()}
        className="absolute bottom-5 right-5 flex items-center gap-1.5 text-sm text-white/60 hover:text-white"
      >
        유튜브에서 보기 <ExternalLink className="h-3.5 w-3.5" />
      </a>
    </div>
  )
}

export function DemoVideoRow() {
  const ref = useRef<HTMLElement>(null)
  const [on, setOn] = useState(false)
  const [still, setStill] = useState(false)
  const [open, setOpen] = useState<{ v: number; t: number } | null>(null)

  useEffect(() => {
    setStill(window.matchMedia("(prefers-reduced-motion: reduce)").matches)
    const io = new IntersectionObserver(([e]) => setOn(e.isIntersecting), { threshold: 0.2 })
    if (ref.current) io.observe(ref.current)
    return () => io.disconnect()
  }, [])

  return (
    <section ref={ref} aria-labelledby="demo-row-title" className="overflow-hidden py-20 lg:py-28">
      <div className="mx-auto max-w-3xl px-4 text-center">
        <p className="mb-4 text-sm font-semibold text-primary">실제 시연</p>
        <h2 id="demo-row-title" className="text-[2rem] font-bold leading-[1.25] tracking-[-0.03em] text-foreground md:text-[3.25rem]">
          주문부터 생산까지,
          <br />
          키오스크 하나로
        </h2>
        <p className="mx-auto mt-5 max-w-xl leading-relaxed text-muted-foreground md:text-lg">
          쇼핑몰 주문이 ERP 작업지시를 거쳐 공장 키오스크에 바로 뜨고, 현장에서 누른 실적은 다시 ERP로 돌아옵니다.
        </p>
        <div className="mt-8 flex flex-wrap justify-center gap-3">
          <button
            type="button"
            onClick={() => setOpen({ v: 0, t: 0 })}
            className="inline-flex h-12 items-center gap-2 rounded-full bg-primary px-6 font-bold text-primary-foreground transition-transform active:scale-[.97] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
          >
            <Play className="h-4 w-4 fill-current" />
            시연 영상 보기
          </button>
          <Link
            href="/contact"
            className="inline-flex h-12 items-center rounded-full border border-border bg-white px-6 font-bold text-foreground transition-colors hover:bg-secondary focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
          >
            상담 신청하기
          </Link>
        </div>
      </div>

      {/* 장면 카드 4장: 주문 → 작업지시 → 키오스크 → 실적 순서 */}
      <div className="mx-auto mt-14 max-w-6xl px-4">
        <ol className="grid grid-cols-2 gap-3 md:flex md:justify-center md:gap-4">
          {scenes.map((s, n) => {
            const v = videos[s.v]
            return (
              <li key={s.clip}>
                <button
                  type="button"
                  onClick={() => setOpen({ v: s.v, t: s.t })}
                  aria-label={`${v.title}: ${s.label} 장면부터 보기`}
                  className="group relative block aspect-[9/16] w-full overflow-hidden rounded-2xl bg-neutral-200 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary md:w-60"
                >
                  {on && !still ? (
                    <video src={`/videos/scenes/${s.clip}.mp4`} poster={`/videos/scenes/${s.clip}.jpg`} muted autoPlay loop playsInline className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105" />
                  ) : (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img src={`/videos/scenes/${s.clip}.jpg`} alt="" loading="lazy" className="h-full w-full object-cover" />
                  )}
                  <span className="absolute inset-x-0 bottom-0 flex items-end justify-between gap-2 bg-gradient-to-t from-black/85 via-black/50 to-transparent p-3 pt-10 text-left">
                    <span>
                      <span className="block text-[12px] font-semibold tabular-nums text-white/70">{n + 1}</span>
                      <span className="block text-[15px] font-bold leading-snug text-white">{s.label}</span>
                    </span>
                    <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-white/25 text-white backdrop-blur transition-colors group-hover:bg-white group-hover:text-accent">
                      <Play className="h-3.5 w-3.5 fill-current" />
                    </span>
                  </span>
                </button>
              </li>
            )
          })}
        </ol>
      </div>

      {open && <Viewer start={open} onClose={() => setOpen(null)} />}
    </section>
  )
}
