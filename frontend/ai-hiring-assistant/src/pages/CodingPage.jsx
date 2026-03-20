import React from 'react'
import CodingRound from '../components/coding/CodingRound.jsx';
import JDoodleEmbed from '../components/coding/JDoodleEmbed.jsx';

export default function CodingPage () {
  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-indigo-50 to-purple-50">
      <div className="max-w-6xl mx-auto px-6 py-10">
      </div>
      <div className="max-w-5xl mx-auto px-6">
        <CodingRound />
        {/* <JDoodleEmbed /> */}
        
      </div>
    </div>
  )
}

