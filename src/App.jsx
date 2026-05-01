import { useMemo, useState } from 'react'
import './App.css'

const notes = ['do', 're', 'mi', 'fa', 'sol', 'la', 'si']
const keyTypes = {
  do: 'white',
  re: 'black',
  mi: 'white',
  fa: 'black',
  sol: 'white',
  la: 'black',
  si: 'white',
}
const frequencies = {
  do: 261.63,
  re: 293.66,
  mi: 329.63,
  fa: 349.23,
  sol: 392.0,
  la: 440.0,
  si: 493.88,
}

function App() {
  const [sequenceInput, setSequenceInput] = useState([])
  const [matrixP, setMatrixP] = useState(null)
  const [sequence, setSequence] = useState([])
  const [error, setError] = useState('')

  const currentMatrix = useMemo(() => {
    if (!matrixP) return null
    return matrixP.map((row) => row.map((value) => value.toFixed(3)))
  }, [matrixP])

  const addNoteToSequence = (note) => {
    setSequenceInput((prev) => [...prev, note])
    playNote(note)
  }

  const clearInput = () => {
    setSequenceInput([])
    setMatrixP(null)
    setSequence([])
    setError('')
  }

  const validateAndCompute = () => {
    if (sequenceInput.length < 2) {
      setError('Saisissez au moins deux notes en cliquant sur les boutons.')
      return
    }

    const counts = notes.map(() => notes.map(() => 0))
    for (let i = 0; i < sequenceInput.length - 1; i += 1) {
      const fromIndex = notes.indexOf(sequenceInput[i])
      const toIndex = notes.indexOf(sequenceInput[i + 1])
      if (fromIndex >= 0 && toIndex >= 0) {
        counts[fromIndex][toIndex] += 1
      }
    }

    const pMatrix = counts.map((row) => {
      const sum = row.reduce((acc, value) => acc + value, 0)
      if (sum === 0) {
        return row.map(() => 0)
      }
      return row.map((value) => value / sum)
    })

    setMatrixP(pMatrix)
    setSequence(generateSequence(pMatrix, sequenceInput[0]))
    setError('')
  }

  const generateSequence = (pMatrix, startNote) => {
    const length = 16
    const startIndex = notes.indexOf(startNote)
    if (startIndex < 0) return []

    const result = [startNote]
    let current = startIndex

    for (let i = 1; i < length; i += 1) {
      const row = pMatrix[current]
      const rand = Math.random()
      let cumulative = 0
      let nextIndex = 0

      for (let j = 0; j < row.length; j += 1) {
        cumulative += row[j]
        if (rand <= cumulative) {
          nextIndex = j
          break
        }
      }

      result.push(notes[nextIndex])
      current = nextIndex
    }

    return result
  }

  const playNote = (note) => {
    const context = new (window.AudioContext || window.webkitAudioContext)()
    const oscillator = context.createOscillator()
    const gainNode = context.createGain()
    oscillator.type = 'sine'
    oscillator.frequency.value = frequencies[note] || 440
    oscillator.connect(gainNode)
    gainNode.connect(context.destination)
    gainNode.gain.setValueAtTime(0, context.currentTime)
    gainNode.gain.linearRampToValueAtTime(0.18, context.currentTime + 0.01)
    gainNode.gain.exponentialRampToValueAtTime(0.001, context.currentTime + 0.45)
    oscillator.start()
    oscillator.stop(context.currentTime + 0.5)
  }

  const playSequence = () => {
    if (sequence.length === 0) return
    const context = new (window.AudioContext || window.webkitAudioContext)()
    const now = context.currentTime
    sequence.forEach((note, index) => {
      const oscillator = context.createOscillator()
      const gainNode = context.createGain()
      oscillator.type = 'sine'
      oscillator.frequency.value = frequencies[note] || 440
      oscillator.connect(gainNode)
      gainNode.connect(context.destination)
      const start = now + index * 0.35
      gainNode.gain.setValueAtTime(0, start)
      gainNode.gain.linearRampToValueAtTime(0.18, start + 0.02)
      gainNode.gain.exponentialRampToValueAtTime(0.001, start + 0.25)
      oscillator.start(start)
      oscillator.stop(start + 0.28)
    })
  }

  return (
    <div className="app-shell">
      <header className="hero-card">
        <h1>Projet Chaîne de Markov - Musique</h1>
        <p>Exercice 1 : créez une combinaison de notes avec des boutons, puis validez pour calculer P.</p>
      </header>

      <section className="form-card">
        <div className="section-header">
          <h2>1. Créez la combinaison</h2>
          <p>Cliquez sur les boutons de notes pour composer votre suite. Ensuite, validez pour calculer la matrice de transition.</p>
        </div>

        <div className="note-buttons sequence-builder">
          {notes.map((note) => (
            <button
              key={note}
              type="button"
              className={`note-button piano-key ${keyTypes[note]}`}
              onClick={() => addNoteToSequence(note)}
            >
              {note}
            </button>
          ))}
        </div>

        <div className="sequence-builder-info">
          <span>Suite choisie :</span>
          <div className="sequence-input-display">
            {sequenceInput.length > 0 ? (
              sequenceInput.map((note, index) => (
                <span key={`${note}-${index}`} className="sequence-note">
                  {note}
                </span>
              ))
            ) : (
              <span className="hint-text">Aucune note sélectionnée.</span>
            )}
          </div>
        </div>

        <div className="matrix-controls">
          <button type="button" onClick={validateAndCompute} className="validate-button">
            Valider et calculer P
          </button>
          <button type="button" onClick={clearInput} className="secondary-button">
            Effacer la suite
          </button>
        </div>

        {error && <div className="error-message">{error}</div>}
      </section>

      <section className="output-card">
        <h2>2. Matrice de transition P</h2>
        {currentMatrix ? (
          <div className="matrix-preview">
            {currentMatrix.map((row, rowIndex) => (
              <div key={rowIndex} className="matrix-row preview-row">
                <span className="row-label">{notes[rowIndex]}</span>
                {row.map((value, colIndex) => (
                  <span key={colIndex} className="preview-cell">
                    {value}
                  </span>
                ))}
              </div>
            ))}
          </div>
        ) : (
          <p className="hint-text">Aucune matrice calculée pour le moment. Validez une suite de notes.</p>
        )}
      </section>

      <section className="sequence-card">
        <div className="sequence-header">
          <h2>3. Partition générée</h2>
          <button type="button" onClick={playSequence} disabled={sequence.length === 0} className="play-sequence-button">
            Écouter la partition
          </button>
        </div>

        {sequence.length > 0 ? (
          <div className="sequence-output">
            {sequence.map((note, index) => (
              <span key={`${note}-${index}`} className="sequence-note">
                {note}
              </span>
            ))}
          </div>
        ) : (
          <p className="hint-text">La partition générée sera visible après validation.</p>
        )}
      </section>
    </div>
  )
}

export default App
