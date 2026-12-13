import { useEffect, useRef } from "react";
import { useReducedFx } from "@/lib/fx";

/**
 * Fundo vivo do jogo: névoa néon em movimento, grão, scanlines e um holofote que segue o ponteiro.
 */
export function LiveBackground() {
  const reduced = useReducedFx();
  const spotRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (reduced) return;
    let frame = 0;
    const onMove = (e: PointerEvent) => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => {
        spotRef.current?.style.setProperty("--x", `${e.clientX}px`);
        spotRef.current?.style.setProperty("--y", `${e.clientY}px`);
      });
    };
    window.addEventListener("pointermove", onMove, { passive: true });
    return () => {
      window.removeEventListener("pointermove", onMove);
      cancelAnimationFrame(frame);
    };
  }, [reduced]);

  return (
    <div className="pointer-events-none fixed inset-0 -z-10 overflow-hidden" aria-hidden>
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top,#1b1033_0%,#07060b_60%)]" />
      <div className="animate-drift bg-impostor/20 absolute -top-1/4 -left-1/4 size-[70vmax] rounded-full blur-[120px]" />
      <div className="animate-drift bg-crew/15 absolute -right-1/4 -bottom-1/3 size-[70vmax] rounded-full blur-[120px] [animation-delay:-9s]" />
      <div className="animate-drift bg-acid/5 absolute top-1/2 left-1/3 size-[30vmax] rounded-full blur-[100px] [animation-delay:-4s]" />
      {reduced ? null : (
        <div
          ref={spotRef}
          data-testid="spotlight"
          className="absolute inset-0 bg-[radial-gradient(600px_circle_at_var(--x)_var(--y),rgb(255_255_255/0.06),transparent_60%)] [--x:50vw] [--y:30vh]"
        />
      )}
      <div className="scanlines absolute inset-0" />
      <div className="grain animate-grain absolute -inset-[50%] opacity-[0.07] mix-blend-overlay" />
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,transparent_40%,#000_100%)] opacity-70" />
    </div>
  );
}
