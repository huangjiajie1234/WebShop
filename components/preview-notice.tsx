const lines = ["本页面不可付款", "仅用于预览制品", "添加购物车后", "出示给摊主即可"];

export default function PreviewNotice({ className = "" }: { className?: string }) {
  return (
    <div className={`bg-white px-4 py-3 text-center text-sm font-medium leading-6 text-black ${className}`}>
      {lines.map((line) => (
        <p key={line}>{line}</p>
      ))}
    </div>
  );
}
