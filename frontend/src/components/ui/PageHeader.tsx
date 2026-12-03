export default function PublicPageHeading({
  title,
  description,
}: {
  eyebrow?: string;
  title: string;
  description: string;
}) {
  return (
    <header className="public-page-heading">
      <h1>{title}</h1>
      <p className="public-page-description">{description}</p>
    </header>
  );
}
