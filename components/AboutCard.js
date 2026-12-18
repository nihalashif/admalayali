"use client";
import { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import dynamic from "next/dynamic";

const RippleCard = dynamic(() => import("./RippleCard"), { ssr: false });

// Puts the water-ripple card over the About photo (sections/02-about.html) once
// it scrolls into view. The plain <img> there stays as the fallback and alt text.
export default function AboutCard() {
  const [box, setBox] = useState(null);

  useEffect(() => {
    const el = document.getElementById("dmAboutCard");
    if (!el) return;
    const io = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        io.disconnect();
        setBox(el);
      },
      { threshold: 0.3 }
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  if (!box) return null;
  return createPortal(
    <RippleCard
      image={box.querySelector("img").getAttribute("src")}
      offsetY={0}
      background="transparent"
      cardWidth={600}
      cardHeight={800}
      scale={400} // larger than the box on purpose: the card is then fitted to fill it
      radius={7}
      card={{ border: 2 }}
      lean={11}
      entrance={{ animate: true }}
      onReady={() => box.classList.add("is-live")}
      style={{ position: "absolute", inset: 0, aspectRatio: "auto", overflow: "visible" }}
    />,
    box
  );
}
