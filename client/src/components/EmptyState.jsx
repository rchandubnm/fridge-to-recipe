import Mascot from "./Mascot.jsx";

export default function EmptyState() {
  return (
    <div className="empty-state">
      <Mascot pose="idle" size={92} className="empty-state__mascot" />
      <h2>Nothing's cooking yet</h2>
      <p>Tell it what's rattling around your fridge on the left — three different ways to cook it will show up right here.</p>
    </div>
  );
}
