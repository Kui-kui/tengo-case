import './StreamPage.css'

export function StreamPage() {
  return (
    <main className="stream">
      <header className="stream__header">
        <h1 className="stream__title">Flux</h1>
      </header>
      <StreamEmptyState />
    </main>
  )
}

function StreamEmptyState() {
  return <p className="stream__empty">Il n'y a aucun appel d'offre à traiter</p>
}
