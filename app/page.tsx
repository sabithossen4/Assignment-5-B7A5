import Image from "next/image";
import Link from "next/link";
import { ArrowRight, Search, MapPin } from "lucide-react";
import { Categories, Featured, FeaturedServices } from "@/components/Discovery";
export default function Home() {
  return (
    <>
      <section className="hero">
        <div className="copy">
          <span className="eyebrow">
            <MapPin size={16} /> HOME SERVICES IN BANGLADESH
          </span>
          <h1>
            Home repairs,
            <br />
            <em>made simple.</em>
          </h1>
          <p>
            Find local technicians, compare prices and book a time that works
            for you.
          </p>
          <form action="/services" className="search">
            <Search size={22} />
            <input
              aria-label="Find services"
              placeholder="What do you need help with?"
              name="q"
              maxLength={120}
            />
            <button>
              Search <ArrowRight size={18} />
            </button>
          </form>
        </div>
        <div className="illustration">
          <Image
            src="/repair.png"
            alt="Repair technician with a wrench and toolbox"
            fill
            priority
            sizes="(max-width:760px) 90vw, 540px"
          />
        </div>
      </section>
      <section>
        <div className="line between">
          <h2>Explore categories</h2>
          <Link className="more" href="/services">
            All services <ArrowRight size={17} />
          </Link>
        </div>
        <Categories />
      </section>
      <section>
        <div className="line between">
          <h2>Top technicians</h2>
          <Link className="more" href="/technicians">
            View all <ArrowRight size={17} />
          </Link>
        </div>
        <Featured />
      </section>
      <section>
        <h2>Featured services</h2>
        <FeaturedServices />
      </section>
    </>
  );
}
