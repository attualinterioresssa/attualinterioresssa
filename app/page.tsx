import LeadForm from "@/components/LeadForm";
import Galeria from "@/components/Galeria";
import WhatsAppFlutuante from "@/components/WhatsAppFlutuante";
import Depoimentos from "@/components/Depoimentos";
const WA_LINK = `https://wa.me/${process.env.NEXT_PUBLIC_WHATSAPP ?? "5571981858720"}`;

const SERVICOS = ["Cozinhas", "Guarda-roupas", "Quartos", "Painéis", "Banheiros", "Escritórios", "Móveis personalizados"];
const ETAPAS = ["Briefing e referências", "Medição técnica", "Projeto executivo", "Produção na marcenaria", "Instalação", "Entrega final"];
const GALERIA: [string, string, string][] = [
  ["g1", "Cozinhas", "Cozinha branca com armários curvos e bancada em pedra"],
  ["g2", "Cozinhas", "Cozinha verde com armários em madeira clara e forno embutido"],
  ["g3", "Painéis", "Painel de TV iluminado com bancada baixa"],
  ["g4", "Quartos", "Guarda-roupa e escrivaninha em tom terracota com madeira"],
  ["g5", "Quartos", "Guarda-roupa infantil branco com puxadores em formato de nuvem"],
  ["g6", "Banheiros", "Gabinete de banheiro suspenso com espelho iluminado"],
  ["g7", "Escritórios", "Bancada de trabalho em madeira com nicho suspenso"],
  ["g8", "Móveis personalizados", "Bancada com armários em madeira e vidro na varanda"],
  ["g9", "Painéis", "Painel de TV em pedra com bancada e armário"],
  ["g10", "Banheiros", "Gabinete de banheiro claro com nicho e box de vidro"],
  ["g11", "Quartos", "Quarto com cabeceira em madeira iluminada e guarda-roupa de correr"],
  ["g12", "Painéis", "Painel de TV em madeira com nichos iluminados"],
  ["g13", "Banheiros", "Gabinete de banheiro com frentes ranhuradas"],
  ["g14", "Painéis", "Parede em madeira com porta embutida e criados-mudos"],
  ["g15", "Quartos", "Quarto com painel ripado e criados-mudos suspensos"],
  ["g16", "Quartos", "Quarto com guarda-roupa de correr e cabeceira ripada"],
  ["g17", "Escritórios", "Escritório com bancada, armários superiores e prateleira iluminada"],
  ["g18", "Cozinhas", "Cozinha com geladeira, fornos embutidos e mesa redonda"],
  ["g19", "Móveis personalizados", "Área de serviço com armários superiores e bancada em granito"],
  ["g20", "Quartos", "Quarto com criado-mudo suspenso e guarda-roupa em madeira"],
  ["g21", "Painéis", "Painel de TV em madeira com prateleira superior"],
  ["g22", "Móveis personalizados", "Aparador suspenso e prateleiras em madeira"],
  ["g24", "Painéis", "Painel ripado com TV e rack suspenso"],
  ["g25", "Cozinhas", "Cozinha externa com churrasqueira e bancada em madeira"],
  ["g26", "Cozinhas", "Cozinha em L com armários claros e forno embutido"],
  ["g27", "Quartos", "Quarto infantil com bancada de estudo e nichos iluminados"],
  ["g28", "Painéis", "Sala com espelho e painel de TV em madeira"],
  ["g29", "Quartos", "Quarto com painel de TV branco suspenso"],
  ["g30", "Móveis personalizados", "Nicho em madeira com balcão e prateleiras"],
  ["g31", "Escritórios", "Escritório com bancada, impressora e cama ao lado"],
  ["g32", "Cozinhas", "Cozinha com geladeira inox e armários brancos"],
  ["g33", "Banheiros", "Banheiro com gabinete em ripas de madeira"],
  ["g34", "Banheiros", "Banheiro com gabinete de gavetas e portas em ripas"],
  ["g35", "Guarda-roupas", "Guarda-roupa interno com prateleiras e gavetas"],
  ["g36", "Cozinhas", "Coluna de forno e micro-ondas embutidos"],
  ["g37", "Guarda-roupas", "Closet com gavetas, cabideiros e escrivaninha"],
  ["g38", "Painéis", "Painel de TV com ripas e nichos decorativos"],
  ["g39", "Quartos", "Quarto infantil com cama com gavetas"],
  ["g40", "Cozinhas", "Ilha de cozinha com cooktop e armários"],
  ["g41", "Quartos", "Quarto com estante em madeira iluminada e penteadeira"],
  ["g42", "Quartos", "Quarto com bancada suspensa e painel de TV em ripas"],
  ["g43", "Painéis", "Sala com painel de TV em madeira e prateleira"],
  ["g44", "Guarda-roupas", "Guarda-roupa de canto com portas lisas"],
  ["g45", "Escritórios", "Escritório com estante de vidro, bancada e nichos iluminados"],
  ["g46", "Quartos", "Quarto infantil com painel ripado azul e prateleiras"],
  ["g47", "Quartos", "Quarto infantil com bancada suspensa e armário superior"],
  ["g48", "Móveis personalizados", "Bar com adegas de vidro, cafeteira e geladeira"],
  ["g49", "Cozinhas", "Cozinha gourmet em madeira com cooktop e espaço para churrasqueira"],
  ["g50", "Móveis personalizados", "Armário alto de área de serviço"],
  ["g51", "Móveis personalizados", "Área de serviço com armários brancos e varal"],
  ["g52", "Móveis personalizados", "Área de serviço com armários, bancada e varal embutido"],
  ["g53", "Cozinhas", "Cozinha branca com cooktop, forno e pia"],
  ["g54", "Cozinhas", "Área gourmet com bancada de madeira e painel de TV em pedra"],
  ["g55", "Cozinhas", "Nichos de micro-ondas e armário com acabamento em mármore"],
  ["g56", "Quartos", "Quarto com painel de TV e armários iluminados"],
  ["g57", "Guarda-roupas", "Guarda-roupa de canto com portas lisas"],
];

export default function Home() {
  return (
    <>
      <div className="wrap">
        <header>
          <a className="brand" href="#topo" aria-label="Attual Interiores">
            <svg width="34" height="34" viewBox="0 0 34 34" aria-hidden="true">
              <path d="M13 3 3 15l11 13 6-6" fill="none" stroke="#3d3d40" strokeWidth="3.5" />
              <path d="M19 8l12 21H25l-9-15z" fill="#a01e30" />
              <path d="M17 20h8l-1.5 3H15z" fill="#a01e30" />
            </svg>
            <b>ATTUAL</b>
          </a>
          <a className="btn ghost" href="#orcamento">Solicitar orçamento</a>
        </header>

        <div className="contatos">
          <a href={WA_LINK} target="_blank" rel="noopener noreferrer">WhatsApp (71) 98185-8720</a>
          <a href="https://www.instagram.com/attualinteriores" target="_blank" rel="noopener noreferrer">@attualinteriores</a>
          <span>Matatu, Salvador-BA</span>
          <a href="mailto:attualinterioresssa@gmail.com">attualinterioresssa@gmail.com</a>
        </div>
        <div className="hero" id="topo">
          <div>
            <h1>Móveis planejados que combinam com o seu jeito de viver.</h1>
            <p>Cozinhas, guarda-roupas, quartos, painéis, banheiros e escritórios feitos sob medida em Salvador. Você acompanha cada etapa, da medição técnica à entrega.</p>
            <div className="row">
              <a className="btn" href="#orcamento">Solicitar orçamento</a>
              <a className="btn ghost" href="#projetos">Ver projetos</a>
            </div>
          </div>
          <img className="ph heroimg" src="/fotos/hero.jpg" alt="Sala com divisória de ripas de madeira e sofá claro, projeto da Attual" />
        </div>

        <section>
          <h2>O que fazemos</h2>
          <div className="svc">{SERVICOS.map((s) => <a key={s} href="#orcamento">{s}</a>)}</div>
        </section>

        <section>
          <h2>O que você recebe</h2>
          <div className="grid3">
            <div><h3>Projeto feito para o seu espaço</h3><p>Medição técnica e desenho executivo antes de qualquer corte.</p></div>
            <div><h3>Acabamento de alto padrão</h3><p>Ferragens, laminados e madeiras escolhidos com você, com amostras.</p></div>
            <div><h3>Entrega organizada</h3><p>Prazo combinado por escrito, suporte durante a instalação e garantia de 5 anos no MDF e 3 anos nas ferragens, conforme o contrato.</p></div>
          </div>
        </section>

        <section>
          <h2>Do briefing à entrega</h2>
          <div className="steps">{ETAPAS.map((e) => <div key={e}>{e}</div>)}</div>
        </section>

        <section id="projetos">
          <h2>Projetos entregues</h2>
          <Galeria itens={GALERIA} />
        </section>

        <Depoimentos />
        <div className="cta-meio"><a className="btn" href={WA_LINK} target="_blank" rel="noopener noreferrer">Pedir orçamento no WhatsApp</a></div>

        <section id="orcamento">
          <h2>Conte sobre o seu projeto</h2>
          <LeadForm />
        </section>
      </div>
      <footer><div className="wrap">Attual Interiores · Móveis planejados · Matatu, Salvador, BA · Seg a sex 7h30–18h, sáb 7h30–16h · <a href="mailto:attualinterioresssa@gmail.com">attualinterioresssa@gmail.com</a> · <a href="https://www.instagram.com/attualinteriores" target="_blank" rel="noopener noreferrer">Instagram</a> · <a href="/privacidade">Privacidade</a></div></footer>
      <WhatsAppFlutuante />
    </>
  );
}
