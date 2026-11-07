const tones: Record<string, string> = {
  茶具: "bg-[linear-gradient(165deg,#f4e7d4_0%,#e4d0b6_100%)]",
  家居: "bg-[linear-gradient(165deg,#e8f0e6_0%,#d3e0cf_100%)]",
  配饰: "bg-[linear-gradient(165deg,#f7e8de_0%,#e7d0c2_100%)]",
  文具: "bg-[linear-gradient(165deg,#e8e6e1_0%,#d5d2cc_100%)]",
};

export default function ProductVisual({
  name,
  category,
  imageUrl,
  soldOut,
  className = "",
}: {
  name: string;
  category?: string | null;
  imageUrl: string | null;
  soldOut?: boolean;
  className?: string;
}) {
  const usableImage =
    imageUrl && !imageUrl.includes("placeholder") ? imageUrl : null;
  const tone = tones[category || ""] || "bg-[linear-gradient(165deg,#eeeae4_0%,#ddd8d0_100%)]";

  return (
    <div className={`relative overflow-hidden ${className}`}>
      {usableImage ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={usableImage} alt={name} className="h-full w-full object-cover" />
      ) : (
        <div className={`h-full w-full ${tone}`} />
      )}
      {soldOut && (
        <div className="absolute inset-0 flex items-center justify-center bg-black/55">
          <span className="rounded-full bg-white px-3 py-1 text-xs font-medium text-neutral-900">
            已售罄
          </span>
        </div>
      )}
    </div>
  );
}
