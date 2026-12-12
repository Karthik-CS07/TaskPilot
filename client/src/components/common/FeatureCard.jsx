/**
 * Reusable card for highlighting platform capabilities on the landing page.
 */
function FeatureCard({
  icon: Icon,
  title,
  description,
  accentClass = 'bg-[#6257E8]/10 text-[#6257E8]',
}) {
  return (
    <article className="rounded-2xl border border-[#E7E9F0] bg-white p-6 shadow-2xs transition-shadow hover:shadow-xs">
      <div
        className={`mb-4 inline-flex h-10 w-10 items-center justify-center rounded-xl ${accentClass}`}
        aria-hidden="true"
      >
        <Icon className="h-5 w-5" />
      </div>
      <h3 className="text-base font-semibold text-[#171923]">{title}</h3>
      <p className="mt-2 text-sm leading-relaxed text-[#737987]">{description}</p>
    </article>
  );
}

export default FeatureCard;
