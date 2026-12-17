import { useState } from 'react'
import { Header } from './components/Header'
import { Footer } from './components/Footer'
import { AssemblyConfigurator } from './components/AssemblyConfigurator'

function App() {
  const [cartCount, setCartCount] = useState(0)

  const handleAddToCart = (qty: number) => {
    setCartCount((prev) => prev + qty)
  }

  return (
    <div className="min-h-screen flex flex-col bg-white text-[#333e48]">
      <Header cartCount={cartCount} />

      <main className="flex-1 bg-[#f9fafb]">
        <AssemblyConfigurator onAddToCart={handleAddToCart} />
      </main>

      <Footer />
    </div>
  )
}

export default App
