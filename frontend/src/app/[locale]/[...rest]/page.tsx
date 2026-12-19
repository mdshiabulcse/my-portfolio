import { notFound } from "next/navigation";

// Unknown URLs below a valid locale render the themed not-found page inside the locale layout.
export default function CatchAll() {
  notFound();
}
