import { Header } from './components/Header'
import { Footer } from './components/Footer'

function App() {
  return (
    <div className="min-h-screen flex flex-col bg-white text-[#333e48]">
      <Header />

      <main className="flex-1 max-w-[1200px] w-full mx-auto px-[15px] py-12">
        <div className="rounded-lg border border-dashed border-slate-300 p-10 text-center text-slate-500">
          Page content area
        </div>
      </main>

      <Footer />
    </div>
  )
}

export default App
