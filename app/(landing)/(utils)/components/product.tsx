import Image from "next/image";

export default function Product() {
  return (
    <div className="w-full mx-auto my-16">
      <div className="landing-container relative shadow-md pt-3 overflow-hidden">
        <div className="rounded-[2.5rem] border border-white/20 p-6">
          <Image
            src={"/images/exercise-page.png"}
            alt={"Product"}
            width={1980}
            height={970}
            priority
            className="h-auto w-full object-cover rounded-[2.5rem] border border-white/20"
          />
        </div>
      </div>
    </div>
  );
}
