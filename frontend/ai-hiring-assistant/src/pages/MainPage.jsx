import React from 'react'
import Navbar from '../components/common/Navbar.jsx'
import MeshGradientBackground from '../components/dashboard/MeshAnimation.jsx'
import HeroSection from '../components/dashboard/HeroSection.jsx'
const MainPage = () => {
  return (
    <div className=''>
      <div>
        <Navbar />
        <MeshGradientBackground />
        <HeroSection />
      </div>
    </div>
  )
}

export default MainPage
