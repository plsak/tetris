import React from 'react';
import TetrisGame from './components/TetrisGame';

function App() {
  return (
    <div className="min-h-screen flex flex-col" style={{ background: 'transparent' }}>
      <TetrisGame />
    </div>
  );
}

export default App;
