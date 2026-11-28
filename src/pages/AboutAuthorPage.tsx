export function AboutAuthorPage() {
  return (
    <section className="min-h-screen flex items-center bg-[#F6F1E7] px-5 py-24 text-[#1B1B1B] sm:px-8">
      <div className="mx-auto grid w-full max-w-5xl items-center gap-10 md:grid-cols-2 md:gap-16">
        <div className="order-2 space-y-4 md:order-1">
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#641F2B]">
            About the Author
          </p>
          <h1 className="font-editorial text-4xl leading-tight sm:text-5xl">
            Soham Patel
          </h1>
        </div>
        <div className="order-1 mx-auto aspect-square w-full max-w-sm overflow-hidden rounded-full bg-[#EBE3D3] md:order-2">
          <img
            src="/images/soham-patel.jpg"
            alt="Portrait of Soham Patel"
            className="h-full w-full object-cover"
          />
        </div>
      </div>
    </section>
  );
}
