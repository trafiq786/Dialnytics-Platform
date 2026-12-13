export default function Logo({ size = 30, withWord = true }: { size?: number; withWord?: boolean }) {
  return (
    <span className="inline-flex items-center gap-2.5 select-none">
      <img
        src="/dialnytics-mark.png"
        alt="Dialnytics"
        style={{ height: size, width: "auto" }}
        onError={(e) => ((e.currentTarget.style.display = "none"))}
      />
      {withWord && (
        <b className="text-[19px] font-semibold tracking-[.2px]">
          Dial<span className="text-accent">nytics</span>
        </b>
      )}
    </span>
  );
}
