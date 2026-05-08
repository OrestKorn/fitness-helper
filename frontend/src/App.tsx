import { Route, BrowserRouter, Routes, Navigate } from "react-router-dom";
import { WishPage } from "./pages/WishPage";
import { WeightPage } from "./pages/WeightPage";
import { GoalWeightPage } from "./pages/GoalWeightPage";
import { ProcessingPage } from "./pages/ProcessingPage";

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<WishPage />} />
        <Route path="/weight" element={<WeightPage />} />
        <Route path="/goal-weight" element={<GoalWeightPage />} />
        <Route path="/processing" element={<ProcessingPage />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </BrowserRouter>
  );
}
