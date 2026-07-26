export default function EmptyState() {
  return (
    <div className="empty-state">
      <div className="empty-state__mark" aria-hidden="true">
        ✳
      </div>
      <h2>Your recipe ticket prints here</h2>
      <p>Fill out what's in your fridge on the left, and a full recipe — ingredients, steps, and swaps — will appear as it's written.</p>
    </div>
  );
}
