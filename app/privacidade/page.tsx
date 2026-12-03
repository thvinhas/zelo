import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = { title: "Privacidade · Zelo" };

export default function PrivacidadePage() {
  return (
    <article className="space-y-4 text-stone-700">
      <Link href="/" className="text-sm text-stone-500">← Voltar</Link>
      <h1 className="text-xl font-semibold text-stone-900">Política de privacidade</h1>
      <p>
        O Zelo é um app pessoal para lembrar manutenções (casa, carro, documentos) e agendá-las no Google Agenda. Só o
        dono do app consegue entrar; qualquer outra conta é recusada no login.
      </p>
      <h2 className="font-medium text-stone-900">Dados do Google que o Zelo usa</h2>
      <ul className="list-inside list-disc space-y-1">
        <li>Nome, e-mail e foto da conta Google, para identificar o login.</li>
        <li>
          Acesso ao Google Agenda limitado ao escopo <code>calendar.app.created</code>: o Zelo cria um calendário próprio
          chamado &ldquo;Manutenções&rdquo; e só lê ou altera esse calendário e os eventos dele. Os seus outros
          calendários não são acessados.
        </li>
      </ul>
      <h2 className="font-medium text-stone-900">Onde os dados ficam</h2>
      <p>
        As manutenções, o histórico e os tokens de acesso ao Google ficam num banco de dados Postgres (Neon) usado só por
        este app. Os dados não são vendidos nem compartilhados. O texto digitado no campo &ldquo;O que precisa de
        manutenção?&rdquo; é enviado à API do Google Gemini para gerar a sugestão; nenhum outro dado é enviado.
      </p>
      <h2 className="font-medium text-stone-900">Como apagar</h2>
      <p>
        Excluir uma manutenção apaga também o evento no Google Agenda. Para revogar o acesso do Zelo à sua conta, acesse{" "}
        <a href="https://myaccount.google.com/permissions" className="text-emerald-700 underline">
          myaccount.google.com/permissions
        </a>
        .
      </p>
      <p>Contato: vinhas.thiago@gmail.com</p>
    </article>
  );
}
