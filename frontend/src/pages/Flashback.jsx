import React from 'react';

export default function Flashback() {
  return (
    <div className="w-full min-h-[calc(100vh-4rem)] bg-[#0B0B0C]">
      <iframe
        src="/life-in-japan-landing/dist/public/index.html"
        title="E-Labs Flashback"
        className="w-full h-[calc(100vh-4rem)] border-0 block"
      />
    </div>
  );
}
