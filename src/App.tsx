import { Route, Routes } from 'react-router'
import Layout from '@/components/Layout'
import Home from '@/pages/Home'
import Article from '@/pages/Article'
import Section from '@/pages/Section'
import About from '@/pages/About'
import Standards from '@/pages/Standards'
import Desk from '@/pages/Desk'
import { SectionStub } from '@/pages/stubs'

/**
 * Nested-route (layout-route) pattern — Layout renders <Outlet/>,
 * so all pages are children of the layout route (react-dev.md contract B).
 */
export default function App() {
  return (
    <Routes>
      <Route element={<Layout />}>
        <Route index element={<Home />} />
        <Route path="article/:slug" element={<Article />} />
        <Route path="topics/:topic" element={<Section />} />
        <Route path="section/:topic" element={<Section />} />
        <Route path="about" element={<About />} />
        <Route path="standards" element={<Standards />} />
        <Route path="desk" element={<Desk />} />
        <Route path="*" element={<SectionStub />} />
      </Route>
    </Routes>
  )
}
