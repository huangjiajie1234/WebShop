const text = "本页面不可付款 仅用于预览制品 添加购物车后 出示给摊主即可";

export default function PreviewNotice({ className = "" }: { className?: string }) {
  return (
    <div className={`overflow-x-auto bg-white px-3 py-2 text-black ${className}`}>
      <p className="whitespace-nowrap text-center text-[clamp(10px,2.85vw,14px)] font-medium leading-5">
        {text}
      </p>
    </div>
  );
}
