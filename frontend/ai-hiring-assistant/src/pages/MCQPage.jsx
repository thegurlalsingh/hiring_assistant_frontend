import React from 'react'
import MCQRound from '../components/mcq/MCQRound'

const steps = ['Resume', 'MCQ Test', 'Video Interview', 'Coding Challenge', 'Finished'];


export default function MCQPage () {
  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-indigo-50 to-purple-50">
      
      <div className="max-w-5xl mx-auto px-6">
        <MCQRound />
      </div>
    </div>
  )
}

