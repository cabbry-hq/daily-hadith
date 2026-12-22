import "@/components/global.css";
import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { HadithCard } from "@/components/HadithCard";

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <HadithCard full />
  </StrictMode>,
);
