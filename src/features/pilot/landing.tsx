import Link from "next/link";
import { ArrowUpRight, Play, MoveRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import "./pilot.css";

export function PilotLanding() {
  return (
    <article className="pilot-landing">
      <header className="pilot-intro">
        <p className="pilot-eyebrow">A little clarity. A better next Reel.</p>
        <h1>
          Make your next
          <br />
          Reel <em>count.</em>
        </h1>
        <p>
          See what your content is telling you. Turn one useful insight into
          something worth making.
        </p>
        <div className="pilot-actions">
          <Button asChild>
            <Link href="/register?role=creator">
              Find your next move <ArrowUpRight />
            </Link>
          </Button>
          <Link href="#reel-example">
            See how it works <MoveRight size={16} />
          </Link>
        </div>
      </header>
      <section
        className="pilot-example"
        id="reel-example"
        aria-labelledby="example-title"
      >
        <div className="pilot-example-heading">
          <h2 id="example-title">One Reel. A clearer direction.</h2>
          <span>Illustrative example · not a live audit</span>
        </div>
        <div className="pilot-example-grid">
          <div
            className="pilot-film"
            role="img"
            aria-label="Placeholder for a cooking Reel showing a finished dish"
          >
            <span>01 / YOUR REEL</span>
            <Play size={36} aria-hidden="true" />
            <strong>The five-minute lunch</strong>
            <span>Original creator footage</span>
          </div>
          <div className="pilot-insight">
            <p className="pilot-eyebrow">Notice the opening</p>
            <h3>
              The best moment
              <br />
              comes too late.
            </h3>
            <p>
              In this example, the finished dish appears after the introduction.
              Try showing the result first.
            </p>
            <details>
              <summary>Why this is a test, not a promise</summary>
              <p>
                This is an illustrative creative observation. It does not
                establish audience retention or predict reach. A real audit
                needs your content and available evidence.
              </p>
            </details>
          </div>
          <div className="pilot-next">
            <p className="pilot-eyebrow">02 / YOUR NEXT REEL</p>
            <h3>
              Lead with
              <br />
              the good part.
            </h3>
            <ol>
              <li>
                <span>Hook</span>“Lunch in five. Here’s the proof.”
              </li>
              <li>
                <span>Shot</span>Open on the finished plate, then cut to three
                steps.
              </li>
              <li>
                <span>Next test</span>Compare with a similar Reel over the same
                time window.
              </li>
            </ol>
            <Link href="/demo">
              Explore the walkthrough <ArrowUpRight size={18} />
            </Link>
          </div>
        </div>
      </section>
      <footer className="pilot-outro">
        <div>
          <p className="pilot-eyebrow">From insight to something real</p>
          <h2>
            Your next idea starts
            <br />
            with what you already make.
          </h2>
        </div>
        <div>
          <Button asChild>
            <Link href="/register?role=creator">
              Get started <ArrowUpRight />
            </Link>
          </Button>
          <p>
            Here for creator partnerships?{" "}
            <Link href="/brands">Meet AURA for Brands</Link>
          </p>
        </div>
      </footer>
    </article>
  );
}
