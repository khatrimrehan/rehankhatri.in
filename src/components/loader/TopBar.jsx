export default function TopBar() {
  return (
    <div className="ui text-white/50 absolute inset-x-5 top-5 flex justify-between border-b border-white/15 pb-3 text-xs tracking-[0.2em] sm:inset-x-10 sm:top-8">
      <span>Portfolio ©{new Date().getFullYear()}</span>
      <span>Developer — India</span>
    </div>
  );
}
