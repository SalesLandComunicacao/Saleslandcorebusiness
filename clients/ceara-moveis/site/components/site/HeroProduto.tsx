'use client';

import { useEffect, useRef, useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import gsap from 'gsap';
import { linkWhatsApp } from '@/lib/whatsapp';
import { IconArrow, IconWhats } from './Icons';

export type CorHero = { id: string; nome: string; img: string; fundo: string; amostra: string };
type Props = {
  cores: CorHero[];
  produto: { nome: string; slug: string; preco: string; parcela: string } | null;
};

/**
 * Hero de produto: ao trocar a cor, o móvel atual sobe e sai, o novo entra por baixo,
 * o fundo assume o tom da cor, o nome da cor passa gigante atrás e um brilho varre a peça.
 * Sem JavaScript ou com "reduzir movimento", a troca é direta.
 */
export function HeroProduto({ cores, produto }: Props) {
  const [ativa, setAtiva] = useState(0);
  const atual = useRef(0);
  const ocupado = useRef(false);
  const secao = useRef<HTMLElement>(null);
  const palco = useRef<HTMLDivElement>(null);
  const flutua = useRef<HTMLDivElement>(null);
  const inclina = useRef<HTMLDivElement>(null);
  const brilho = useRef<HTMLDivElement>(null);
  const palavra = useRef<HTMLSpanElement>(null);
  const imgs = useRef<(HTMLDivElement | null)[]>([]);
  const semMovimento = useRef(false);

  useEffect(() => {
    semMovimento.current = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (semMovimento.current || !flutua.current || !secao.current) return;
    const ctx = gsap.context(() => {
      const idle = gsap.to(flutua.current, { y: -12, duration: 2.6, ease: 'sine.inOut', yoyo: true, repeat: -1 });
      const io = new IntersectionObserver(([e]) => (e.isIntersecting ? idle.play() : idle.pause()), { threshold: 0.05 });
      io.observe(secao.current!);
      return () => io.disconnect();
    }, secao);
    return () => ctx.revert();
  }, []);

  function trocar(i: number) {
    if (i === atual.current || ocupado.current) return;
    const de = imgs.current[atual.current];
    const para = imgs.current[i];
    const cor = cores[i];
    atual.current = i;
    setAtiva(i);
    if (!de || !para) return;

    if (semMovimento.current) {
      gsap.set(de, { autoAlpha: 0 });
      gsap.set(para, { autoAlpha: 1, yPercent: 0, rotation: 0 });
      gsap.set(secao.current, { backgroundColor: cor.fundo });
      return;
    }

    ocupado.current = true;
    gsap.to(de, { yPercent: -130, rotation: -7, duration: 0.45, ease: 'power2.in', onComplete: () => gsap.set(de, { autoAlpha: 0 }) });
    gsap.fromTo(
      para,
      { yPercent: 130, rotation: 9, autoAlpha: 1 },
      { yPercent: 0, rotation: 0, duration: 0.7, ease: 'back.out(1.3)', delay: 0.06, onComplete: () => { ocupado.current = false; } },
    );
    gsap.to(secao.current, { backgroundColor: cor.fundo, duration: 0.6, ease: 'power2.out' });
    if (palavra.current) {
      gsap.fromTo(palavra.current, { yPercent: 70, autoAlpha: 0 }, { yPercent: 0, autoAlpha: 1, duration: 0.7, ease: 'power3.out' });
    }
    if (brilho.current) {
      gsap.killTweensOf(brilho.current); // troca seguida: o brilho anterior não pode esconder o novo
      gsap.set(brilho.current, { maskImage: `url(${cor.img})`, webkitMaskImage: `url(${cor.img})` });
      gsap.fromTo(brilho.current, { backgroundPosition: '130% 0', autoAlpha: 1 }, { backgroundPosition: '-30% 0', duration: 1.2, delay: 0.45, ease: 'power2.out', onComplete: () => gsap.set(brilho.current, { autoAlpha: 0 }) });
    }
  }

  function aoMover(e: React.PointerEvent) {
    if (semMovimento.current || e.pointerType !== 'mouse' || !palco.current || !inclina.current) return;
    const r = palco.current.getBoundingClientRect();
    const x = (e.clientX - r.left) / r.width - 0.5;
    const y = (e.clientY - r.top) / r.height - 0.5;
    gsap.to(inclina.current, { rotationY: x * 10, rotationX: -y * 8, duration: 0.5, ease: 'power2.out', overwrite: 'auto' });
  }
  const aoSair = () => inclina.current && gsap.to(inclina.current, { rotationY: 0, rotationX: 0, duration: 0.7, ease: 'power2.out', overwrite: 'auto' });

  const cor = cores[ativa];
  const pedido = produto
    ? linkWhatsApp(`Olá! Vi no site e quero pedir: ${produto.nome}, cor ${cor.nome.toLowerCase()} (${produto.preco}).`)
    : null;

  return (
    <section ref={secao} className="relative overflow-hidden" style={{ backgroundColor: cores[0].fundo }}>
      <span ref={palavra} aria-hidden className="pointer-events-none absolute inset-x-0 top-[38%] select-none text-center whitespace-nowrap text-[21vw] font-extrabold uppercase leading-none tracking-tighter text-white/55 lg:top-[16%] lg:text-[13vw]">
        {cor.nome}
      </span>

      <div className="container-x relative grid items-center gap-6 pb-10 pt-8 lg:min-h-[620px] lg:grid-cols-[1fr_1.25fr_0.8fr] lg:gap-4 lg:py-12">
        <div className="order-1">
          <p className="eyebrow">Ceará Móveis · Jangurussu</p>
          <h1 className="mt-3 text-[2rem] font-extrabold leading-[1.08] tracking-tight sm:text-5xl lg:text-[2.9rem]">
            Loja de móveis em Fortaleza com entrega e montagem grátis em até 24h
          </h1>
          <p className="mt-4 max-w-md text-[17px] leading-relaxed text-[#3d2f2a]">
            Roupeiros, cozinhas, camas box, sofás e painéis em até 12x sem juros. Você só paga quando o móvel está na sua casa, montado e conferido.
          </p>
          <div className="mt-6 flex flex-wrap gap-3">
            <Link href="#categorias" className="btn btn-brand">Ver o catálogo <IconArrow className="h-4 w-4" /></Link>
            <Link href="/loja" className="btn btn-ghost">Conhecer a loja</Link>
          </div>
        </div>

        <div ref={palco} onPointerMove={aoMover} onPointerLeave={aoSair} className="order-2 [perspective:1100px]">
          <div ref={flutua}>
            <div ref={inclina} className="relative mx-auto aspect-[4/3] w-full max-w-[640px] [transform-style:preserve-3d]">
              {cores.map((c, i) => (
                <div key={c.id} ref={(el) => { imgs.current[i] = el; }} aria-hidden={i !== ativa} className={`absolute inset-0 ${i === 0 ? '' : 'invisible opacity-0'}`}>
                  <Image
                    src={c.img}
                    alt={`${produto?.nome ?? 'Sofá retrátil'} na cor ${c.nome.toLowerCase()}`}
                    fill
                    sizes="(max-width: 1024px) 92vw, 640px"
                    className="object-contain drop-shadow-[0_28px_28px_rgba(42,26,23,0.28)]"
                    priority={i === 0}
                    loading={i === 0 ? undefined : 'lazy'}
                    unoptimized
                  />
                </div>
              ))}
              <div
                ref={brilho}
                aria-hidden
                className="pointer-events-none invisible absolute inset-0 opacity-0"
                style={{
                  backgroundImage: 'linear-gradient(110deg, transparent 42%, rgba(255,255,255,0.6) 50%, transparent 58%)',
                  backgroundSize: '250% 100%',
                  backgroundRepeat: 'no-repeat',
                  maskSize: 'contain',
                  maskRepeat: 'no-repeat',
                  maskPosition: 'center',
                  WebkitMaskSize: 'contain',
                  WebkitMaskRepeat: 'no-repeat',
                  WebkitMaskPosition: 'center',
                }}
              />
            </div>
          </div>
        </div>

        {produto && (
          <div className="order-3 rounded-2xl border border-white/70 bg-white/75 p-5 backdrop-blur">
            <p className="text-xs font-bold uppercase tracking-widest text-muted">Destaque da sala</p>
            <p className="mt-1 text-lg font-extrabold leading-tight">{produto.nome}</p>
            <p className="mt-3 text-3xl font-extrabold tracking-tight">{produto.preco}</p>
            <p className="text-sm text-muted">ou 12x de {produto.parcela} sem juros</p>
            <fieldset className="mt-4">
              <legend className="text-sm font-semibold">Cor: <span className="font-normal">{cor.nome}</span></legend>
              <div className="mt-2 flex gap-3">
                {cores.map((c, i) => (
                  <button
                    key={c.id}
                    type="button"
                    onClick={() => trocar(i)}
                    aria-pressed={i === ativa}
                    aria-label={`Ver na cor ${c.nome.toLowerCase()}`}
                    className={`h-11 w-11 rounded-full border-2 transition ${i === ativa ? 'scale-110 border-ink' : 'border-white hover:scale-105'}`}
                    style={{ backgroundColor: c.amostra, boxShadow: '0 2px 8px rgba(42,26,23,.25)' }}
                  />
                ))}
              </div>
            </fieldset>
            {pedido && (
              <div className="mt-5 flex flex-col gap-2">
                <a href={pedido} target="_blank" rel="noopener" data-track="hero-whatsapp" className="btn btn-zap w-full"><IconWhats className="h-5 w-5" /> Pedir pelo WhatsApp</a>
                <Link href={`/movel/${produto.slug}`} className="btn btn-ghost w-full">Ver medidas e detalhes</Link>
              </div>
            )}
          </div>
        )}
      </div>
    </section>
  );
}
