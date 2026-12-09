import Link from "next/link";
import Container from "@/components/v2/ui/Container";
import SectionHeading from "@/components/v2/ui/SectionHeading";
import BlogCard from "@/components/v2/blog/BlogCard";

// Latest posts, as cards. `posts` comes from getStaticProps on the homepage.
const Writing = ({ posts = [] }) => {
  if (!posts.length) return null;
  return (
    <section id="writing" className="scroll-mt-20 py-24 lg:py-32">
      <Container>
        <SectionHeading
          eyebrow="Writing"
          title="Notes from production"
          highlight={["production"]}
          description="What I learn shipping voice AI: latency, stacks, and the work behind them."
          action={
            <Link href="/blog" className="btn-secondary">
              All writing
            </Link>
          }
        />
        <ul className="mt-12 grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {posts.slice(0, 3).map((p, i) => (
            <BlogCard key={p.slug} post={p} index={i} />
          ))}
        </ul>
      </Container>
    </section>
  );
};

export default Writing;
