import React, { useState } from 'react';
import './App.css';
import InsertPage from './pages/InsertPage';
import SelectPage from './pages/SelectPage';

type PageType = 'insert' | 'select';

function App() {
  const [currentPage, setCurrentPage] = useState<PageType>('insert');

  return (
    <div className='app'>
      <div className='container'>
        <header>
          <h1>Aibus Meta System</h1>
          <p>demo</p>
        </header>

        <nav className='nav-tabs'>
          <button
            className={`nav-tab ${currentPage === 'insert' ? 'active' : ''}`}
            onClick={() => setCurrentPage('insert')}
          >
            데이터 입력 (INSERT/UPDATE/DELETE)
          </button>
          <button
            className={`nav-tab ${currentPage === 'select' ? 'active' : ''}`}
            onClick={() => setCurrentPage('select')}
          >
            데이터 조회 (SELECT)
          </button>
        </nav>

        {currentPage === 'insert' && <InsertPage />}
        {currentPage === 'select' && <SelectPage />}
      </div>
    </div>
  );
}

export default App;
