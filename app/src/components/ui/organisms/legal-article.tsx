import Link from 'next/link'

interface LegalArticleProps {
  /** Título */
  title: string
  /** Secciones de texto */
  sections: { heading: string; body: string }[]
  /** Destino del enlace de regreso */
  backHref: string
}

export function LegalArticle({ title, sections, backHref }: LegalArticleProps) {
  return (
    <article className="mx-auto max-w-2xl space-y-6 px-4 py-12">
      <h1 className="text-3xl font-black uppercase">{title}</h1>
      {sections.map((section) => (
        <section key={section.heading} className="space-y-2">
          <h2 className="text-lg font-bold">{section.heading}</h2>
          <p className="text-muted-foreground">{section.body}</p>
        </section>
      ))}
      <Link href={backHref} className="inline-block py-2 font-semibold underline">Volver al inicio</Link>
    </article>
  )
}
