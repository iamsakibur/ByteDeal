"use client";

import dynamic from "next/dynamic";
import { useState, type ComponentProps } from "react";
import type Wheel from "./wheel-of-fortune";

// The wheel and dialog code is only downloaded when someone asks for it.
const WheelOfFortune = dynamic(() => import("./wheel-of-fortune"), { ssr: false });

export default function WheelLauncher(props: ComponentProps<typeof Wheel>) {
  const [started, setStarted] = useState(false);
  if (started) return <WheelOfFortune {...props} />;

  return (
    <div className="flex justify-center py-4">
      <button
        onClick={() => setStarted(true)}
        className="cursor-pointer rounded-full bg-gradient-to-r from-red-500 to-orange-500 px-6 py-2 font-bold text-white"
      >
        🎁 Spin &amp; Win
      </button>
    </div>
  );
}
