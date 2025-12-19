import { Route, Routes } from 'react-router-dom'
import LoginPage from './LoginPage.jsx'
import RegistartionPage from './RegistartionPage.jsx'
import TodoPage from './TodoPage.jsx'
import Home from './Home.jsx'

function App() {
  return (
    <div className="home-container">
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/login" element={<LoginPage />} />
        <Route path="/register" element={<RegistartionPage />} />
        <Route path="/todopage" element={<TodoPage />} />
        <Route path="*" element={<Home />} />
      </Routes>
    </div>
  )
}

export default App
