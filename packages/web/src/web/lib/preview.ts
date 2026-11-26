import { useEffect, useState } from "react";
export type ProductEdit = {
  name: string;
  price: number;
  sizes: string[];
  sizeStock: Record<string, number>;
  images: string[];
  stock: number;
};
export type PreviewState = {
  edits: Record<number, ProductEdit>;
  feedback: {
    id: number;
    product: string;
    text: string;
    rating: number;
    visible: boolean;
    kind: string;
  }[];
  settings: { paxi: number; delivery: number; coverage: string; email: string; returns: string };
  audit: string[];
};
const initial: PreviewState = {
  edits: {},
  feedback: [],
  settings: {
    paxi: 100,
    delivery: 80,
    coverage: "Not confirmed",
    email: "team@reentertainment.co.za",
    returns:
      "Contact us to request a return. Final terms and return address await owner approval. Statutory consumer rights are not excluded.",
  },
  audit: [],
};
export function readPreview(): PreviewState {
  try {
    return JSON.parse(localStorage.getItem("re-business-preview") || "null") || initial;
  } catch {
    return initial;
  }
}
export function savePreview(state: PreviewState) {
  localStorage.setItem("re-business-preview", JSON.stringify(state));
  window.dispatchEvent(new Event("re-preview-change"));
}
export function usePreview() {
  const [state, setState] = useState(readPreview);
  useEffect(() => {
    const refresh = () => setState(readPreview());
    window.addEventListener("storage", refresh);
    window.addEventListener("re-preview-change", refresh);
    return () => {
      window.removeEventListener("storage", refresh);
      window.removeEventListener("re-preview-change", refresh);
    };
  }, []);
  return state;
}
