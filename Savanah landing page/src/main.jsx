import React from 'react'
import ReactDOM from 'react-dom/client'
import { BrowserRouter, Route, Routes } from 'react-router-dom'
import Layout from './components/Layout'
import Home from './pages/Home'
import About from './pages/About'
import TopicsPage from './pages/Topics'
import TopicDetail from './pages/TopicDetail'
import Listing from './pages/Listing'
import Entry from './pages/Entry'
import Contact from './pages/Contact'
import NotFound from './pages/NotFound'
import './index.css'

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <BrowserRouter>
      <Routes>
        <Route element={<Layout />}>
          <Route index element={<Home />} />
          <Route path="about" element={<About />} />
          <Route path="topics" element={<TopicsPage />} />
          <Route path="topics/:slug" element={<TopicDetail />} />
          <Route path="articles" element={<Listing key="articles" kind="articles" />} />
          <Route path="articles/:slug" element={<Entry kind="articles" />} />
          <Route path="bible-studies" element={<Listing key="studies" kind="bible-studies" />} />
          <Route path="bible-studies/:slug" element={<Entry kind="bible-studies" />} />
          <Route path="contact" element={<Contact />} />
          <Route path="*" element={<NotFound />} />
        </Route>
      </Routes>
    </BrowserRouter>
  </React.StrictMode>
)
