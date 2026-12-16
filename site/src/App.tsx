import { Header } from './components/Header'
import { Hero } from './components/Hero'
import { Findings } from './components/Findings'
import { Method } from './components/Method'
import { DataFiles } from './components/DataFiles'
import { Limits } from './components/Limits'
import { Cite } from './components/Cite'

export default function App() {
  return (
    <div id="top">
      <Header />
      <main>
        <Hero />
        <Findings />
        <Method />
        <DataFiles />
        <Limits />
      </main>
      <Cite />
    </div>
  )
}
