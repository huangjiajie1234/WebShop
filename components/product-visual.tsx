const tones: Record<string, string> = {
  茶具: "bg-[linear-gradient(165deg,#f3e6d4_0%,#c9a24a_100%)]",
  家居: "bg-[linear-gradient(165deg,#8a3844_0%,#6b2432_100%)]",
  配饰: "bg-[linear-gradient(165deg,#e03a2c_0%,#c9a24a_100%)]",
  文具: "bg-[linear-gradient(165deg,#f3e6d4_0%,#2a8a74_100%)]",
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
  const tone = tones[category || ""] || "bg-[linear-gradient(165deg,#f3e6d4_0%,#6b2432_100%)]";

  return (
    <div className={`relative overflow-hidden ${className}`}>
      {usableImage ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={usableImage} alt={name} className="h-full w-full object-cover" />
      ) : (
        <div className={`h-full w-full ${tone}`} />
      )}
      {soldOut && (
        <div className="absolute inset-0 flex items-center justify-center bg-black/45">
          <span className="bg-white px-3 py-1 text-xs tracking-[0.18em] text-neutral-900">
            已售罄
          </span>
        </div>
      )}
    </div>
  );
}
