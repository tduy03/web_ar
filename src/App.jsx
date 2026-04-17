import { BrowserRouter, Routes, Route } from "react-router-dom"
import MapPageSimple from "./components/MapPageSimple"
import ARExperience from "./pages/ARExperience"
import ARTestGLTF from "./pages/ARTestGLTF"
import ARWebXR from "./pages/ARWebXR"

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<MapPageSimple />} />
        <Route path="/ar/:id" element={<ARExperience />} />
        <Route path="/ar-webxr/:id" element={<ARWebXR />} />
        <Route path="/ar/test-gltf" element={<ARTestGLTF />} />
      </Routes>
    </BrowserRouter>
  )
}

export default App