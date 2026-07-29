export default function ChefNote({ note }) {
  if (!note) return null;
  return (
    <div className="chef-note">
      <span className="chef-note__pin" aria-hidden="true" />
      <p className="chef-note__text">{note}</p>
    </div>
  );
}
