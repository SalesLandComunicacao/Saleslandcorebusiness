import Link from "next/link";
import CtaWhats from "@/components/CtaWhats";
import ProductCard from "@/components/ProductCard";
import GarantiaUmMinuto from "@/components/GarantiaUmMinuto";
import Processo from "@/components/Processo";
import MapaEntrega from "@/components/MapaEntrega";
import { AMBIENTES, PRODUCTS, catSlug, imagem, preco, produto, type Product, WHATSAPP_HUMANO, INSTAGRAM } from "@/lib/products";

const ACESSORIO = /travesseiro|saia |protetor|opcionais|acess[oó]rio|capa |kit higiene|lençol/i;

function aPartirDe(cats: string[]) {
  const ps = PRODUCTS.filter((p) => cats.includes(p.cat) && !ACESSORIO.test(p.name));
  return ps.length ? Math.min(...ps.map((p) => p.avista)) : 0;
}

function pegar(slugs: string[]): Product[] {
  return slugs.map((s) => produto(s)).filter((p): p is Product => Boolean(p));
}

const AMBIENTE_IMG: Record<string, string> = {
  quarto: "guarda-roupas-guarda-roupas-eliza-com-espelho-12",
  sala: "racks-homes-e-paineis-home-nobre-2-2-1",
  cozinha: "cozinhas-armario-petra-1",
  escritorio: "home-office-escrivaninha-jb-6055-1",
  infantil: "linha-infantil-berco-clara-4",
};

const DESTAQUES = pegar([
  "guarda-roupas-roupeiro-maya-3-portas-105",
  "cama-box-casal-cama-box-casal-elegant-superpocket-19",
  "cozinhas-armario-petra-1",
  "sofas-conjunto-plutao-2-e-3-lugares-4",
  "racks-homes-e-paineis-home-nobre-2-2-1",
  "penteadeiras-penteadeira-camarim-glitter-3",
  "home-office-escrivaninha-jb-6055-1",
  "mesa-de-jantar-mesa-fortaleza-c-6-cadeiras-8",
]);

const MARCAS = ["Ortobom", "ACP Móveis", "Notável", "Permobili", "Topázio", "MRP Móveis", "Artely", "Poliman", "Salleto", "Valdemóveis", "Peroba", "Móvel Bento", "Cell Móveis", "Qmovi", "Rio Doce", "Kappesberg", "Albatroz", "Cimol"];

const FAQ = [
  {
    q: "Onde fica a loja? Posso visitar?",
    a: "Não temos showroom aberto ao público. Nosso escritório de vendas e depósito ficam no bairro Serrinha, pertinho do Aeroporto de Fortaleza. Todo o atendimento é feito pelo WhatsApp, com agilidade e segurança, e o móvel vai até você.",
  },
  {
    q: "Como funciona o pagamento na entrega?",
    a: "Você escolhe o móvel, confirma o pedido no WhatsApp e paga apenas quando o produto chegar na sua casa: dinheiro, Pix, cartão de débito ou crédito em até 15x.",
  },
  {
    q: "Vocês têm crediário?",
    a: "Sim. Trabalhamos com crediário pela conta de energia, através de uma financeira parceira, em até 24x com juros. O valor consultado é o nosso preço à vista; o juros é da financeira. Para a pré-análise, o cliente precisa ser o titular da conta e informar CPF, nome completo, data de nascimento, CEP, telefone e o número de cliente da conta de energia.",
  },
  {
    q: "Qual a diferença entre MDF e MDP?",
    a: "Cada um tem sua função. O MDF é liso e sem camadas, ideal para portas, gavetas e acabamentos com recorte. O MDP é feito de partículas prensadas em camadas, suporta mais peso e resiste melhor à umidade, por isso é comum em prateleiras e estruturas. Não confunda MDP com aglomerado comum, que esfarela com facilidade.",
  },
  {
    q: "O preço do site é o mesmo do WhatsApp?",
    a: "Sim. Os preços são do catálogo vigente, com valor à vista e parcelado. Promoções pontuais podem aparecer primeiro no Instagram e no WhatsApp.",
  },
  {
    q: "E se eu não encontrar o modelo que quero?",
    a: "Manda a foto no WhatsApp. Trabalhamos com mais de 20 fabricantes e cotamos o mesmo modelo ou um equivalente para você.",
  },
];

export default function Home() {
  return (
    <main>
      {/* HERO */}
      <section className="relative isolate overflow-hidden bg-preto text-white">
        <picture>
          <source media="(max-width: 640px)" srcSet="/hero-sm.webp" />
          <img src="/hero.webp" alt="Sala com home theater Caribe, um dos ambientes do catálogo da Espaço Móveis" className="absolute inset-0 -z-20 h-full w-full object-cover object-[60%_center]" fetchPriority="high" />
        </picture>
        <div className="absolute inset-0 -z-10 bg-preto/70" aria-hidden="true" />
        <div className="absolute inset-x-0 top-0 -z-10 h-56 bg-gradient-to-b from-preto/70 to-transparent" aria-hidden="true" />
        <div className="absolute inset-x-0 bottom-0 -z-10 h-56 bg-gradient-to-t from-preto to-transparent" aria-hidden="true" />
        <div className="relative mx-auto flex max-w-7xl flex-col items-center px-4 pb-16 pt-14 text-center sm:px-6 lg:pb-20 lg:pt-20">
          <p className="reveal inline-flex items-center gap-2 rounded-full bg-white/10 px-3.5 py-1.5 text-xs font-bold uppercase tracking-widest text-laranja ring-1 ring-white/15 backdrop-blur">
            <span className="h-2 w-2 rounded-full bg-verde" aria-hidden="true" />
            Loja de móveis online · Fortaleza
          </p>
          <h1 className="reveal reveal-1 mt-5 max-w-4xl text-[2.6rem] font-extrabold leading-[1.02] tracking-tight sm:text-6xl lg:text-[4.4rem]">
            O móvel que você procura, <span className="text-laranja">entregue na sua casa.</span>
          </h1>
          <p className="reveal reveal-2 mt-5 max-w-2xl text-lg leading-relaxed text-white/85">
            Guarda-roupas, camas box, cozinhas, racks e sofás com preço de fábrica. <strong className="text-white">Basta seguir o processo a seguir:</strong>
          </p>
          <div className="reveal reveal-3 mt-8 w-full max-w-4xl">
            <Processo />
          </div>
          <div className="reveal reveal-3 mt-8 flex flex-wrap items-center justify-center gap-3">
            <CtaWhats texto="Pedir pelo WhatsApp" tamanho="lg" />
            <Link href="/produtos" className="inline-flex min-h-14 items-center rounded-full border-2 border-white/70 px-7 font-bold text-white transition-colors hover:bg-white hover:text-preto">
              Ver os {PRODUCTS.length} móveis
            </Link>
          </div>
          <ul className="reveal reveal-4 mt-8 flex flex-wrap justify-center gap-x-6 gap-y-3 text-sm font-semibold text-white/85">
            {["Pague só na entrega", "Até 15x no cartão", "Resposta em 1 minuto", "Crediário na conta de luz", "Mais de 20 fabricantes", "22 mil seguidores"].map((t) => (
              <li key={t} className="flex items-center gap-2">
                <svg viewBox="0 0 24 24" className="h-4.5 w-4.5 shrink-0 text-verde" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="m5 12 5 5L20 7" /></svg>
                {t}
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* TICKER */}
      <div className="overflow-hidden border-y border-cinza-claro bg-white py-3" aria-hidden="true">
        <div className="marquee flex w-max gap-10 whitespace-nowrap text-sm font-bold uppercase tracking-widest text-grafite">
          {[...Array(2)].map((_, k) => (
            <div key={k} className="flex gap-10">
              {["Guarda-roupas", "Camas box", "Colchões Ortobom", "Cozinhas completas", "Racks e painéis", "Sofás retráteis", "Mesas de jantar", "Home office", "Linha infantil", "Penteadeiras", "Cômodas", "Cabeceiras"].map((t) => (
                <span key={t} className="flex items-center gap-10">
                  {t} <span className="h-1.5 w-1.5 rounded-full bg-laranja" />
                </span>
              ))}
            </div>
          ))}
        </div>
      </div>

      {/* AMBIENTES */}
      <section id="produtos" className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:py-20">
        <div className="flex flex-col items-center gap-3 text-center">
          <p className="text-xs font-bold uppercase tracking-widest text-laranja">Produtos</p>
          <h2 className="text-3xl font-extrabold sm:text-4xl">Monte a sua casa por ambiente</h2>
          <Link href="/produtos" className="text-sm font-bold text-laranja-escuro hover:underline">
            Ver catálogo completo →
          </Link>
        </div>
        <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {AMBIENTES.map((a, i) => {
            const img = produto(AMBIENTE_IMG[a.slug]);
            const total = PRODUCTS.filter((p) => a.categorias.includes(p.cat)).length;
            return (
              <Link
                key={a.slug}
                href={`/produtos?ambiente=${a.slug}`}
                className={`group relative overflow-hidden rounded-3xl bg-preto text-white ${i === 0 ? "sm:col-span-2 lg:col-span-2 lg:row-span-2 min-h-[22rem]" : "min-h-[15rem]"}`}
              >
                {img && <img src={imagem(img)} alt="" className="absolute inset-0 h-full w-full object-cover opacity-80 transition-transform duration-700 group-hover:scale-105" loading="lazy" />}
                <div className="absolute inset-0 bg-gradient-to-t from-preto via-preto/40 to-transparent" aria-hidden="true" />
                <div className="relative flex h-full flex-col justify-end p-6">
                  <p className="text-xs font-bold uppercase tracking-widest text-laranja">{total} móveis</p>
                  <h3 className="mt-1 text-2xl font-extrabold">{a.nome}</h3>
                  <p className="mt-1 max-w-sm text-sm text-white/80">{a.descricao}</p>
                  <p className="mt-3 text-sm font-bold">A partir de {preco(aPartirDe(a.categorias))}</p>
                </div>
              </Link>
            );
          })}
          <div className="flex flex-col justify-between rounded-3xl bg-laranja-suave p-6">
            <div>
              <p className="text-xs font-bold uppercase tracking-widest text-laranja-escuro">Não achou?</p>
              <h3 className="mt-1 text-2xl font-extrabold">Manda a foto do móvel</h3>
              <p className="mt-2 text-sm text-grafite">Cotamos o mesmo modelo com os nossos fabricantes e respondemos em 1 minuto.</p>
            </div>
            <CtaWhats texto="Cotar no WhatsApp" tamanho="sm" className="mt-5 self-start" mensagem="Olá, Espaço Móveis! Quero cotar um móvel que não achei no site. Posso mandar a foto?" />
          </div>
        </div>
      </section>

      {/* COMO FUNCIONA */}
      <section className="bg-preto text-white">
        <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:py-20">
          <div className="mx-auto max-w-2xl text-center">
            <p className="text-xs font-bold uppercase tracking-widest text-laranja">Como funciona</p>
            <h2 className="mt-1 text-3xl font-extrabold sm:text-4xl">Clique, escolha o produto e receba o orçamento no WhatsApp em menos de 2 minutos.</h2>
            <p className="mt-3 text-white/75">Sem carrinho de pagamento, sem cartão no site. O pedido vai direto para um vendedor.</p>
          </div>
          <ol className="mt-10 grid gap-6 md:grid-cols-3">
            {[
              ["Escolha no site", "Veja fotos, medidas, preço à vista e parcelado. Monte seu pedido com um ou vários móveis."],
              ["Receba o orçamento", "O pedido chega pronto para o vendedor, com os modelos e valores. Em até 1 minuto ele responde e em menos de 2 minutos você tem o orçamento no WhatsApp."],
              ["Pague na entrega", "Confirmamos cor, prazo e endereço. O móvel chega na sua casa e só aí você paga: Pix, dinheiro ou cartão em até 15x."],
            ].map(([t, d], i) => (
              <li key={t} className="relative rounded-3xl border border-white/10 bg-white/5 p-6">
                <span className="display text-5xl font-extrabold text-laranja">0{i + 1}</span>
                <h3 className="mt-3 text-xl font-extrabold">{t}</h3>
                <p className="mt-2 text-sm leading-relaxed text-white/75">{d}</p>
              </li>
            ))}
          </ol>
          <div className="mt-10 flex flex-wrap items-center justify-center gap-4 text-center">
            <CtaWhats texto="Começar meu pedido" tamanho="lg" />
            <p className="text-sm text-white/60">Atendimento humano, todos os dias das 8h às 20h.</p>
          </div>
        </div>
      </section>

      {/* QUEM SOMOS */}
      <section id="quem-somos" className="mx-auto grid max-w-7xl items-center gap-10 px-4 py-16 sm:px-6 lg:grid-cols-2 lg:py-20">
        <div className="relative">
          <div className="grid grid-cols-2 gap-3">
            {DESTAQUES.slice(0, 4).map((p, i) => (
              <img key={p.slug} src={imagem(p)} alt="" className={`aspect-square w-full rounded-2xl object-cover ${i % 3 === 0 ? "mt-6" : ""}`} loading="lazy" />
            ))}
          </div>
          <div className="absolute -bottom-5 left-1/2 -translate-x-1/2 rounded-full bg-white px-5 py-3 text-center shadow-xl">
            <p className="display text-2xl font-extrabold text-laranja">22 mil</p>
            <p className="text-[0.65rem] font-bold uppercase tracking-widest text-cinza">seguidores no Instagram</p>
          </div>
        </div>
        <div>
          <p className="text-xs font-bold uppercase tracking-widest text-laranja">Quem somos</p>
          <h2 className="mt-1 text-3xl font-extrabold sm:text-4xl">A Espaço Móveis é a loja de móveis de Fortaleza que não precisa de loja.</h2>
          <div className="mt-5 space-y-4 text-[1.02rem] leading-relaxed text-grafite">
            <p>
              Em vez de pagar aluguel de showroom em avenida cara, trabalhamos com escritório de vendas e depósito no bairro Serrinha, ao lado do Aeroporto. O que a gente economiza em vitrine vai para o seu preço.
            </p>
            <p>
              Somos revendedores diretos de mais de 20 fabricantes do Brasil, de colchões Ortobom a cozinhas Poliman. Todo o atendimento é pelo WhatsApp, com um catálogo atualizado toda semana e vendedor de verdade do outro lado.
            </p>
            <p>
              E a confiança é simples: você só paga quando o móvel está na sua casa.
            </p>
          </div>
          <div className="mt-7 flex flex-wrap gap-3">
            <CtaWhats texto="Falar com um vendedor" />
            <a href={INSTAGRAM} target="_blank" rel="noopener noreferrer" className="inline-flex min-h-12 items-center rounded-full border-2 border-cinza-claro px-6 font-bold text-grafite hover:border-preto">
              Ver o Instagram
            </a>
          </div>
        </div>
      </section>

      {/* DESTAQUES */}
      <section className="bg-creme">
        <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:py-20">
          <div className="flex flex-col items-center gap-2 text-center">
            <p className="text-xs font-bold uppercase tracking-widest text-laranja">Valores</p>
            <h2 className="text-3xl font-extrabold sm:text-4xl">Os mais pedidos da semana</h2>
            <p className="text-grafite">Preço à vista e parcelado em cada produto. Sem surpresa no WhatsApp.</p>
            <Link href="/produtos" className="mt-1 text-sm font-bold text-laranja-escuro hover:underline">
              Ver todos os {PRODUCTS.length} móveis →
            </Link>
          </div>
          <div className="mt-8 grid grid-cols-2 gap-3 sm:gap-5 md:grid-cols-4">
            {DESTAQUES.map((p) => (
              <ProductCard key={p.slug} p={p} />
            ))}
          </div>
        </div>
      </section>

      {/* CONDIÇÕES */}
      <section id="condicoes" className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:py-20">
        <div className="mx-auto max-w-2xl text-center">
          <p className="text-xs font-bold uppercase tracking-widest text-laranja">Condições de pagamento</p>
          <h2 className="mt-1 text-3xl font-extrabold sm:text-4xl">Você escolhe como pagar. E paga só na entrega.</h2>
        </div>
        <div className="mt-8 grid gap-4 md:grid-cols-3">
          {[
            ["À vista", "Dinheiro, Pix ou cartão de débito. É o menor preço do catálogo, o que aparece em destaque em cada produto.", "Menor preço"],
            ["Até 15x no cartão", "Parcele no cartão de crédito na hora da entrega. O valor total parcelado aparece junto do preço à vista.", "Mais usado"],
            ["Crediário na conta de luz", "Financeira parceira, em até 24x. As parcelas vêm na sua conta de energia. Pré-análise rápida pelo WhatsApp para o titular da conta.", "Sem cartão"],
          ].map(([t, d, tag]) => (
            <div key={t} className="rounded-3xl border border-cinza-claro p-6 transition-colors hover:border-laranja">
              <span className="rounded-full bg-laranja-suave px-3 py-1 text-[0.68rem] font-bold uppercase tracking-widest text-laranja-escuro">{tag}</span>
              <h3 className="mt-4 text-xl font-extrabold">{t}</h3>
              <p className="mt-2 text-sm leading-relaxed text-grafite">{d}</p>
            </div>
          ))}
        </div>
        <div className="mt-6 flex flex-wrap items-center gap-4 rounded-3xl bg-laranja-suave p-6">
          <p className="flex-1 text-[0.98rem] text-grafite">
            <strong className="text-preto">Quer fazer a pré-análise do crediário?</strong> Mande CPF, nome completo, data de nascimento, CEP, telefone e o número de cliente da conta de energia. O titular da conta precisa ser você.
          </p>
          <CtaWhats texto="Pedir pré-análise" tamanho="sm" mensagem="Olá, Espaço Móveis! Quero fazer a pré-análise do crediário na conta de energia." />
        </div>
      </section>

      {/* AUTORIDADE / BENEFÍCIOS */}
      <section id="beneficios" className="bg-preto text-white">
        <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:py-20">
          <div className="grid gap-10 lg:grid-cols-[1fr_1.2fr]">
            <div>
              <p className="text-xs font-bold uppercase tracking-widest text-laranja">Por que o preço é baixo</p>
              <h2 className="mt-1 text-3xl font-extrabold sm:text-4xl">Preço de fábrica porque não tem loja no meio.</h2>
              <p className="mt-4 text-white/75">
                Sem showroom, sem vendedor de piso, sem estoque parado em avenida cara. Compramos direto de fábrica, guardamos no depósito da Serrinha e entregamos na sua casa. Cada real que não vai para o aluguel fica no seu preço.
              </p>
              <CtaWhats texto="Pedir um orçamento" className="mt-6" />
            </div>
            <ul className="grid gap-4 sm:grid-cols-2">
              {[
                ["Pagamento na entrega", "Você vê o móvel na sua porta antes de pagar. Zero risco de pagar e não receber."],
                ["Resposta em até 1 minuto", "Vendedor humano no WhatsApp das 8h às 20h. Se passar de 1 minuto, pode desistir."],
                ["Mais de 20 fabricantes", "Ortobom, Poliman, ACP, Notável, Permobili e outros. Se existe, a gente consegue."],
                ["Catálogo atualizado toda semana", "Preços, medidas e fotos reais de cada modelo. O que está no site é o que chega."],
                ["Entrega em Fortaleza e região", "Combinamos a data no WhatsApp e avisamos quando o motorista sair."],
                ["Garantia de fábrica", "Todo móvel sai com nota e garantia do fabricante. Problema? Resolve no mesmo WhatsApp."],
              ].map(([t, d]) => (
                <li key={t} className="rounded-2xl border border-white/10 bg-white/5 p-5">
                  <h3 className="font-extrabold">{t}</h3>
                  <p className="mt-1.5 text-sm leading-relaxed text-white/70">{d}</p>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </section>

      {/* MARCAS E LUGARES */}
      <section id="entrega" className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:py-20">
        <div className="mx-auto max-w-2xl text-center">
          <p className="text-xs font-bold uppercase tracking-widest text-laranja">Onde entregamos</p>
          <h2 className="mt-1 text-3xl font-extrabold sm:text-4xl">Entrega em Fortaleza e em toda a Região Metropolitana</h2>
          <p className="mt-3 text-grafite">Casas e apartamentos de toda a região. A Espaço Móveis TAMBÉM FORNECE para pousadas, kitnets, condomínios, imobiliárias e escritórios que mobiliam vários imóveis de uma vez.</p>
        </div>
        <div className="mt-8">
          <MapaEntrega />
        </div>
        <div className="mt-6 text-center">
          <CtaWhats texto="Consultar entrega no meu bairro" mensagem="Olá, Espaço Móveis! Vocês entregam no meu bairro? Quero ver um móvel." />
        </div>

        <div className="mx-auto mt-16 max-w-2xl text-center">
          <p className="text-xs font-bold uppercase tracking-widest text-laranja">Fabricantes parceiros</p>
          <h2 className="mt-1 text-3xl font-extrabold">Revendedora oficial de quem fabrica</h2>
          <p className="mt-3 text-grafite">As marcas que você encontra no nosso catálogo, com nota fiscal e garantia de fábrica.</p>
        </div>
        <ul className="mt-6 flex flex-wrap justify-center gap-2">
          {MARCAS.map((m) => (
            <li key={m} className="rounded-full border border-cinza-claro px-4 py-2 text-sm font-bold text-grafite">
              {m}
            </li>
          ))}
        </ul>
      </section>

      <GarantiaUmMinuto />

      {/* ONDE FICA */}
      <section id="onde-fica" className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:py-20">
        <div className="grid gap-8 lg:grid-cols-[1fr_1.2fr]">
          <div>
            <p className="text-xs font-bold uppercase tracking-widest text-laranja">Onde fica</p>
            <h2 className="mt-1 text-3xl font-extrabold sm:text-4xl">Serrinha, ao lado do Aeroporto de Fortaleza</h2>
            <p className="mt-4 text-grafite">
              Escritório de vendas e depósito, sem showroom aberto ao público. Todo pedido é feito pelo WhatsApp e o móvel vai até a sua casa.
            </p>
            <dl className="mt-6 space-y-3 text-[0.98rem]">
              <div className="flex gap-3">
                <dt className="w-24 shrink-0 font-bold">WhatsApp</dt>
                <dd className="text-grafite">{WHATSAPP_HUMANO}</dd>
              </div>
              <div className="flex gap-3">
                <dt className="w-24 shrink-0 font-bold">Bairro</dt>
                <dd className="text-grafite">Serrinha, Fortaleza, CE</dd>
              </div>
              <div className="flex gap-3">
                <dt className="w-24 shrink-0 font-bold">Horário</dt>
                <dd className="text-grafite">Todos os dias, das 8h às 20h</dd>
              </div>
              <div className="flex gap-3">
                <dt className="w-24 shrink-0 font-bold">Instagram</dt>
                <dd>
                  <a href={INSTAGRAM} target="_blank" rel="noopener noreferrer" className="font-semibold text-laranja-escuro hover:underline">@espacomoveisloja</a>
                </dd>
              </div>
            </dl>
            <CtaWhats texto="Chamar no WhatsApp" className="mt-7" />
          </div>
          <div className="overflow-hidden rounded-3xl border border-cinza-claro bg-creme">
            <iframe
              title="Mapa do bairro Serrinha, Fortaleza"
              src="https://www.google.com/maps?q=Serrinha,+Fortaleza+-+CE&z=14&hl=pt-BR&output=embed"
              className="h-80 w-full lg:h-full"
              loading="lazy"
              referrerPolicy="no-referrer-when-downgrade"
              allowFullScreen
            />
          </div>
        </div>
      </section>

      {/* FAQ */}
      <section className="bg-creme">
        <div className="mx-auto max-w-4xl px-4 py-16 sm:px-6 lg:py-20">
          <p className="text-center text-xs font-bold uppercase tracking-widest text-laranja">Dúvidas frequentes</p>
          <h2 className="mt-1 text-center text-3xl font-extrabold sm:text-4xl">O que todo mundo pergunta antes de comprar</h2>
          <div className="mt-8 space-y-3">
            {FAQ.map((f) => (
              <details key={f.q} className="group rounded-2xl bg-white p-5 open:shadow-sm">
                <summary className="flex cursor-pointer list-none items-center justify-between gap-4 text-[1.02rem] font-bold">
                  {f.q}
                  <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-creme text-xl transition-transform group-open:rotate-45" aria-hidden="true">+</span>
                </summary>
                <p className="mt-3 text-[0.95rem] leading-relaxed text-grafite">{f.a}</p>
              </details>
            ))}
          </div>
          <div className="mt-10 text-center">
            <CtaWhats texto="Ainda tenho uma dúvida" tamanho="lg" mensagem="Olá, Espaço Móveis! Tenho uma dúvida antes de comprar." />
          </div>
        </div>
      </section>
    </main>
  );
}
