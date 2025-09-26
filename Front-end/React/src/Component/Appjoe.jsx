import React from 'react'
import Navbar from './Navbar'
import Service from './Service'
import { useState } from 'react'
import './style.css'
import Header from './Header'
import Footer from './Footer'

const Appjoe = () => {
    const [activeService, setActiveService] = useState('nationalID');
  return (
    <div>
        <Header name={'Employee Dashboard'}/>
        <Navbar   activeService={activeService} setActiveService={setActiveService}/>
        <Service   service={activeService}/>
        <Footer/>
    </div>
  )
}

export default Appjoe