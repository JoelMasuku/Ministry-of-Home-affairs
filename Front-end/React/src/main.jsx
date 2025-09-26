import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
// import './index.css'
import App from './App.jsx'
import Applications from './Component/Applications.jsx'
import Appjoe from './Component/Appjoe.jsx'



createRoot(document.getElementById('root')).render(
  <StrictMode>
    <App />
    {/* <Appjoe/> */}
 
  </StrictMode>,
)
