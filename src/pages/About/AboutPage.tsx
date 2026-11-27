import { Heart, Music2, Sparkles } from "lucide-react";

export function AboutPage() {
  return (
    <div className="about-page">
      <div className="page-intro">
        <div><div className="eyebrow">UMA NOTINHA SOBRE ESTE LUGAR</div><h1>Feito para <em>florescer</em></h1><p>Um quarto pequeno, muitas possibilidades de canção.</p></div>
        <div className="intro-stamp" aria-hidden="true"><Heart size={25} /><small>feito<br />com amor</small></div>
      </div>
      <article className="about-letter">
        <div className="letter-decoration" aria-hidden="true">❀　♡　♫　♡　❀</div>
        <h2>Bem-vinda ao Sweet Piano Room</h2>
        <p>Este é um estúdio musical de bolso, criado para que você possa experimentar sons, inventar melodias e guardar suas pequenas composições — sem pressa e sem precisar saber teoria musical.</p>
        <div className="about-values">
          <div><span className="value-icon"><Music2 size={20} /></span><b>Toque livremente</b><small>Use o piano virtual com o mouse, toque na tela ou teclado do computador.</small></div>
          <div><span className="value-icon"><Heart size={20} /></span><b>Guarde o que criar</b><small>Suas músicas ficam salvas no navegador e podem ser exportadas em JSON.</small></div>
          <div><span className="value-icon"><Sparkles size={20} /></span><b>Um projeto de fã</b><small>Um espaço independente, feito com carinho e sem vínculo oficial.</small></div>
        </div>
        <div className="character-notice"><span>♡</span><p><b>Sobre a personagem</b><br />A imagem de My Sweet Piano foi fornecida pela usuária. A personagem pertence à Sanrio; este fan project não é oficial e não tem vínculo com a empresa.</p></div>
        <div className="letter-decoration bottom-decoration" aria-hidden="true">com carinho, para suas melodias ♡</div>
      </article>
      <p className="about-credit">Interface e código deste projeto: Sweet Piano Room · Áudio sintetizado com Tone.js.</p>
    </div>
  );
}
