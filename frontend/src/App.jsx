import { BrowserRouter, Routes, Route } from "react-router-dom";
import Auth from "./pages/Auth";
import BookSeat from "./pages/BookSeat";

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Auth />} />
        <Route path="/book" element={<BookSeat />} />
      </Routes>
    </BrowserRouter>
  );
}

export default App;