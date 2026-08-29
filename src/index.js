import React from 'react';
import ReactDOM from 'react-dom/client';
import './styles.css';
import App from './App';
import BookReader from './BookReader';
import { HashRouter, Routes, Route } from 'react-router-dom';

const root = ReactDOM.createRoot(document.getElementById('root'));
root.render(
  <React.StrictMode>
    <HashRouter>
      <Routes>
        <Route path="/" element={<App />} />
        <Route path="/book" element={<BookReader />} />
      </Routes>
    </HashRouter>
  </React.StrictMode>
);
