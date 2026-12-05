import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { BrowserRouter } from 'react-router-dom'
import { ThemeProvider } from './context/ThemeContext'
import { CmsProvider } from './context/CmsContext'
import './index.css'
import App from './App.jsx'

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <BrowserRouter>
      <ThemeProvider>
        <CmsProvider>
          <App />
        </CmsProvider>
      </ThemeProvider>
    </BrowserRouter>
  </StrictMode>,
)
