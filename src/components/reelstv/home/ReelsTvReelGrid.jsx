import React from "react";
import ReelsTvGridTile from "./ReelsTvGridTile";

// Three-column portrait grid. When there is nothing real to show it renders the
// page's honest empty state instead of filling the space.
export default function ReelsTvReelGrid({ reels, onOpen, empty }) {
  if (!reels.length) return empty;

  return (
    <div className="rtvh-grid">
      {reels.map((reel, index) => (
        <ReelsTvGridTile key={reel.id} reel={reel} onOpen={onOpen} eager={index < 3} />
      ))}
    </div>
  );
}