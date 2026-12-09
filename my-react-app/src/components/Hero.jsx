import React, { useEffect, useLayoutEffect, useRef } from "react";
import { ArrowDown, ArrowUpRight, Terminal } from "lucide-react";
import gsap from "gsap";
import "./hero.css";

const STACK_TAGS = ["REACT", "NODE.JS", "DOCKER", "REDIS", "AWS"];

const SECTION_TICKS = [
  { id: "hero", label: "01" },
  { id: "about", label: "02" },
  { id: "experience", label: "03" },
  { id: "projects", label: "04" },
  { id: "skills", label: "05" },
  { id: "contact", label: "06" },
];

const Hero = ({ loaderComplete }) => {
  const containerRef = useRef(null);
  const canvasRef = useRef(null);
  const textLayerRef = useRef(null);
  const textLine1Ref = useRef(null);
  const textLine2Ref = useRef(null);
  const portraitWrapRef = useRef(null);
  const portraitLayerRef = useRef(null);
  const planesLayerRef = useRef(null);
  const leftCopyRef = useRef(null);
  const bottomBarRef = useRef(null);

  // Subtle monochromatic ambient particle field
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let frameId = 0;
    let width = 0;
    let height = 0;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);

    const particles = Array.from({ length: 44 }, (_, idx) => ({
      x: Math.random(),
      y: Math.random(),
      vx: (Math.random() - 0.5) * 0.00018,
      vy: (Math.random() - 0.5) * 0.00018 - 0.00005,
      r: idx % 5 === 0 ? 1.4 : 0.85,
      a: 0.08 + Math.random() * 0.22,
    }));

    const resize = () => {
      const rect = canvas.parentElement.getBoundingClientRect();
      width = rect.width;
      height = rect.height;
      canvas.width = Math.max(1, Math.floor(width * dpr));
      canvas.height = Math.max(1, Math.floor(height * dpr));
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    const draw = () => {
      ctx.clearRect(0, 0, width, height);
      for (const p of particles) {
        if (!reduced) {
          p.x += p.vx;
          p.y += p.vy;
          if (p.x < 0) p.x = 1;
          if (p.x > 1) p.x = 0;
          if (p.y < 0) p.y = 1;
          if (p.y > 1) p.y = 0;
        }
        const px = p.x * width;
        const py = p.y * height;
        ctx.fillStyle = `rgba(255, 255, 255, ${p.a})`;
        ctx.beginPath();
        ctx.arc(px, py, p.r, 0, Math.PI * 2);
        ctx.fill();
      }
      if (!reduced) {
        frameId = requestAnimationFrame(draw);
      }
    };

    resize();
    draw();
    window.addEventListener("resize", resize);
    return () => {
      cancelAnimationFrame(frameId);
      window.removeEventListener("resize", resize);
    };
  }, []);

  // Entrance timeline + layered pointer parallax
  useLayoutEffect(() => {
    const media = gsap.matchMedia();
    const cleanups = [];

    const ctx = gsap.context(() => {
      const lines = [textLine1Ref.current, textLine2Ref.current];
      const portrait = portraitWrapRef.current;
      const planes = planesLayerRef.current?.querySelectorAll(".hero-plane-item") || [];
      const leftCopy = leftCopyRef.current;
      const bottomBar = bottomBarRef.current;

      media.add(
        {
          motion: "(prefers-reduced-motion: no-preference)",
          reduced: "(prefers-reduced-motion: reduce)",
          fine: "(pointer: fine) and (prefers-reduced-motion: no-preference)",
        },
        ({ conditions }) => {
          if (conditions.reduced) {
            gsap.set([lines, portrait, planes, leftCopy, bottomBar], {
              opacity: 1,
              clearProps: "transform,clipPath",
            });
            return;
          }

          gsap.set(lines, { yPercent: 112, opacity: 0 });
          gsap.set(portrait, {
            y: 42,
            scale: 1.05,
            opacity: 0,
            clipPath: "inset(0 0 100% 0)",
          });
          gsap.set(planes, { opacity: 0, y: 22, scale: 0.94 });
          gsap.set([leftCopy, bottomBar], { opacity: 0, y: 18 });

          if (!loaderComplete) return;

          const tl = gsap.timeline({ defaults: { ease: "power4.out" } });
          tl.fromTo(
            lines[0],
            { xPercent: -2.5, rotation: 1 },
            { xPercent: 0, rotation: 0, yPercent: 0, opacity: 1, duration: 1.3 },
            0.08
          )
            .fromTo(
              lines[1],
              { xPercent: 2.5, rotation: -0.8 },
              { xPercent: 0, rotation: 0, yPercent: 0, opacity: 1, duration: 1.4 },
              0.2
            )
            .to(
              portrait,
              {
                y: 0,
                scale: 1,
                opacity: 1,
                clipPath: "inset(0 0 0% 0)",
                duration: 1.45,
                ease: "power3.inOut",
              },
              0.14
            )
            .to(leftCopy, { opacity: 1, y: 0, duration: 0.9 }, 0.5)
            .to(
              planes,
              { opacity: 1, y: 0, scale: 1, duration: 0.95, stagger: 0.1 },
              0.58
            )
            .to(bottomBar, { opacity: 1, y: 0, duration: 0.8 }, 0.82)
            .set([...lines, leftCopy, bottomBar], { clearProps: "transform,opacity" })
            .set(portrait, { clearProps: "opacity,clipPath" });

          // Multi-plane pointer parallax on desktop
          if (conditions.fine && containerRef.current) {
            const stage = containerRef.current;
            const textX = gsap.quickTo(textLayerRef.current, "x", { duration: 1.1, ease: "power3.out" });
            const textY = gsap.quickTo(textLayerRef.current, "y", { duration: 1.1, ease: "power3.out" });
            const portX = gsap.quickTo(portraitLayerRef.current, "x", { duration: 0.9, ease: "power3.out" });
            const portY = gsap.quickTo(portraitLayerRef.current, "y", { duration: 0.9, ease: "power3.out" });
            const planeX = gsap.quickTo(planesLayerRef.current, "x", { duration: 0.75, ease: "power3.out" });
            const planeY = gsap.quickTo(planesLayerRef.current, "y", { duration: 0.75, ease: "power3.out" });

            const onMove = (e) => {
              const rect = stage.getBoundingClientRect();
              const nx = (e.clientX - rect.left) / rect.width - 0.5;
              const ny = (e.clientY - rect.top) / rect.height - 0.5;
              textX(nx * -16);
              textY(ny * -8);
              portX(nx * 10);
              portY(ny * 5);
              planeX(nx * 24);
              planeY(ny * 14);
            };

            const onLeave = () => {
              textX(0);
              textY(0);
              portX(0);
              portY(0);
              planeX(0);
              planeY(0);
            };

            stage.addEventListener("pointermove", onMove);
            stage.addEventListener("pointerleave", onLeave);
            cleanups.push(() => {
              stage.removeEventListener("pointermove", onMove);
              stage.removeEventListener("pointerleave", onLeave);
            });
          }
        }
      );
    }, containerRef);

    return () => {
      cleanups.forEach((fn) => fn());
      media.revert();
      ctx.revert();
    };
  }, [loaderComplete]);

  const scrollToSection = (id) => {
    const el = document.getElementById(id);
    if (!el) return;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    window.scrollTo({
      top: Math.max(0, el.getBoundingClientRect().top + window.scrollY - 80),
      behavior: reduced ? "instant" : "smooth",
    });
  };

  return (
    <section
      ref={containerRef}
      id="hero"
      className="relative min-h-[100svh] md:h-[100svh] w-full pt-20 md:pt-22 px-5 sm:px-8 md:px-12 flex flex-col justify-end bg-[#000000] text-white overflow-hidden select-none"
      aria-label="Kiran Rathod — Software Developer Portfolio Hero"
    >
      {/* Atmosphere Layer: Technical grid + ambient particles + monochrome rim spotlight */}
      <div className="absolute inset-0 hero-grid-mask pointer-events-none" aria-hidden="true" />
      <canvas
        ref={canvasRef}
        className="absolute inset-0 w-full h-full pointer-events-none opacity-80"
        aria-hidden="true"
      />
      <div
        className="absolute top-[6%] left-1/2 md:left-[52%] -translate-x-1/2 w-[min(85vw,820px)] h-[min(85vh,780px)] rounded-full pointer-events-none"
        style={{
          background:
            "radial-gradient(circle at 50% 42%, rgba(255,255,255,0.095) 0%, rgba(255,255,255,0.025) 38%, rgba(0,0,0,0) 70%)",
        }}
        aria-hidden="true"
      />

      {/* Main Full-Height Composition Stage */}
      <div className="relative w-full max-w-[1520px] mx-auto flex-1 flex flex-col justify-between md:justify-end">
        {/* Layer 4 (Top on Mobile, Upper-Left on Desktop): Editorial Narrative & Mobile CTA */}
        <div
          ref={leftCopyRef}
          className="relative md:absolute md:left-0 md:top-[12%] lg:top-[14%] z-30 w-full md:max-w-[230px] lg:max-w-[245px] xl:max-w-[275px] pt-2 md:pt-0 space-y-2.5 md:space-y-3 pointer-events-auto will-change-transform"
        >
          {/* Minimal monochrome stack pills */}
          <div className="flex flex-wrap items-center gap-1.5">
            {STACK_TAGS.map((tag) => (
              <span
                key={tag}
                className="px-2 py-0.5 rounded-[3px] bg-[#111111] border border-white/12 font-mono text-[8.5px] md:text-[9px] tracking-[0.14em] text-zinc-400"
              >
                {tag}
              </span>
            ))}
          </div>

          <h2 className="text-[19px] sm:text-2xl md:text-xl lg:text-2xl font-medium tracking-tight text-white leading-[1.18]">
            Architecting interfaces, APIs &amp; resilient cloud systems.
          </h2>

          {/* Mobile: Subcopy left + CTA right (mirrors mobile reference) */}
          <div className="flex items-center justify-between gap-3 md:block">
            <p className="text-[12px] sm:text-[13px] text-zinc-400 font-light leading-snug md:leading-relaxed max-w-[62%] md:max-w-none">
              Kiran Rathod — Full-Stack &amp; DevOps Engineer crafting high-throughput software.
            </p>

            <button
              type="button"
              onClick={() => scrollToSection("projects")}
              data-cursor="explore"
              className="md:hidden shrink-0 px-3.5 py-2 rounded-[4px] bg-[#141416] border border-white/20 text-white font-mono text-[10px] uppercase tracking-[0.12em] hover:bg-white hover:text-black transition-colors flex items-center gap-1.5 cursor-pointer"
            >
              <span>Work</span>
              <ArrowUpRight size={13} aria-hidden="true" />
            </button>
          </div>

          <div className="flex md:hidden items-center justify-between pt-0.5 text-[9.5px] font-mono text-zinc-500 uppercase tracking-[0.14em]">
            <span className="flex items-center gap-1.5">
              <span className="w-1.5 h-1.5 rounded-full bg-white animate-pulse" aria-hidden="true" />
              Pune, IN · Scroll
            </span>
            <button
              type="button"
              onClick={() => scrollToSection("contact")}
              className="text-zinc-300 underline underline-offset-4 hover:text-white cursor-pointer"
            >
              Contact ↗
            </button>
          </div>
        </div>

        {/* Visual Portrait + Typography + Orbiting Planes Stage */}
        <div className="relative flex-1 md:static flex items-end justify-center min-h-[54svh] md:min-h-0">
          {/* Layer 1 (z-30 on mobile over chest fade, z-10 on desktop behind portrait) */}
          <div
            ref={textLayerRef}
            className="absolute inset-x-0 bottom-[3.5%] sm:bottom-[5%] md:bottom-[12%] flex flex-col items-center justify-end text-center z-30 md:z-10 pointer-events-none leading-[0.82] px-1 md:px-2 will-change-transform"
            aria-hidden="true"
          >
            <div className="w-full flex justify-center py-0.5 overflow-hidden">
              <span
                ref={textLine1Ref}
                className="text-[10.4vw] sm:text-[11vw] md:text-[11.6vw] lg:text-[11.5vw] font-black uppercase tracking-tight text-white whitespace-nowrap drop-shadow-[0_12px_35px_rgba(0,0,0,0.9)] will-change-transform"
                style={{ fontFamily: "'Bebas Neue', 'Anton', sans-serif" }}
              >
                YES, I AM A
              </span>
            </div>

            <div className="w-full flex justify-center py-0.5 overflow-hidden">
              <span
                ref={textLine2Ref}
                className="text-[10.4vw] sm:text-[11vw] md:text-[11.6vw] lg:text-[11.5vw] font-black uppercase tracking-tight text-white whitespace-nowrap drop-shadow-[0_12px_35px_rgba(0,0,0,0.9)] will-change-transform"
                style={{ fontFamily: "'Bebas Neue', 'Anton', sans-serif" }}
              >
                SOFTWARE <span className="text-zinc-400">DEVELOPER</span>
                <span className="text-white">.</span>
              </span>
            </div>
          </div>

          {/* Accessible Primary Heading */}
          <h1 className="sr-only">
            Kiran Rathod — Software Developer, Full-Stack &amp; DevOps Engineer
          </h1>

          {/* Layer 2 (z-20): Large Full-Height Portrait IN FRONT of typography, anchored to bottom */}
          <div
            ref={portraitLayerRef}
            className="relative md:absolute md:inset-x-0 md:bottom-0 z-20 mx-auto md:translate-x-[3%] lg:translate-x-[4%] flex items-end justify-center pointer-events-none will-change-transform"
          >
            <div
              ref={portraitWrapRef}
              className="relative h-[64svh] sm:h-[70svh] md:h-[85svh] lg:h-[91svh] xl:h-[93svh] aspect-[3/4] max-w-[96vw] flex items-end justify-center will-change-transform"
            >
              <img
                src="/kiran_hero_cinematic.png?v=2"
                alt="Kiran Rathod — Software Developer monochrome studio portrait"
                className="w-full h-full object-contain object-bottom scale-[1.07] origin-bottom contrast-[1.12] brightness-[0.96] drop-shadow-[0_24px_65px_rgba(0,0,0,0.95)]"
              />
              {/* Subtle stippled halftone + black gradient blend into #000000 */}
              <div className="absolute bottom-0 left-0 right-0 h-[34%] hero-halftone-fade pointer-events-none" />
              <div className="absolute bottom-0 left-0 right-0 h-28 md:h-32 bg-gradient-to-t from-[#000000] via-[#000000]/80 to-transparent pointer-events-none" />
            </div>
          </div>

          {/* Layer 3 (z-30): Floating Monochrome Technical Planes orbiting closely around portrait */}
          <div
            ref={planesLayerRef}
            className="absolute inset-0 z-30 pointer-events-none hero-plane-stage will-change-transform"
            aria-hidden="true"
          >
            {/* Plane 1: Upper-left flank clear of face/eyes (Visible Mobile + Desktop) */}
            <div className="hero-plane-item absolute left-[0%] sm:left-[6%] md:left-[16%] lg:left-[28%] xl:left-[27%] top-[4%] sm:top-[8%] lg:top-[20%] w-[108px] sm:w-[144px] lg:w-[180px] xl:w-[205px]">
              <div className="hero-tech-plane hero-float-a rounded-[5px] p-2 lg:p-2.5 relative overflow-hidden">
                <div className="absolute inset-0 hero-tech-plane-grid opacity-55" />
                <div className="relative z-10 space-y-1 lg:space-y-1.5">
                  <div className="flex items-center justify-between text-[7px] sm:text-[8px] lg:text-[8.5px] font-mono text-zinc-400 uppercase tracking-[0.12em] lg:tracking-[0.16em] border-b border-white/10 pb-1">
                    <span className="flex items-center gap-1 text-zinc-200">
                      <Terminal size={8} /> prod.cluster
                    </span>
                    <span className="hidden sm:inline">v2.4</span>
                  </div>
                  <div className="font-mono text-[7.5px] sm:text-[8.5px] lg:text-[9.5px] leading-snug lg:leading-relaxed text-zinc-300 space-y-0.5">
                    <p className="text-zinc-500 truncate">$ deploy --rolling</p>
                    <p className="flex justify-between">
                      <span className="text-zinc-400">redis.hit</span>
                      <span className="text-white">99.4%</span>
                    </p>
                    <p className="flex justify-between">
                      <span className="text-zinc-400">p99.lat</span>
                      <span className="text-white">11.2ms</span>
                    </p>
                  </div>
                </div>
              </div>
            </div>

            {/* Plane 2: Lower-left shoulder flank (Desktop) */}
            <div className="hero-plane-item hidden lg:block absolute left-[24%] xl:left-[21%] bottom-[26%] w-[165px] xl:w-[190px]">
              <div className="hero-tech-plane hero-float-d rounded-[5px] p-2.5 relative overflow-hidden">
                <div className="absolute inset-0 hero-tech-plane-grid opacity-45" />
                <div className="relative z-10 space-y-1.5 font-mono text-[9px]">
                  <div className="flex items-center justify-between text-zinc-400 uppercase tracking-[0.14em]">
                    <span>sys.throughput</span>
                    <span className="text-white">99.98%</span>
                  </div>
                  <svg viewBox="0 0 150 28" className="w-full h-6 overflow-visible">
                    <path
                      d="M0 22 L20 20 L38 23 L56 15 L78 18 L98 9 L122 12 L150 4"
                      fill="none"
                      stroke="rgba(255,255,255,0.72)"
                      strokeWidth="1.2"
                    />
                    <circle cx="150" cy="4" r="2" fill="#ffffff" />
                  </svg>
                </div>
              </div>
            </div>

            {/* Plane 3: Upper-right flank clear of glasses/ear (Visible Mobile + Desktop) */}
            <div className="hero-plane-item absolute right-[0%] sm:right-[6%] md:right-[12%] lg:right-[20%] xl:right-[23%] top-[7%] sm:top-[10%] lg:top-[16%] w-[110px] sm:w-[150px] lg:w-[205px] xl:w-[225px]">
              <div className="hero-tech-plane hero-float-b rounded-[5px] p-2 lg:p-3 relative overflow-hidden">
                <div className="absolute inset-0 hero-tech-plane-grid opacity-50" />
                <div className="relative z-10 space-y-1 lg:space-y-1.5">
                  <div className="flex items-center justify-between text-[7px] sm:text-[8px] lg:text-[8.5px] font-mono uppercase tracking-[0.12em] lg:tracking-[0.16em] text-zinc-400">
                    <span>pipeline</span>
                    <span className="text-white">3.4k/s</span>
                  </div>
                  <svg viewBox="0 0 180 42" className="w-full h-6 lg:h-9 overflow-visible">
                    <path
                      d="M0 32 L24 29 L42 33 L62 21 L80 25 L104 13 L126 17 L148 7 L180 11"
                      fill="none"
                      stroke="rgba(255,255,255,0.78)"
                      strokeWidth="1.35"
                    />
                    <path
                      d="M0 32 L24 29 L42 33 L62 21 L80 25 L104 13 L126 17 L148 7 L180 11 L180 42 L0 42 Z"
                      fill="url(#monoTrace)"
                    />
                    <defs>
                      <linearGradient id="monoTrace" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="0%" stopColor="rgba(255,255,255,0.16)" />
                        <stop offset="100%" stopColor="rgba(255,255,255,0)" />
                      </linearGradient>
                    </defs>
                    <circle cx="148" cy="7" r="2.2" fill="#ffffff" />
                  </svg>
                  <div className="hidden sm:flex items-center justify-between text-[7.5px] lg:text-[8px] font-mono text-zinc-500 tracking-wider">
                    <span>API → QUEUE → WORKER</span>
                    <span>OK</span>
                  </div>
                </div>
              </div>
            </div>

            {/* Plane 4: Mid-right overlapping outer shoulder edge (Visible Mobile + Desktop) */}
            <div className="hero-plane-item absolute right-[2%] sm:right-[7%] md:right-[10%] lg:right-[15%] xl:right-[18%] bottom-[26%] sm:bottom-[28%] w-[124px] sm:w-[165px] lg:w-[215px] xl:w-[235px]">
              <div className="hero-tech-plane hero-float-c rounded-[5px] p-2 lg:p-2.5 relative overflow-hidden">
                <div className="relative z-10 space-y-1 font-mono text-[7px] sm:text-[8px] lg:text-[9px] leading-snug lg:leading-relaxed">
                  <div className="flex items-center justify-between text-[6.5px] sm:text-[7.5px] lg:text-[8px] text-zinc-500 uppercase tracking-[0.14em] lg:tracking-[0.18em] border-b border-white/10 pb-0.5 lg:pb-1">
                    <span>gateway.ts</span>
                    <span>TS</span>
                  </div>
                  <p className="text-zinc-400 truncate">
                    <span className="text-zinc-600 mr-1.5">01</span>
                    <span className="text-white">const</span> res ={" "}
                    <span className="text-white">await</span> cache.get(k);
                  </p>
                  <p className="text-zinc-400 truncate">
                    <span className="text-zinc-600 mr-1.5">02</span>
                    <span className="text-white">return</span> res ?? edge(req);
                    <span className="hero-caret inline-block w-[4px] lg:w-[5px] h-[8px] lg:h-[10px] bg-white ml-1 align-middle" />
                  </p>
                </div>
              </div>
            </div>

            {/* Plane 5: Far-right outer node matrix (Wide Desktop) */}
            <div className="hero-plane-item hidden xl:block absolute right-[6%] top-[42%] w-[155px]">
              <div className="hero-tech-plane hero-float-b rounded-[5px] p-2.5 relative overflow-hidden opacity-85">
                <div className="relative z-10 space-y-1.5 font-mono text-[8.5px] text-zinc-400">
                  <div className="flex justify-between uppercase tracking-[0.14em]">
                    <span>nodes</span>
                    <span className="text-white">12/12</span>
                  </div>
                  <div className="grid grid-cols-6 gap-1 pt-0.5">
                    {Array.from({ length: 12 }, (_, i) => (
                      <span
                        key={i}
                        className={`h-2 rounded-[1px] ${
                          i % 4 === 0 ? "bg-white/75" : "bg-white/20"
                        }`}
                      />
                    ))}
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Bottom Editorial Action Bar & Right Vertical Section Ticks (Desktop/Tablet) */}
        <div
          ref={bottomBarRef}
          className="hidden md:flex relative z-30 w-full items-end justify-between gap-4 pt-4 pb-8 will-change-transform"
        >
          <div className="flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={() => scrollToSection("projects")}
              data-cursor="explore"
              className="px-5 py-2.5 rounded-[4px] bg-white text-black font-mono text-[11px] font-semibold uppercase tracking-[0.14em] hover:bg-zinc-200 transition-colors flex items-center gap-2.5 cursor-pointer shadow-[0_10px_30px_rgba(0,0,0,0.85)]"
            >
              <span>Explore Work</span>
              <ArrowDown size={14} aria-hidden="true" />
            </button>

            <button
              type="button"
              onClick={() => scrollToSection("contact")}
              data-cursor="pointer"
              className="px-5 py-2.5 rounded-[4px] bg-[#111111]/90 border border-white/16 text-white font-mono text-[11px] uppercase tracking-[0.14em] hover:bg-[#1a1a1a] hover:border-white/35 transition-colors flex items-center gap-2.5 cursor-pointer backdrop-blur-sm"
            >
              <span>Get in Touch</span>
              <ArrowUpRight size={14} aria-hidden="true" />
            </button>
          </div>

          <div className="w-full sm:w-auto flex items-center justify-between sm:justify-end gap-6 text-zinc-400 font-mono text-[10px] uppercase tracking-[0.18em]">
            <div className="flex items-center gap-2.5">
              <span className="w-1.5 h-1.5 rounded-full bg-white animate-pulse" aria-hidden="true" />
              <span>Pune, IN · Scroll to explore</span>
            </div>

            {/* Minimal vertical-stacked horizontal tick indicator on right edge (like ref 2) */}
            <div className="hidden md:flex flex-col items-end gap-1.5" aria-label="Section index">
              {SECTION_TICKS.map((tick, idx) => (
                <button
                  key={tick.id}
                  type="button"
                  onClick={() => scrollToSection(tick.id)}
                  title={`Jump to section ${tick.label}`}
                  aria-label={`Jump to ${tick.id}`}
                  className={`h-[2px] transition-all cursor-pointer ${
                    idx === 0
                      ? "w-4 bg-white"
                      : "w-2 bg-zinc-700 hover:bg-zinc-400"
                  }`}
                />
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default Hero;
